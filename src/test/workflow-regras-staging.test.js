import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const bruto = readFileSync(resolve(process.cwd(), '.github/workflows/regras-staging.yml'), 'utf8');
// Olha só a configuração efetiva, sem comentários de linha inteira.
const yml = bruto
  .split('\n')
  .filter((linha) => !linha.trim().startsWith('#'))
  .join('\n');

const jobs = yml.slice(yml.indexOf('\njobs:'));
const antesDoJob = yml.slice(0, yml.indexOf('\njobs:'));

describe('workflow regras-staging.yml', () => {
  it('não usa chave JSON, token antigo nem segredos', () => {
    expect(yml).not.toMatch(/secrets\./);
    expect(yml).not.toMatch(/FIREBASE_TOKEN/);
    expect(yml).not.toMatch(/credentials_json|GOOGLE_CREDENTIALS|service_account_key/i);
    expect(yml).not.toMatch(/login:ci/);
  });

  it('não usa pull_request_target nem pull_request', () => {
    expect(yml).not.toMatch(/pull_request/);
  });

  it('dispara só em push na staging (com filtro de caminhos) e manualmente', () => {
    expect(antesDoJob).toMatch(/push:\s*\n\s*branches: \[staging\]/);
    for (const caminho of ['firestore.rules', 'firestore.indexes.json', 'firebase.json']) {
      expect(antesDoJob).toContain(`- ${caminho}`);
    }
    expect(antesDoJob).toMatch(/workflow_dispatch:/);
  });

  it('tem permissões mínimas: nada no topo, id-token só no job', () => {
    expect(antesDoJob).toMatch(/^permissions: \{\}$/m);
    expect(antesDoJob).not.toMatch(/id-token/);
    expect(jobs).toMatch(/permissions:\s*\n\s*contents: read\s*\n\s*id-token: write/);
    expect(yml.match(/id-token: write/g)).toHaveLength(1);
    expect(yml).not.toMatch(/write-all|contents: write/);
  });

  it('fixa toda ação de terceiros por SHA de commit completo', () => {
    const usos = [...yml.matchAll(/uses:\s*(\S+)/g)].map((m) => m[1]);
    expect(usos.length).toBeGreaterThanOrEqual(3);
    for (const uso of usos) {
      expect(uso).toMatch(/^[\w.-]+\/[\w.-]+@[0-9a-f]{40}$/);
    }
    expect(usos.some((u) => u.startsWith('google-github-actions/auth@'))).toBe(true);
  });

  it('autentica por WIF com as variáveis do guia (vars, não secrets)', () => {
    for (const nome of ['FIREBASE_PROJECT_STAGING', 'WIF_PROVIDER_STAGING', 'WIF_SERVICE_ACCOUNT_STAGING']) {
      expect(yml).toContain(`\${{ vars.${nome} }}`);
    }
    expect(yml).toMatch(/workload_identity_provider:/);
    expect(yml).toMatch(/service_account:/);
  });

  it('falha com mensagem clara apontando o guia quando faltam variáveis', () => {
    expect(yml).toMatch(/::error[^\n]*GUIA-WIF\.md/);
    expect(yml).toMatch(/exit 1/);
  });

  it('publica SOMENTE regras e índices do Firestore, sem storage', () => {
    const comandos = yml.match(/\.\/node_modules\/\.bin\/firebase deploy[\s\S]*?--non-interactive/)?.[0] ?? '';
    expect(comandos).toContain('--only firestore:rules,firestore:indexes');
    expect(comandos).not.toMatch(/storage/);
    expect(yml).not.toMatch(/storage/i);
  });

  it('usa o firebase-tools do projeto, sem npx nem instalação global', () => {
    expect(yml).not.toMatch(/\bnpx\b/);
    expect(yml).not.toMatch(/npm (i|install) .*-g|--global/);
    expect(yml).toMatch(/npm ci/);
    expect(yml).toMatch(/node-version-file: \.nvmrc/);
  });

  it('mira o projeto de staging e nunca o de produção', () => {
    expect(yml).not.toMatch(/PRODUCAO|produção|associacao-bmbf\b(?!-staging)/i);
    expect(yml).toMatch(/--project "\$FIREBASE_PROJECT"/);
  });

  it('não deixa publicações simultâneas nem o job sem limite de tempo', () => {
    expect(antesDoJob).toMatch(/concurrency:\s*\n\s*group: regras-staging\s*\n\s*cancel-in-progress: false/);
    expect(jobs).toMatch(/timeout-minutes: \d+/);
    expect(jobs).toMatch(/if: github\.ref == 'refs\/heads\/staging'/);
  });
});
