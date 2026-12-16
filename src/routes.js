// Lista única das rotas da Entrega 1. Usada pelo App (React Router), pelo menu (AB-011)
// e pela pré-renderização (AB-009). Só dados: sem JSX nem import de componentes,
// para poder ser lida também em Node.
//
// - inMenu: a rota aparece no menu, com o próprio title como rótulo.
// - dynamic: o path tem parâmetro (ex.: :pet); a pré-renderização só gera HTML para os
//   valores conhecidos (ver pagesToRender em scripts/prerender.mjs).

export const SITE_TITLE = 'Associação de Moradores · Bosque da Mata';

export function documentTitleFor(title) {
  return `${title} · ${SITE_TITLE}`;
}

function route(path, title, { inMenu = false, dynamic = false } = {}) {
  return { path, title, documentTitle: documentTitleFor(title), inMenu, dynamic };
}

const MENU = { inMenu: true };

export const routes = [
  { ...route('/', 'Associação Moradores Bosque da Mata'), documentTitle: SITE_TITLE },
  route('/area-do-morador', 'Área do morador'),
  route('/cadastro', 'Cadastro'),
  route('/privacidade', 'Política de privacidade'),
  route('/quem-somos', 'Quem somos', MENU),
  route('/calendario', 'Calendário', MENU),
  route('/reunioes-e-atas', 'Reuniões e atas', MENU),
  route('/codigo-de-conduta', 'Código de conduta', MENU),
  route('/grupos-de-whatsapp', 'Grupos de WhatsApp', MENU),
  route('/ocorrencias', 'Ocorrências', MENU),
  route('/telefones-uteis', 'Telefones úteis', MENU),
  route('/eventos', 'Eventos', MENU),
  route('/fotos', 'Fotos', MENU),
  route('/parceiros', 'Parceiros', MENU),
  route('/espaco-pet', 'Espaço Pet', MENU),
  route('/espaco-pet/registrar', 'Registrar pet'),
  route('/espaco-pet/:pet', 'Pet', { dynamic: true }),
  route('/faca-parte', 'Faça parte', MENU),
  route('/servicos-do-bosque', 'Serviços do Bosque', MENU),
  route('/servicos-do-bosque/categoria/:categoria', 'Categoria de serviços', { dynamic: true }),
  route('/servicos-do-bosque/profissional/:id', 'Profissional', { dynamic: true }),
];

export const notFoundRoute = route('*', 'Página não encontrada');

// Itens do menu na ordem do desenho; "Reuniões e atas", fora dele, vem depois de Calendário.
export const menuItems = routes
  .filter((item) => item.inMenu)
  .map(({ path, title }) => ({ label: title, to: path, external: false }));
