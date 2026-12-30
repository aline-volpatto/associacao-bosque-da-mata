import ExampleBadge from '../../components/ExampleBadge/ExampleBadge.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import './Privacidade.css';

export const path = '/privacidade';

// Texto provisório (AB-080): redigido pelo agente, aguarda a aprovação da responsável.
// Não inclui nome jurídico, CNPJ, endereço, contato nem encarregado: nada disso foi fornecido.
export default function Privacidade({ title, documentTitle }) {
  usePageTitle(documentTitle);

  return (
    <article className="privacidade">
      <h1 tabIndex={-1}>{title}</h1>
      <p className="privacidade__aviso" role="note">
        <ExampleBadge label="Texto provisório" /> Este texto aguarda a aprovação da responsável.
        Ele pode mudar antes de o cadastro abrir.
      </p>

      <p>
        Esta política explica, em palavras simples, como a plataforma da Associação de Moradores do
        Parque Residencial Bosque da Mata trata os seus dados pessoais, conforme a Lei nº
        13.709/2018 (Lei Geral de Proteção de Dados, a LGPD).
      </p>

      <h2>Quais dados coletamos e para quê</h2>
      <ul>
        <li>Nome, e-mail e telefone: para identificar você e falar com você sobre o cadastro.</li>
        <li>Endereço no bairro: para confirmar que você é morador do Bosque da Mata.</li>
        <li>
          Foto do comprovante de residência: só para conferir o endereço. Veja abaixo como ela é
          apagada.
        </li>
        <li>
          Origem do cadastro (por exemplo, o QR code pelo qual você chegou) e data do aceite desta
          política: para a associação saber como o cadastro chegou até você e provar que você leu e
          aceitou este texto.
        </li>
        <li>
          Ocorrências, e fotos de pets, que você mesmo enviar: para que a associação acompanhe os
          problemas do bairro e para o Espaço Pet.
        </li>
        <li>
          Senha: ela é tratada pelo serviço de autenticação. A associação não lê a sua senha.
        </li>
      </ul>

      <h2>O que não coletamos</h2>
      <p>Não pedimos o seu CPF.</p>

      <h2>Onde ficam as fotos e os comprovantes</h2>
      <p>
        As fotos e os comprovantes ficam guardados, de forma temporária, em servidores fora do
        Brasil: o armazenamento de arquivos usa a região dos Estados Unidos. As fotos só podem ser
        vistas por moradores aprovados.
      </p>

      <h2>Quando o comprovante é apagado</h2>
      <p>
        O comprovante de residência é apagado depois da conferência. Fica registrado só que ele foi
        conferido, com a data e quem conferiu. Como rede de segurança, uma regra automática apaga
        qualquer comprovante que ainda exista depois de 30 dias.
      </p>

      <h2>Como excluir a sua conta</h2>
      <p>
        Depois de entrar na área do morador, você pode excluir a sua própria conta. Ao excluir,
        os seus dados guardados pela plataforma e as suas fotos são apagados.
      </p>

      <h2>Seus direitos</h2>
      <p>
        A LGPD garante direitos a quem tem dados tratados, como saber quais dados temos, corrigi-los,
        pedir a exclusão e retirar o seu consentimento. Para exercer esses direitos, use o contato
        da associação, indicado abaixo.
      </p>

      <h2>Contato da associação</h2>
      <p className="privacidade__pendente">
        Contato da associação: em breve (será informado na entrega final).
      </p>
      <p>
        O nome jurídico da associação, o contato e a pessoa responsável por atender pedidos sobre
        dados ainda serão informados nesta página.
      </p>
    </article>
  );
}
