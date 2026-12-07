import { groupByInitial } from '../../lib/servicos/categories.js';
import { pluralize } from '../../lib/servicos/text.js';
import { categoryButtonId } from './categoryButtonId.js';

/** Categorias em ordem alfabética, agrupadas pela letra inicial; cada uma filtra a página. */
export default function CategoryList({ categories, onSelect }) {
  return groupByInitial(categories).map(([letter, items]) => (
    <div key={letter}>
      <h3 className="servicos__letter">{letter}</h3>
      <ul className="servicos__list">
        {items.map(({ slug, nome, total }) => (
          <li key={slug}>
            <button
              type="button"
              id={categoryButtonId(slug)}
              className="servicos__category"
              onClick={() => onSelect(slug)}
            >
              <span className="servicos__name">{nome}</span>{' '}
              <span className="servicos__meta">{pluralize(total, 'profissional', 'profissionais')}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  ));
}
