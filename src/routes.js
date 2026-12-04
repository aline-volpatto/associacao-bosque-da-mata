// Lista única das rotas da Entrega 1. Usada pelo App (React Router), pelo menu (AB-011)
// e pela pré-renderização (AB-009). Só dados: sem JSX nem import de componentes,
// para poder ser lida também em Node.

export const SITE_TITLE = 'Associação de Moradores · Bosque da Mata';

export const SERVICOS_DO_BOSQUE_URL = 'https://servicosbosquedamata.netlify.app';

export function documentTitleFor(title) {
  return `${title} · ${SITE_TITLE}`;
}

function route(path, title, menuLabel) {
  return { path, title, documentTitle: documentTitleFor(title), menuLabel };
}

export const routes = [
  {
    path: '/',
    title: 'Associação Moradores Bosque da Mata',
    documentTitle: SITE_TITLE,
    menuLabel: undefined,
  },
  route('/area-do-morador', 'Área do morador'),
  route('/cadastro', 'Cadastro'),
  route('/quem-somos', 'Quem somos', 'Quem somos'),
  route('/calendario', 'Calendário', 'Calendário'),
  route('/codigo-de-conduta', 'Código de conduta', 'Código de conduta'),
  route('/grupos-de-whatsapp', 'Grupos de WhatsApp', 'Grupos de WhatsApp'),
  route('/ocorrencias', 'Ocorrências', 'Ocorrências'),
  route('/telefones-uteis', 'Telefones úteis', 'Telefones úteis'),
  route('/eventos', 'Eventos', 'Eventos'),
  route('/fotos', 'Fotos', 'Fotos'),
  route('/parceiros', 'Parceiros', 'Parceiros'),
  route('/espaco-pet', 'Espaço Pet', 'Espaço Pet'),
  route('/espaco-pet/registrar', 'Registrar pet'),
  route('/espaco-pet/:pet', 'Pet'),
  route('/faca-parte', 'Faça parte', 'Faça parte'),
];

export const notFoundRoute = route('*', 'Página não encontrada');

// Itens do menu na ordem do desenho. "Serviços do Bosque" é link externo, não rota.
export const menuItems = [
  ...routes
    .filter((item) => item.menuLabel)
    .map(({ path, menuLabel }) => ({ label: menuLabel, to: path, external: false })),
  { label: 'Serviços do Bosque', href: SERVICOS_DO_BOSQUE_URL, external: true },
];
