import { StrictMode } from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from './App.jsx';
import { SITE_TITLE, menuItems, routes } from './routes.js';

const EM_CONSTRUCAO = 'Em construção. Esta página estará disponível em breve.';

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

const PAGINA_NAO_ENCONTRADA = 'Página não encontrada';

describe('App: rotas', () => {
  const pathsDeclarados = [
    '/',
    '/area-do-morador',
    '/cadastro',
    '/privacidade',
    '/quem-somos',
    '/calendario',
    '/reunioes-e-atas',
    '/codigo-de-conduta',
    '/grupos-de-whatsapp',
    '/ocorrencias',
    '/telefones-uteis',
    '/eventos',
    '/fotos',
    '/parceiros',
    '/espaco-pet',
    '/espaco-pet/registrar',
    '/espaco-pet/:pet',
    '/faca-parte',
    '/servicos-do-bosque',
    '/servicos-do-bosque/categoria/:categoria',
    '/servicos-do-bosque/profissional/:id',
  ];

  // Endereços acessados de fato: o :pet vira um valor concreto.
  const paginas = [
    ['/', 'Associação Moradores Bosque da Mata', SITE_TITLE],
    ['/area-do-morador', 'Área do morador'],
    ['/cadastro', 'Cadastro'],
    ['/privacidade', 'Política de privacidade'],
    ['/quem-somos', 'Quem somos'],
    ['/calendario', 'Calendário'],
    ['/reunioes-e-atas', 'Reuniões e atas'],
    ['/codigo-de-conduta', 'Código de conduta'],
    ['/grupos-de-whatsapp', 'Grupos de WhatsApp'],
    ['/ocorrencias', 'Ocorrências'],
    ['/telefones-uteis', 'Telefones úteis'],
    ['/eventos', 'Eventos'],
    ['/fotos', 'Fotos'],
    ['/parceiros', 'Parceiros'],
    ['/espaco-pet', 'Espaço Pet'],
    ['/espaco-pet/registrar', 'Registrar pet'],
    ['/espaco-pet/exemplo', 'Pet'],
    ['/faca-parte', 'Faça parte'],
    ['/servicos-do-bosque', 'Serviços do Bosque'],
    // Antes de os dados chegarem, a categoria mostra o título da rota.
    ['/servicos-do-bosque/categoria/exemplo', 'Categoria de serviços'],
    ['/servicos-do-bosque/profissional/exemplo', 'Profissional'],
  ];

  it('declara exatamente as rotas da Entrega 1', () => {
    expect(routes.map((route) => route.path)).toEqual(pathsDeclarados);
  });

  it('marca como dinâmicas só as rotas com parâmetro', () => {
    expect(routes.filter((route) => route.dynamic).map((route) => route.path)).toEqual([
      '/espaco-pet/:pet',
      '/servicos-do-bosque/categoria/:categoria',
      '/servicos-do-bosque/profissional/:id',
    ]);
  });

  it.each(paginas)('%s mostra o h1 e o título do documento', (path, h1, documentTitle) => {
    renderAt(path);
    expect(screen.getByRole('heading', { level: 1, name: h1 })).toBeInTheDocument();
    expect(document.title).toBe(documentTitle ?? `${h1} · ${SITE_TITLE}`);
  });

  it('mostra a página 404 com link para o Início em rota desconhecida', () => {
    renderAt('/rota-que-nao-existe');
    expect(
      screen.getByRole('heading', { level: 1, name: PAGINA_NAO_ENCONTRADA }),
    ).toBeInTheDocument();
    expect(document.title).toBe(`${PAGINA_NAO_ENCONTRADA} · ${SITE_TITLE}`);
    expect(screen.getByRole('link', { name: 'Voltar para o Início' })).toHaveAttribute('href', '/');
  });
});

describe('App: descoberta de páginas', () => {
  it('mostra a página real do Início, e não o "Em construção"', () => {
    renderAt('/');
    expect(screen.getByText(/^Texto provisório/)).toBeInTheDocument();
    expect(screen.queryByText(EM_CONSTRUCAO)).not.toBeInTheDocument();
  });
});

describe('App: layout acessível', () => {
  it('tem skip link que leva ao <main> focável', () => {
    renderAt('/');
    const skipLink = screen.getByRole('link', { name: 'Pular para o conteúdo' });
    expect(skipLink).toHaveAttribute('href', '#conteudo');
    expect(skipLink).toHaveClass('skip-link');

    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('id', 'conteudo');
    expect(main).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('não move o foco na primeira carga, mesmo em StrictMode', () => {
    render(
      <StrictMode>
        <MemoryRouter initialEntries={['/quem-somos']}>
          <App />
        </MemoryRouter>
      </StrictMode>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Quem somos' })).toBeInTheDocument();
    expect(document.body).toHaveFocus();
  });

  it('move o foco para o h1 depois de navegar por um link', async () => {
    const user = userEvent.setup();
    renderAt('/rota-que-nao-existe');

    await user.click(screen.getByRole('link', { name: 'Voltar para o Início' }));

    const h1 = screen.getByRole('heading', {
      level: 1,
      name: 'Associação Moradores Bosque da Mata',
    });
    expect(h1).toHaveFocus();
    expect(document.title).toBe(SITE_TITLE);
  });
});

describe('routes.js: itens do menu', () => {
  it('segue a ordem do desenho e termina em Serviços do Bosque, página do próprio site', () => {
    expect(menuItems.map((item) => item.label)).toEqual([
      'Quem somos',
      'Calendário',
      'Reuniões e atas',
      'Código de conduta',
      'Grupos de WhatsApp',
      'Ocorrências',
      'Telefones úteis',
      'Eventos',
      'Fotos',
      'Parceiros',
      'Espaço Pet',
      'Faça parte',
      'Serviços do Bosque',
    ]);
    expect(menuItems.at(-1)).toEqual({
      label: 'Serviços do Bosque',
      to: '/servicos-do-bosque',
      external: false,
    });
  });
});

describe('index.html', () => {
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');

  it('impede a indexação por buscadores', () => {
    const robots = new DOMParser()
      .parseFromString(html, 'text/html')
      .querySelector('meta[name="robots"]');
    expect(robots?.getAttribute('content')).toBe('noindex, nofollow');
  });

  it('não tem script inline (a CSP vai bloqueá-los)', () => {
    const scripts = html.match(/<script\b[^>]*>/g) ?? [];
    expect(scripts.length).toBeGreaterThan(0);
    scripts.forEach((tag) => expect(tag).toMatch(/\bsrc=/));
  });

  it('usa como título o mesmo título do Início', () => {
    const title = new DOMParser().parseFromString(html, 'text/html').title;
    expect(title).toBe(SITE_TITLE);
  });
});
