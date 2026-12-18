import {useEffect, useState} from 'react';
import {allergenNames, diets, rupeesToMinor} from './menuFilterState';
import type {MenuFilters as Filters} from './menuFilterState';
import './menu-filters.css';

function PriceInput({label, amount, update}: {label: string; amount?: number; update: (value: string) => void}) {
  const [text, setText] = useState(amount === undefined ? '' : String(amount / 100));
  useEffect(() => setText(amount === undefined ? '' : String(amount / 100)), [amount]);
  return <label>{label}<input type="number" min={0} max={10000000} step="0.01" value={text} onChange={event => {
    const next = event.target.value; setText(next);
    if (!next) update('');
    else {const minor = rupeesToMinor(next); if (minor !== undefined) update(String(minor));}
  }}/></label>;
}

export function MenuFilters({filters, update, toggle}: {
  filters: Filters;
  update: (key: string, value: string) => void;
  toggle: (key: string, value: string) => void;
}) {
  return <details className="menu-filters"><summary>Filter dishes</summary>
    <div className="filter-controls">
      <fieldset><legend>Restaurant-declared dietary labels</legend>{diets.map(diet => <label className="filter-check" key={diet}><input type="checkbox" checked={filters.dietary.includes(diet)} onChange={() => toggle('dietary', diet)}/>{diet.replaceAll('_', ' ')}</label>)}</fieldset>
      <fieldset><legend>Price and preparation</legend>
        <PriceInput label="Minimum price (Rs.)" amount={filters.price_min} update={value => update('price_min', value)}/>
        <PriceInput label="Maximum price (Rs.)" amount={filters.price_max} update={value => update('price_max', value)}/>
        <label>Maximum spice<select value={filters.spice_max ?? ''} onChange={event => update('spice_max', event.target.value)}><option value="">Any spice</option>{[0, 1, 2, 3, 4, 5].map(level => <option key={level} value={level}>{level} / 5</option>)}</select></label>
        <label>Maximum preparation time (minutes)<input type="number" min={0} max={1440} value={filters.prep_max ?? ''} onChange={event => update('prep_max', event.target.value)}/></label>
        <p>Price matches at least one portion. Unconfirmed prices, timing or spice do not match a limit.</p>
      </fieldset>
      <fieldset><legend>Allergen exclusions</legend><p>Unknown is not allergen-free. Exclusions hide unknown data by default. The current declarations cannot certify absence.</p>
        {allergenNames.map(name => <label className="filter-check" key={name}><input type="checkbox" checked={filters.exclude_allergens.includes(name)} onChange={() => toggle('exclude_allergens', name)}/>{name.replaceAll('_', ' ')}</label>)}
        <label className="filter-check"><input type="checkbox" checked={filters.include_unknown_allergens} onChange={event => update('include_unknown_allergens', event.target.checked ? 'true' : '')}/>Include unknown declarations for staff confirmation</label>
      </fieldset>
    </div>
    <label className="filter-check"><input type="checkbox" checked={filters.available_only} onChange={event => update('available_only', event.target.checked ? 'true' : '')}/>Only confirmed available dishes</label>
    <label className="filter-check"><input type="checkbox" checked={filters.bestseller_only} onChange={event => update('bestseller_only', event.target.checked ? 'true' : '')}/>Restaurant-selected bestsellers</label>
    <p>Rating filters will appear when real reviews are connected. No scores or sales claims are invented.</p>
  </details>;
}
