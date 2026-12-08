import { Link } from 'react-router-dom';
import { categoryPath, groupByInitial } from '../../lib/servicos/categories.js';
import { pluralize } from '../../lib/servicos/text.js';

/** Categorias em ordem alfabética, agrupadas pela letra inicial; cada uma leva à própria página. */
export default function CategoryList({ categories }) {
  return groupByInitial(categories).map(([letter, items]) => (
    <div key={letter}>
      <h3 className="servicos__letter">{letter}</h3>
      <ul className="servicos__list">
        {items.map(({ slug, nome, total }) => (
          <li key={slug}>
            <Link className="servicos__category" to={categoryPath(slug)}>
              <span className="servicos__name">{nome}</span>{' '}
              <span className="servicos__meta">{pluralize(total, 'profissional', 'profissionais')}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  ));
}
