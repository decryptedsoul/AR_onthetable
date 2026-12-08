import {useState} from 'react';
import type {FormEvent} from 'react';
import type {Dish} from './types';
import {money} from './format';
import {AllergenPanel, PreparationFacts} from './DishFacts';
import {Modal} from './Modal';

export function DishDetails({dish, currency, onClose, onAR}: {
  dish: Dish; currency: string; onClose: () => void; onAR: () => void;
}) {
  const [submitted, setSubmitted] = useState(false);
  const price = dish.portions[0]?.price_minor;
  function submit(event: FormEvent<HTMLFormElement>) {event.preventDefault(); setSubmitted(true);}
  return <Modal id="dish-dialog" className="dish-dialog sourced-dialog" titleId="dish-title" onClose={onClose}>
    <div className="dialog-details">
      <p>{dish.category}</p><h2 id="dish-title">{dish.name}</h2>
      <p className="data-note">If you have a severe allergy, confirm ingredients and cross-contact risks with restaurant staff before choosing a dish.</p>
      <div className="detail-price"><strong>{price != null ? money(price, currency) : 'Price pending'}</strong>
        <span>{dish.is_sample ? 'Fictional demonstration price' : 'Public listing reference - Confirm current price with staff'}</span></div>
      <PreparationFacts dish={dish}/>
      {dish.portions.length > 1 && <section aria-label="Portion options"><h3>Portion options</h3><ul>{dish.portions.map(portion => <li key={portion.id}>{portion.label}: {portion.quantity} - {portion.price_minor === null ? 'Price pending' : money(portion.price_minor, currency)}</li>)}</ul></section>}
      <button className="button" id="dish-ar" onClick={onAR}>Explore the preview demo &rarr;</button>
      <p className="data-note">This dish's model is planned. The preview page uses a clearly labeled sample object.</p>
      {dish.source_url && <p className="data-note"><a href={dish.source_url} target="_blank" rel="noopener noreferrer">Menu source: MenuPak</a> - Checked {dish.source_observed_on}</p>}
    </div>
    <div className="detail-sections">
      <section><h3>Ingredients &amp; allergens</h3><AllergenPanel dish={dish}/></section>
      {dish.nutrition && <section aria-label="Estimated nutrition"><h3>Estimated nutrition</h3><p>Per {dish.nutrition.serving}: {dish.nutrition.calories} calories, protein {dish.nutrition.protein_g} g, carbohydrate {dish.nutrition.carbs_g} g, fat {dish.nutrition.fat_g} g. Restaurant-supplied estimate.</p></section>}
      <details><summary>Guest reviews - Planned</summary>
        <p>No verified reviews are connected. This form is a local demonstration; nothing is sent, published or stored.</p>
        <form className="review-form" onSubmit={submit}>
          <label>Rating<select required defaultValue=""><option value="">Choose a rating</option>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} / 5</option>)}</select></label>
          <label>Your review<textarea required minLength={3} maxLength={1000} placeholder="How was your experience?"/></label>
          <button className="button" type="submit">Try demo review</button>
          {submitted && <p role="status">Demo complete. Your review has not been saved or published.</p>}
        </form>
      </details>
    </div>
  </Modal>;
}
