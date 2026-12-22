import {useEffect, useState} from 'react';
import {Link, useLocation, useSearchParams} from 'react-router-dom';
import PreviewPage from './PreviewPage';
import './gallery.css';

const dishes = [
  {id:'cg-burgers-and-sandwiches-chicken-jalapeno-burger', name:'Chicken Jalapeno Burger', short:'Burger', file:'chicken-jalapeno-burger'},
  {id:'cg-pasta-noodles-rice-penne-arrabbiata', name:'Penne Arrabbiata', short:'Penne', file:'penne-arrabbiata'},
  {id:'cg-appetizers-fries', name:'Fries', short:'Fries', file:'fries'},
  {id:'cg-vegetable-fried-rice-vegetable-fried-rice', name:'Vegetable Fried Rice', short:'Fried Rice', file:'vegetable-fried-rice'},
];

export default function MenuPage() {
  const [params, setParams] = useSearchParams();
  const index = Math.max(0, dishes.findIndex(dish => dish.id === params.get('dish')));
  const dish = dishes[index];
  const {hash, search} = useLocation();
  const [raw, setRaw] = useState(false);
  const [textOnly, setTextOnly] = useState(false);
  useEffect(() => {document.title = dish.name + ' · AR on the Table';}, [dish]);
  useEffect(() => {
    if (hash !== '#about' && hash !== '#demo') return;
    const section = document.getElementById(hash.slice(1));
    section?.focus({preventScroll:true});
    section?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }, [hash]);
  const burger = new URLSearchParams(params);
  burger.set('dish', dishes[0].id);
  function select(i: number) {
    const next = new URLSearchParams(params);
    next.set('dish', dishes[(i + dishes.length) % dishes.length].id);
    setParams(next, {replace:true});
  }
  return <main id="main-content">
    <div className="gallery" id="demo" tabIndex={-1}>
    <header className="grove-bar">
      <div><img src="/assets/table.svg" width="35" height="35" alt=""/>AR on the Table</div>
      <Link to={{search,hash:'#about'}}>How it works ↓</Link>
    </header>
    <div className="dish-heading" aria-live="polite">
      <p>In partnership with <img src="/assets/palm.svg" width="23" height="28" alt=""/> Coconut Grove</p>
      <h1 key={dish.id}>{dish.name}</h1>
      <div className="view-switch" role="group" aria-label="Compare menu formats">
        <button aria-pressed={textOnly} onClick={() => setTextOnly(true)}>Text menu</button>
        <button aria-pressed={!textOnly} onClick={() => setTextOnly(false)}>3D preview</button>
      </div>
    </div>
    <section className="dish-view" aria-label="Interactive dish preview">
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
        <img src={'/models/'+item.file+'.webp'} alt=""/><span>{item.name}</span><span className="compact-name">{item.short}</span>
      </button>)}
    </nav>
    </div>
    <section className="pitch" id="about" tabIndex={-1} aria-labelledby="pitch-title">
      <div className="pitch-intro">
        <p>AR on the Table</p>
        <h2 id="pitch-title">See what’s on the plate before you order.</h2>
        <p>Does the burger come with fries? Turn the plate to see what Coconut Grove served with it. Our interactive menu lets you look around each dish in your browser, without an app or camera access.</p>
        <Link to={{search:'?'+burger,hash:'#demo'}} onClick={() => setTextOnly(false)}>Explore the burger in 3D ↑</Link>
      </div>
      <div className="scan-story">
        <img loading="lazy" width="420" height="420" src={raw ? '/assets/burger-scan.webp' : '/models/chicken-jalapeno-burger.webp'}
          alt={raw ? 'Original scan including the table and green mat' : 'Finished burger plate with the surrounding table removed'}/>
        <div className="view-switch" role="group" aria-label="Compare scan stages">
          <button aria-pressed={raw} onClick={() => setRaw(true)}>Original scan</button>
          <button aria-pressed={!raw} onClick={() => setRaw(false)}>Menu ready</button>
        </div>
      </div>
      <div className="partner-story">
        <h3>Our partnership with Coconut Grove</h3>
        <div><p>We worked with Coconut Grove to bring four dishes from their kitchen to your screen. We removed the surrounding table from each scan and reduced the four models from 22.25 MB to 6.28 MB in total.</p>
          <p>Restaurants can share a menu like this with a link or a QR code. Today you can rotate and zoom in on the dishes. Next, we’re working toward placing them on your table in AR at a verified serving size.</p>
          <Link to={{search,hash:'#demo'}} onClick={() => setTextOnly(false)}>Back to the 3D menu ↑</Link>
        </div>
      </div>
    </section>
  </main>;
}
