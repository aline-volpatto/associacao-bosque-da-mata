import usePageTitle from '../../hooks/usePageTitle.js';
import { quemSomos } from '../../content/quem-somos.js';
import ProvisionalTextMark from './ProvisionalTextMark.jsx';
import './QuemSomos.css';

export const path = '/quem-somos';

export default function QuemSomos({ title, documentTitle }) {
  usePageTitle(documentTitle);

  return (
    <article className="quem-somos">
      <h1 tabIndex={-1}>{title}</h1>
      <ProvisionalTextMark />
      <p className="quem-somos__lead">{quemSomos.lead}</p>
      {quemSomos.paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </article>
  );
}
