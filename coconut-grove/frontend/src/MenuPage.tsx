import {useEffect, useRef} from 'react';
import {Link, useLocation, useSearchParams} from 'react-router-dom';
import PreviewPage from './PreviewPage';
import PitchStory from './PitchStory';
import './gallery.css';

// Names, prices and order follow Coconut Grove's printed menu; details were supplied by the team.
// Ids are unchanged so links and QR codes shared earlier still open the same dish.
const dishes = [
  {id:'cg-pasta-noodles-rice-penne-arrabbiata', name:'Calabrian Chili Pomodoro', category:'Pasta', price:2000, file:'penne-arrabbiata',
    ingredients:'Pasta, fresh tomatoes, Calabrian chili, garlic, olive oil, basil and Parmesan cheese.',
    allergens:'Gluten (wheat), milk (Parmesan).', serving:'15–20 minutes', portion:'300–350 grams', rating:4.5},
  {id:'cg-vegetable-fried-rice-vegetable-fried-rice', name:'Heritage Grain & Harvest Risotto-Style Rice', category:'Rice', price:1800, file:'vegetable-fried-rice',
    ingredients:'Heritage grains, Arborio rice, seasonal vegetables, vegetable stock, Parmesan cheese, butter and fresh herbs.',
    allergens:'Milk (butter and Parmesan); celery may be present in stock.', serving:'20–25 minutes', portion:'300–350 grams', rating:4.3},
  {id:'cg-appetizers-chicken-strips', name:'Crispy Chicken Goujons', category:'Chicken', price:900, file:'chicken-strips',
    ingredients:'Boneless chicken strips, flour, breadcrumbs, eggs, milk, seasoning and cooking oil.',
    allergens:'Gluten (wheat), eggs and milk.', serving:'12–15 minutes', portion:'200–250 grams, about 5–6 pieces', rating:4.6},
  {id:'cg-appetizers-fries', name:'Pommes Frites', category:'Sides', price:300, file:'fries',
    ingredients:'Fresh potatoes, vegetable oil and salt.',
    allergens:'None in the basic recipe. Cross-contact may occur during frying.', serving:'8–12 minutes', portion:'150–180 grams', rating:4.4},
  {id:'cg-burgers-and-sandwiches-chicken-jalapeno-burger', name:'The Reserve Chuck Smash', category:'Burgers', price:650, file:'chicken-jalapeno-burger',
    ingredients:'Ground beef chuck, burger bun, cheddar cheese, lettuce, tomato, pickles, caramelized onions and special burger sauce.',
    allergens:'Gluten (bun), milk (cheese), eggs and mustard (depending on sauce).', serving:'15–20 minutes', portion:'300–350 grams, one burger', rating:4.7},
];
const rupees = (n: number) => 'Rs ' + n.toLocaleString('en-PK');
const arrow = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>;

export default function MenuPage() {
  const [params, setParams] = useSearchParams();
  const dish = dishes.find(d => d.id === params.get('dish'));
  const {hash, search} = useLocation();
  useEffect(() => {document.title = (dish ? dish.name : 'Coconut Grove menu') + ' · Dine 3D';}, [dish]);
  useEffect(() => {
    if (hash !== '#about' && hash !== '#demo') return;
    const section = document.getElementById(hash.slice(1));
    section?.focus({preventScroll:true});
    section?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }, [hash]);
  // After switching between menu and dish (not on first load), move focus to the new heading and bring it into view.
  const shown = useRef(dish?.id);
  useEffect(() => {
    if (shown.current === dish?.id) return;
    shown.current = dish?.id;
    document.getElementById(dish ? 'dish-title' : 'menu-title')?.focus({preventScroll:true});
    const demo = document.getElementById('demo');
    if (demo && Math.abs(demo.getBoundingClientRect().top) > 1) demo.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }, [dish]);
  // Pushes a history entry, so the phone's Back button also returns to the menu.
  function open(id: string | null) {
    const next = new URLSearchParams(params);
    if (id) next.set('dish', id); else next.delete('dish');
    setParams(next);
  }
  return <main id="main-content">
    <div className="gallery" id="demo" tabIndex={-1}>
    <header className="grove-bar">
      <div><img src="/assets/table.svg" width="35" height="35" alt=""/>Dine 3D
        <p className="partner-tag"><span>In partnership with</span><img src="/assets/palm.svg" width="18" height="22" alt=""/><strong>Coconut Grove</strong></p>
      </div>
      <Link to={{search,hash:'#about'}}>How it works ↓</Link>
    </header>
    {dish ? <section className="dish-view" aria-labelledby="dish-title">
      <div className="dish-stage">
        <PreviewPage key={dish.id} name={dish.name} file={dish.file}/>
      </div>
      <div className="dish-info">
        <h1 id="dish-title" tabIndex={-1}>{dish.name}</h1>
        <p className="dish-price"><strong>{rupees(dish.price)}</strong>
          <span className="rating"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6-4.5-4.2 6.1-.8z"/></svg>{dish.rating} out of 5</span></p>
        <dl className="dish-facts">
          <div><dt>Serving time</dt><dd>{dish.serving}</dd></div>
          <div><dt>Portion</dt><dd>{dish.portion}</dd></div>
        </dl>
        <h2>What’s in it</h2>
        <p>{dish.ingredients}</p>
        <div className="allergens">
          <h2>Allergens</h2>
          <p>{dish.allergens}</p>
          <p className="allergy-note">Severe allergy? Confirm with staff before ordering.</p>
        </div>
        <button className="explore-more" onClick={() => open(null)}>{arrow}Explore more dishes</button>
      </div>
    </section> : <section className="menu-list" aria-labelledby="menu-title">
      <h1 id="menu-title" tabIndex={-1}>Coconut Grove menu</h1>
      <p>Explore a dish to see it in 3D, with what’s in it and how long it takes.</p>
      <ul>
        {dishes.map(item => <li key={item.id}>
          <span className="menu-category">{item.category}</span>
          <span className="menu-name">{item.name}</span>
          <span className="menu-price">{rupees(item.price)}</span>
          <button aria-label={'Explore ' + item.name} onClick={() => open(item.id)}>Explore{arrow}</button>
        </li>)}
      </ul>
    </section>}
    </div>
    <PitchStory dishes={dishes} onPick={open}/>
  </main>;
}
