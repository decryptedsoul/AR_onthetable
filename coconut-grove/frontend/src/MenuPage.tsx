import {useEffect, useRef, useState} from 'react';
import {useNavigate, useSearchParams} from 'react-router-dom';
import {getMenu} from './api';
import type {Dish, MenuResponse} from './types';
import {DishCard} from './DishCard';
import {DishDetails} from './DishDetails';
import {MenuSkeleton} from './MenuSkeleton';
import {MenuFilters} from './MenuFilters';
import {boundedNumber, readMenuFilters} from './menuFilterState';
import {money} from './format';

function initialSaved(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem('grove-saved') || '[]');
    return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === 'string' && id.length > 0 && id.length <= 200))].slice(0, 100) : [];
  } catch {return [];}
}

export default function MenuPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const searchKey = params.toString();
  const query = (params.get('q') || '').slice(0, 100);
  const category = (params.get('category') || '').slice(0, 100);
  const offset = boundedNumber(params.get('offset'), 1000000) || 0;
  const savedOnly = params.get('saved') === '1';
  const filters = readMenuFilters(params);
  const [menu, setMenu] = useState<MenuResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [saved, setSaved] = useState(initialSaved);
  const [selected, setSelected] = useState<Dish | null>(null);
  const [toast, setToast] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const savedFilter = savedOnly ? JSON.stringify(saved) : null;

  function update(key: string, value: string) {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value); else next.delete(key);
      if (key !== 'offset') next.delete('offset');
      return next;
    }, {replace: true});
  }
  function toggle(key: string, value: string) {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      const values = next.getAll(key);
      next.delete(key);
      for (const item of values.includes(value) ? values.filter(item => item !== value) : [...values, value]) next.append(key, item);
      next.delete('offset'); return next;
    }, {replace: true});
  }
  function reset() {
    setParams(previous => {
      const next = new URLSearchParams();
      if (previous.has('table')) next.set('table', previous.get('table') || '');
      return next;
    }, {replace: true});
  }

  useEffect(() => {
    const controller = new AbortController();
    const current = new URLSearchParams(searchKey);
    const currentFilters = readMenuFilters(current);
    setLoading(true); setError('');
    const timer = setTimeout(() => {
      if (currentFilters.price_min !== undefined && currentFilters.price_max !== undefined && currentFilters.price_min > currentFilters.price_max) {
        setLoading(false); setError('Minimum price must not exceed maximum price. Adjust the limits or clear filters.'); return;
      }
      getMenu((current.get('q') || '').slice(0, 100), (current.get('category') || '').slice(0, 100),
        boundedNumber(current.get('offset'), 1000000) || 0, controller.signal,
        savedFilter === null ? undefined : JSON.parse(savedFilter) as string[], currentFilters)
        .then(value => {if (!controller.signal.aborted) setMenu(value);})
        .catch((cause: unknown) => {if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Unable to load menu.');})
        .finally(() => {if (!controller.signal.aborted) setLoading(false);});
    }, current.get('q') ? 200 : 0);
    return () => {clearTimeout(timer); controller.abort();};
  }, [searchKey, retry, savedFilter]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);
  function toggleSave(id: string) {
    if (!saved.includes(id) && saved.length >= 100) {
      clearTimeout(toastTimer.current); setToast('You can save up to 100 dishes on this device.');
      toastTimer.current = setTimeout(() => setToast(''), 2600); return;
    }
    const next = saved.includes(id) ? saved.filter(value => value !== id) : [...saved, id];
    setSaved(next);
    let message = next.includes(id) ? 'Dish saved' : 'Dish removed from saved';
    try {localStorage.setItem('grove-saved', JSON.stringify(next));} catch {message += '. Saved for this visit only.';}
    clearTimeout(toastTimer.current); setToast(message);
    toastTimer.current = setTimeout(() => setToast(''), 2600);
  }

  const visible = menu?.dishes || [];
  const currency = menu?.restaurant.currency || 'PKR';
  const chipKeys = ['q', 'category', 'dietary', 'exclude_allergens', 'price_min', 'price_max', 'spice_max', 'prep_max', 'available_only', 'bestseller_only', 'include_unknown_allergens', 'saved'];
  const chips = [...params.entries()].filter(([key]) => chipKeys.includes(key));
  function filterLabel(key: string, value: string) {
    if (key === 'price_min' || key === 'price_max') return (key === 'price_min' ? 'From ' : 'Up to ') + money(Number(value), currency);
    if (key === 'category') return menu?.categories.find(item => item.id === value)?.name || 'Selected category';
    if (key === 'q') return 'Search: ' + value.slice(0, 100);
    if (key === 'saved') return 'Saved dishes';
    if (key === 'available_only') return 'Confirmed available';
    if (key === 'bestseller_only') return 'Restaurant bestsellers';
    if (key === 'include_unknown_allergens') return 'Unknown declarations included';
    if (key === 'spice_max') return 'Spice up to ' + value + '/5';
    if (key === 'prep_max') return 'Preparation up to ' + value + ' min';
    return (key === 'exclude_allergens' ? 'Exclude ' : '') + value.replaceAll('_', ' ');
  }
  return <>
    <main className="menu-page" id="main-content">
      <header className="page-heading"><h1>What sounds good?</h1><p>From the grill to something sweet. Find a familiar favorite, or try something new.</p>
        <button className="saved-button" aria-pressed={savedOnly} onClick={() => update('saved', savedOnly ? '' : '1')}>Saved dishes ({saved.length})</button>
      </header>
      <section className="menu-section" id="menu" aria-labelledby="menu-title">
        <div className="section-heading"><h2 id="menu-title">Find your next favorite</h2></div>
        <div className="menu-tools">
          <label className="search-box" htmlFor="dish-search"><input id="dish-search" type="search" placeholder="Search the menu" autoComplete="off" maxLength={100} value={query} onChange={event => update('q', event.target.value)}/><span className="sr-only">Search the menu</span></label>
          <label className="mobile-category">Browse by category<select value={category} onChange={event => update('category', event.target.value)}><option value="">All dishes</option>{menu?.categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <div className="categories" role="group" aria-label="Menu categories"><button className="category" aria-pressed={!category} onClick={() => update('category', '')}>All dishes</button>{menu?.categories.map(item => <button className="category" key={item.id} aria-pressed={category === item.id} onClick={() => update('category', item.id)}>{item.name}</button>)}</div>
        </div>
        <MenuFilters filters={filters} update={update} toggle={toggle}/>
        <div className="menu-notice"><span className="sample-label">Published menu reference</span><p>Names and reference prices from <a href="https://www.menupak.com/m/coconut-grove-karachi" target="_blank" rel="noopener noreferrer">MenuPak</a>, checked 6 Nov 2026. Current prices, ingredients and serving details require restaurant confirmation.</p></div>
        {chips.length > 0 && <ul className="active-filters" aria-label="Active menu filters">{chips.map(([key, value]) => <li key={key + value}><button aria-label={'Remove filter: ' + filterLabel(key, value)} onClick={() => key === 'dietary' || key === 'exclude_allergens' ? toggle(key, value) : update(key, '')}>{filterLabel(key, value)} <span aria-hidden="true">×</span></button></li>)}</ul>}
        <div className="results-line"><p role="status" aria-live="polite">{loading ? 'Loading menu…' : error ? 'Menu unavailable' : String(menu?.total || 0) + (menu?.total === 1 ? ' dish' : ' dishes') + (savedOnly ? ' saved' : ' to explore')}</p>{(chips.length > 0 || offset > 0) && <button className="text-button" onClick={reset}>Clear filters</button>}</div>
        {error && <div className="empty-state" role="alert"><h3>We could not load the menu</h3><p>{error}</p><button className="button" onClick={() => setRetry(value => value + 1)}>Try again</button></div>}
        <div id="dish-list" className="dish-list" aria-busy={loading}>{loading && <MenuSkeleton count={3}/>} {!loading && !error && visible.map(dish => <DishCard key={dish.id} dish={dish} currency={currency} saved={saved.includes(dish.id)} onSave={() => toggleSave(dish.id)} onOpen={() => setSelected(dish)}/>)}</div>
        {!loading && !error && !visible.length && <div className="empty-state"><h3>No dishes found</h3><p>Try another combination. Missing dietary or allergen facts are not treated as confirmed claims.</p><button className="button" onClick={reset}>Show all dishes</button></div>}
        {menu && !loading && !error && menu.total > menu.limit && <nav className="pagination" aria-label="Menu pages"><button className="text-button" disabled={offset === 0} onClick={() => update('offset', String(Math.max(0, offset - menu.limit)))}>Previous</button><span>Page {Math.floor(offset / menu.limit) + 1} of {Math.ceil(menu.total / menu.limit)}</span><button className="text-button" disabled={offset + menu.limit >= menu.total} onClick={() => update('offset', String(offset + menu.limit))}>Next</button></nav>}
      </section>
    </main>
    {selected && <DishDetails key={selected.id} dish={selected} currency={currency} onClose={() => setSelected(null)} onAR={() => navigate('/preview?dish=' + encodeURIComponent(selected.id))}/>}
    <div className={'toast ' + (toast ? 'visible' : '')} role="status" aria-live="polite">{toast}</div>
  </>;
}
