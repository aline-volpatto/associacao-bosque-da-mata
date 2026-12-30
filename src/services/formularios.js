/**
 * Envio dos formulários de exemplo da Entrega 1.
 * Nenhum dado sai do navegador: não há requisição, armazenamento nem log.
 * Na Entrega 2, esta função passa a enviar ao Firebase, e o servidor (regras e funções) deve:
 * - validar tudo de novo no servidor (a validação do navegador é só experiência de uso);
 * - verificar anexos pelo conteúdo real, com limites de tamanho e quantidade;
 * - exigir autenticação, controle por papel, CORS restrito e limite de tentativas;
 * - coletar o mínimo de dados (LGPD) e nunca registrar dados pessoais em logs;
 * - responder com estados explícitos (ex.: `enviado`, `erro`), sem detalhes internos.
 */
export async function submitExemplo() {
  return { status: 'indisponivel' };
}
