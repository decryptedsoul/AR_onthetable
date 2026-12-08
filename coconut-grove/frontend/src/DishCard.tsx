import {useState} from 'react';
import type {Dish} from './types';
import {money, spiceLabel} from './format';

export function Heart() {return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-8-4.6-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.4-8 10-8 10Z"/></svg>;}

export function DishCard({dish, currency, saved, onSave, onOpen}: {dish: Dish; currency: string; saved: boolean; onSave: () => void; onOpen: () => void}) {
  const [failedImage, setFailedImage] = useState('');
  const prices = dish.portions.flatMap(portion => portion.price_minor === null ? [] : [portion.price_minor]);
  const minimum = prices.length ? Math.min(...prices) : null;
  const maximum = prices.length ? Math.max(...prices) : null;
  const states = Object.values(dish.allergen_states || {});
  const unknownAllergens = states.length < 9 || states.includes('unknown');
  return <article className="dish-card sourced-dish"><div className="dish-info">
    {dish.image_url && failedImage !== dish.image_url && <img className="dish-thumbnail" src={dish.image_url} alt={dish.photo_alt || dish.name} width={112} height={112} loading="lazy" onError={() => setFailedImage(dish.image_url)}/>}
    <p className="dish-category">{dish.category}</p>
    <div className="dish-top"><button className="dish-title-button" onClick={onOpen}><h3>{dish.name}</h3></button><button className="favorite-button" onClick={onSave} aria-label={(saved ? 'Unsave ' : 'Save ') + dish.name} aria-pressed={saved}><Heart/></button></div>
    {dish.description && <p className="dish-description">{dish.description}</p>}
    <div className="dish-meta">
      <span>{dish.preparation_minutes ? dish.preparation_minutes.join('–') + ' min' : 'Time pending'}</span>
      <span>{dish.spice_level === null ? 'Spice pending' : spiceLabel(dish.spice_level) + ' (' + dish.spice_level + '/5)'}</span>
      {dish.dietary_labels?.map(diet => <span key={diet}>{diet.replaceAll('_', ' ')}</span>)}
      {dish.bestseller && <span>Bestseller · Restaurant selection</span>}
      {dish.chef_special && <span>Chef's Special</span>}
      {dish.is_sample && <span>Fictional sample</span>}
    </div>
    <p className="dish-warning">{dish.available === false ? 'Sold out' : dish.available === true ? 'Available' : 'Availability unconfirmed — ask staff'}</p>
    {unknownAllergens && <p className="dish-warning">Allergen information unconfirmed — ask staff.</p>}
    <div className="dish-bottom"><span className="price">{minimum !== null ? money(minimum, currency) + (maximum !== minimum ? ' – ' + money(maximum!, currency) : '') : 'Price pending'}<small>{dish.is_sample ? 'Demonstration price' : 'Reference price · Confirm with staff'}</small></span><button className="dish-detail-link" onClick={onOpen}>Explore dish &rarr;</button></div>
  </div></article>;
}