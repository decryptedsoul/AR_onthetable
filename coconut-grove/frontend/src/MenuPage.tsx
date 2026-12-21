import {useEffect} from 'react';
import {useSearchParams} from 'react-router-dom';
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
  useEffect(() => {document.title = dish.name + ' · Coconut Grove';}, [dish]);
  function select(i: number) {
    const next = new URLSearchParams(params);
    next.set('dish', dishes[(i + dishes.length) % dishes.length].id);
    setParams(next, {replace:true});
  }
  return <main className="gallery" id="main-content">
    <header className="grove-bar">
      <div><img src="/assets/palm.svg" width="35" height="42" alt=""/>Coconut Grove</div>
      <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10"/></svg>3D Menu</span>
    </header>
    <div className="dish-heading" aria-live="polite">
      <p>0{index + 1} <span>/</span> 0{dishes.length}</p>
      <h1 key={dish.id}>{dish.name}</h1>
    </div>
    <section className="dish-view" aria-label="Interactive dish preview">
      <PreviewPage key={dish.id} name={dish.name} file={dish.file}/>
      {[-1,1].map(step => <button className="browse" key={step} aria-label={step === 1 ? 'Next dish' : 'Previous dish'} onClick={() => select(index + step)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
      </button>)}
    </section>
    <nav className="dish-picker" aria-label="Choose a dish">
      {dishes.map((item,i) => <button key={item.id} aria-label={item.name} aria-pressed={i === index} onClick={() => select(i)}>
        <img src={'/models/'+item.file+'.webp'} alt=""/><span>{item.name}</span><span className="compact-name">{item.short}</span>
      </button>)}
    </nav>
  </main>;
}
