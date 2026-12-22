import {useEffect, useState} from 'react';
import {Link, useLocation, useSearchParams} from 'react-router-dom';
import PreviewPage from './PreviewPage';
import PitchStory from './PitchStory';
import './gallery.css';

const dishes = [
  {id:'cg-burgers-and-sandwiches-chicken-jalapeno-burger', name:'Chicken Jalapeno Burger', short:'Burger', file:'chicken-jalapeno-burger'},
  {id:'cg-pasta-noodles-rice-penne-arrabbiata', name:'Penne Arrabbiata', short:'Penne', file:'penne-arrabbiata'},
  {id:'cg-appetizers-fries', name:'Fries', short:'Fries', file:'fries'},
  {id:'cg-vegetable-fried-rice-vegetable-fried-rice', name:'Vegetable Fried Rice', short:'Fried Rice', file:'vegetable-fried-rice'},
  {id:'cg-appetizers-chicken-strips', name:'Chicken Strips', short:'Strips', file:'chicken-strips'},
];

export default function MenuPage() {
  const [params, setParams] = useSearchParams();
  const index = Math.max(0, dishes.findIndex(dish => dish.id === params.get('dish')));
  const dish = dishes[index];
  const {hash, search} = useLocation();
  const [textOnly, setTextOnly] = useState(false);
  useEffect(() => {document.title = dish.name + ' · Dine 3D';}, [dish]);
  useEffect(() => {
    if (hash !== '#about' && hash !== '#demo') return;
    const section = document.getElementById(hash.slice(1));
    section?.focus({preventScroll:true});
    section?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }, [hash]);
  function select(i: number) {
    const next = new URLSearchParams(params);
    next.set('dish', dishes[(i + dishes.length) % dishes.length].id);
    setParams(next, {replace:true});
  }
  function pick(i: number) {
    setTextOnly(false);
    select(i);
    const demo = document.getElementById('demo');
    demo?.focus({preventScroll:true});
    demo?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  return <main id="main-content">
    <div className="gallery" id="demo" tabIndex={-1}>
    <header className="grove-bar">
      <div><img src="/assets/table.svg" width="35" height="35" alt=""/>Dine 3D
        <p className="partner-tag"><span>In partnership with</span><img src="/assets/palm.svg" width="18" height="22" alt=""/><strong>Coconut Grove</strong></p>
      </div>
      <Link to={{search,hash:'#about'}}>How it works ↓</Link>
    </header>
    <section className="dish-view" aria-label="Interactive dish preview">
      <div className="dish-heading">
        <div className="view-switch" role="group" aria-label="Compare menu formats">
          <button aria-pressed={textOnly} onClick={() => setTextOnly(true)}>Text menu</button>
          <button aria-pressed={!textOnly} onClick={() => setTextOnly(false)}>3D preview</button>
        </div>
      </div>
      {/* The dish name sits behind the model as a backdrop; screen readers still get it as the page heading. */}
      <div className={textOnly ? 'sr-only' : 'dish-name'} aria-live="polite"><h1 key={dish.id}>{dish.name}</h1></div>
      {textOnly ? <div className="paper-menu">
        <p>What can a dish name tell you?</p>
        {dishes.map((item,i) => <button key={item.id} onClick={() => {select(i); setTextOnly(false);}}>
          {item.name}<span>See in 3D ↗</span>
        </button>)}
      </div> : <PreviewPage key={dish.id} name={dish.name} file={dish.file}/>}
      {!textOnly && [-1,1].map(step => <button className="browse" key={step} aria-label={step === 1 ? 'Next dish' : 'Previous dish'} onClick={() => select(index + step)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
      </button>)}
    </section>
    <nav className="dish-picker" aria-label="Choose a dish" hidden={textOnly}>
      {dishes.map((item,i) => <button key={item.id} aria-label={item.name} aria-pressed={i === index} onClick={() => select(i)}>
        <span>{item.short}</span><img src={'/models/'+item.file+'.webp'} alt=""/>
      </button>)}
    </nav>
    </div>
    <PitchStory dishes={dishes} onPick={pick}/>
  </main>;
}
