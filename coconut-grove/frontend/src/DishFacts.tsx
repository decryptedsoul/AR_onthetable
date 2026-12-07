import type {Dish} from './types';
import {spiceLabel} from './format';

const allergens = [
  ['milk', 'Milk'], ['eggs', 'Eggs'], ['fish', 'Fish'], ['shellfish', 'Shellfish'],
  ['tree_nuts', 'Tree nuts'], ['peanuts', 'Peanuts'], ['wheat', 'Wheat'], ['soy', 'Soy'], ['sesame', 'Sesame'],
] as const;
const labels = {contains: 'Contains', may_contain: 'May contain', unknown: 'Unknown — confirm with staff'};

export function PreparationFacts({dish}: {dish: Dish}) {
  return <dl className="facts">
    <div><dt><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg>Preparation time</dt><dd>{dish.preparation_minutes ? `${dish.preparation_minutes.join('–')} minutes` : 'Pending restaurant confirmation'}
      {dish.preparation_scope && <small> · {dish.preparation_scope}</small>}
      {dish.preparation_updated_at && <small> · Updated {new Date(dish.preparation_updated_at).toLocaleDateString()}</small>}</dd></div>
    <div><dt><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 5 6 6 6 11a6 6 0 0 1-12 0c0-3 3-5 3-7 0 3 2 4 3 5 2-3 2-5 0-9Z"/></svg>Spice level</dt><dd>{dish.spice_level === null ? 'Pending restaurant confirmation' : `${spiceLabel(dish.spice_level)} (${dish.spice_level}/5)`}</dd></div>
    <div><dt>Portion size</dt><dd>{dish.portions[0]?.quantity || 'Pending restaurant confirmation'}</dd></div>
    <div><dt>Availability</dt><dd>{dish.available === false ? 'Sold out' : dish.available === true ? 'Available' : 'Confirm with staff'}</dd></div>
  </dl>;
}

export function AllergenPanel({dish}: {dish: Dish}) {
  return <section aria-label="Ingredients and allergens">
    {dish.ingredients.length ? <p>Ingredients: {dish.ingredients.join(', ')}</p> : <p>Complete ingredients await restaurant confirmation.</p>}
    <dl className="facts">{allergens.map(([key, name]) => <div key={key}><dt><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 3v1"/></svg>{name}</dt><dd>{labels[dish.allergen_states?.[key] || 'unknown']}</dd></div>)}</dl>
    {dish.cross_contact_note && <p>Cross-contact: {dish.cross_contact_note}</p>}
    <p>Unknown does not mean allergen-free. No dietary claim is inferred from a photograph or dish name.</p>
  </section>;
}
