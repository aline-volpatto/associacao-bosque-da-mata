import usePageTitle from '../../hooks/usePageTitle.js';

export default function Placeholder({ title, documentTitle }) {
  usePageTitle(documentTitle);

  return (
    <>
      <h1 tabIndex={-1}>{title}</h1>
      <p>Em construção. Esta página estará disponível em breve.</p>
    </>
  );
}
