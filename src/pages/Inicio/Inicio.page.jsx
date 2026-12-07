import { inicio } from '../../content/inicio.js';
import usePageTitle from '../../hooks/usePageTitle.js';
import TextoProvisorio from './TextoProvisorio.jsx';
import './Inicio.css';

export const path = '/';

export default function Inicio({ title, documentTitle }) {
  usePageTitle(documentTitle);

  return (
    <div className="inicio">
      <h1 tabIndex={-1}>{title}</h1>
      <div className="inicio__apresentacao">
        {inicio.provisorio && <TextoProvisorio />}
        {inicio.paragrafos.map((paragrafo) => (
          <p key={paragrafo}>{paragrafo}</p>
        ))}
      </div>
    </div>
  );
}
