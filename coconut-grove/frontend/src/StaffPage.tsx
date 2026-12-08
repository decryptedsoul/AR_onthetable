import {useEffect, useState} from 'react';
import type {FormEvent} from 'react';
import {createClient} from '@supabase/supabase-js';
import type {Dish} from './types';
import './staff.css';

const project = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const identity = project && key ? createClient(project, key, {auth: {persistSession: false}}) : null;
const api = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const restaurant = import.meta.env.VITE_RESTAURANT_ID || 'coconut-grove';
const prefix = `${api}/api/v1/staff/restaurants/${encodeURIComponent(restaurant)}`;
type StaffDish = Dish & {category_id: string; published: boolean; position: number};
type Catalog = {restaurant: {name: string; logo_url: string; hours: string; currency: string}; categories: {id: string; name: string; position: number}[]; dishes: StaffDish[]};
const allergens = ['milk', 'eggs', 'fish', 'shellfish', 'tree_nuts', 'peanuts', 'wheat', 'soy', 'sesame'];

export default function StaffPage() {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [selected, setSelected] = useState<StaffDish | null>(null);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!identity) return;
    const {data} = identity.auth.onAuthStateChange((_event, session) => {
      setToken(session?.access_token || null); setCatalog(null); setSelected(null); setCreating(false);
    });
    void identity.auth.getSession().then(({data: current}) => setToken(current.session?.access_token || null));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setNotice('Loading your restaurant…');
    fetch(prefix + '/catalog', {headers: {Authorization: `Bearer ${token}`}, signal: controller.signal})
      .then(async response => {
        if (!response.ok) {const body = await response.json(); throw new Error(typeof body.detail === 'string' ? body.detail : 'Unable to open the staff catalog.');}
        return response.json() as Promise<Catalog>;
      }).then(data => {if (!controller.signal.aborted) {setCatalog(data); setNotice('');}})
      .catch((error: unknown) => {if (!controller.signal.aborted) {setCatalog(null); setNotice(error instanceof Error ? error.message : 'Unable to load catalog.');}});
    return () => controller.abort();
  }, [token, revision]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!identity) return;
    setBusy(true); setNotice('Signing in…');
    try {
      const {error} = await identity.auth.signInWithPassword({email, password});
      setPassword('');
      if (error) throw error;
    } catch {setNotice('Sign-in failed. Check your email and password, then try again.');}
    finally {setBusy(false);}
  }

  async function mutate(path: string, method: string, body?: unknown) {
    if (!token || busy) return;
    setBusy(true); setNotice('Saving…');
    try {
      const response = await fetch(prefix + path, {method, headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'application/json'}, body: body === undefined ? undefined : JSON.stringify(body)});
      const result = await response.json();
      if (!response.ok) throw new Error(typeof result.detail === 'string' ? result.detail : 'Please check the form values.');
      setSelected(null); setCreating(false); setRevision(value => value + 1); setNotice('Saved.');
    } catch (error: unknown) {setNotice(error instanceof Error ? error.message : 'Save failed. Your changes have not been confirmed.');}
    finally {setBusy(false);}
  }

  function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    const number = (name: string) => form.get(name) === '' ? null : Number(form.get(name));
    void mutate(selected ? '/dishes/' + encodeURIComponent(selected.id) : '/dishes', selected ? 'PUT' : 'POST', {
      name: form.get('name'), category_id: form.get('category'), description: form.get('description'),
      image_url: form.get('image'), photo_alt: form.get('alt'), ingredients: String(form.get('ingredients')).split('\n').map(value => value.trim()).filter(Boolean),
      available: form.get('available') === 'yes', spice_level: number('spice'), preparation_min: number('prep_min'), preparation_max: number('prep_max'),
      preparation_scope: String(form.get('prep_scope')) || null, preparation_updated_at: new Date().toISOString(),
      cross_contact_note: form.get('cross_contact'), dietary_labels: form.getAll('diet'),
      bestseller: form.get('bestseller') === 'on', chef_special: form.get('chef_special') === 'on', nutrition: selected?.nutrition || null, position: selected?.position || 0,
      allergen_states: Object.fromEntries(allergens.map(name => [name, form.get('allergen_' + name)])),
      portions: [{label: form.get('portion'), quantity: form.get('quantity'), price_minor: number('price')}],
    });
  }

  return <main id="main-content" className="staff-page">
    <header className="page-heading"><h1>Restaurant workspace</h1><p>Maintain your menu, review dish information and control what guests can see.</p></header>
    <p role="status" aria-live="polite">{notice}</p>
    {!token ? <section className="staff-login" aria-labelledby="staff-login-title"><h2 id="staff-login-title">Staff sign in</h2>
      {!identity && <p>Staff sign-in is not configured for this deployment. Contact the project administrator.</p>}
      <form className="staff-form" onSubmit={signIn}>
        <label>Email<input type="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)}/></label>
        <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)}/></label>
        <button className="button" disabled={busy || !identity}>Sign in</button>
      </form><p>Access requires an active restaurant staff membership. No public registration is available here.</p>
    </section> : <>
      <div className="staff-actions"><button className="text-button" onClick={() => {void identity?.auth.signOut({scope: 'local'});}}>Sign out</button><button className="text-button" disabled={busy} onClick={() => setRevision(value => value + 1)}>Reload catalog</button></div>
      {catalog && <>
        <section><h2>Restaurant settings</h2><form className="staff-form" key={'settings-' + revision} onSubmit={event => {
          event.preventDefault(); const values = new FormData(event.currentTarget);
          void mutate('/settings', 'PUT', Object.fromEntries(values));
        }}>
          <label>Restaurant name<input name="name" required maxLength={160} defaultValue={catalog.restaurant.name}/></label>
          <label>Logo URL<input name="logo_url" maxLength={500} defaultValue={catalog.restaurant.logo_url}/></label>
          <label>Opening hours<textarea name="hours" maxLength={1000} defaultValue={catalog.restaurant.hours}/></label>
          <label>Currency<input name="currency" required pattern="[A-Z]{3}" maxLength={3} defaultValue={catalog.restaurant.currency}/></label>
          <button className="button" disabled={busy}>Save settings</button>
        </form></section>
        <section><h2>Categories</h2><ul>{catalog.categories.map(category => <li key={category.id}>{category.name}{' '}
          <button className="text-button" disabled={busy} onClick={() => {if (confirm('Archive ' + category.name + '? Dishes must be moved or archived first.')) void mutate('/categories/' + encodeURIComponent(category.id), 'DELETE');}}>Archive category</button></li>)}</ul>
          <form className="staff-form" onSubmit={event => {event.preventDefault(); const form = event.currentTarget; const data = new FormData(form); void mutate('/categories', 'POST', {name: data.get('category_name')}); form.reset();}}><label>New category name<input name="category_name" required maxLength={80}/></label><button className="button" disabled={busy}>Add category</button></form>
        </section>
        <section><h2>Dishes</h2><button className="button" disabled={busy || !catalog.categories.length} onClick={() => {setSelected(null); setCreating(true);}}>Create draft</button>
          <ul className="staff-dishes">{catalog.dishes.map(dish => <li key={dish.id}><h3>{dish.name}</h3><p>{dish.published ? 'Published' : 'Draft'} · {dish.available === false ? 'Sold out' : dish.available === true ? 'Available' : 'Availability unconfirmed'}</p><div className="staff-actions">
            <button className="text-button" disabled={busy || dish.published} onClick={() => {setSelected(dish); setCreating(false);}}>Edit draft</button>
            <button className="text-button" disabled={busy} onClick={() => {void mutate('/dishes/' + encodeURIComponent(dish.id) + (dish.published ? '/unpublish' : '/publish'), 'POST');}}>{dish.published ? 'Unpublish' : 'Publish'}</button>
            <button className="text-button" disabled={busy} onClick={() => {void mutate('/dishes/' + encodeURIComponent(dish.id) + '/availability', 'PATCH', {available: dish.available !== true});}}>{dish.available === true ? 'Mark sold out' : 'Mark available'}</button>
            <button className="text-button" disabled={busy} onClick={() => {if (confirm('Archive ' + dish.name + '? Guests will no longer see it.')) void mutate('/dishes/' + encodeURIComponent(dish.id), 'DELETE');}}>Archive dish</button>
          </div></li>)}</ul>
        </section>
        {(selected || creating) && <section aria-labelledby="draft-title"><h2 id="draft-title">{selected ? 'Edit dish draft' : 'Create dish draft'}</h2><p>Unpublish a live dish before editing. Required publication checks run when you choose Publish.</p>
          {selected && selected.portions.length > 1 ? <p>This dish has multiple portions. Multi-portion editing is not available in this editor yet; no data has been changed.</p> : <form className="staff-form" key={selected?.id || 'new'} onSubmit={saveDraft}>
            <label>Dish name<input name="name" required maxLength={160} defaultValue={selected?.name}/></label>
            <label>Category<select name="category" defaultValue={selected?.category_id}>{catalog.categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
            <label>Description<textarea name="description" maxLength={6000} defaultValue={selected?.description}/></label>
            <label>Photo URL<input name="image" maxLength={500} defaultValue={selected?.image_url}/></label>
            <label>Photo description<input name="alt" maxLength={500} defaultValue={selected?.photo_alt}/></label>
            <label>Ingredients — one per line<textarea name="ingredients" defaultValue={selected?.ingredients.join('\n')}/></label>
            <label>Availability<select name="available" defaultValue={selected?.available === false ? 'no' : 'yes'}><option value="yes">Available</option><option value="no">Sold out</option></select></label>
            <label>Preparation minimum (minutes)<input name="prep_min" type="number" min={0} max={1440} defaultValue={selected?.preparation_minutes?.[0]}/></label>
            <label>Preparation maximum (minutes)<input name="prep_max" type="number" min={0} max={1440} defaultValue={selected?.preparation_minutes?.[1]}/></label>
            <label>Preparation estimate scope<input name="prep_scope" maxLength={300} defaultValue={selected?.preparation_scope || ''}/></label>
            <label>Spice level (0–5)<input name="spice" type="number" min={0} max={5} defaultValue={selected?.spice_level ?? ''}/></label>
            <fieldset><legend>Allergen declarations</legend>{allergens.map(name => <label key={name}>{name.replaceAll('_', ' ')}<select name={'allergen_' + name} defaultValue={selected?.allergen_states?.[name] || 'unknown'}><option value="unknown">Unknown — confirm with staff</option><option value="contains">Contains</option><option value="may_contain">May contain</option></select></label>)}</fieldset>
            <label>Cross-contact notes<textarea name="cross_contact" maxLength={2000} defaultValue={selected?.cross_contact_note}/></label>
            <fieldset><legend>Restaurant-approved dietary labels</legend>{['vegetarian', 'vegan', 'halal', 'gluten_free', 'dairy_free'].map(diet => <label className="staff-checkbox" key={diet}><input type="checkbox" name="diet" value={diet} defaultChecked={selected?.dietary_labels?.includes(diet)}/>{diet.replaceAll('_', ' ')}</label>)}</fieldset>
            <fieldset><legend>Restaurant selections</legend><label className="staff-checkbox"><input type="checkbox" name="bestseller" defaultChecked={selected?.bestseller}/>Bestseller</label><label className="staff-checkbox"><input type="checkbox" name="chef_special" defaultChecked={selected?.chef_special}/>Chef's Special</label></fieldset>
            <label>Portion label<input name="portion" required maxLength={80} defaultValue={selected?.portions[0]?.label || 'Single'}/></label>
            <label>Portion quantity<input name="quantity" maxLength={240} defaultValue={selected?.portions[0]?.quantity}/></label>
            <label>Price in paisa (100 paisa = Rs. 1)<input name="price" type="number" min={0} max={1000000000} step={1} defaultValue={selected?.portions[0]?.price_minor ?? ''}/></label>
            <button className="button" disabled={busy}>Save draft</button><button type="button" className="text-button" onClick={() => {setSelected(null); setCreating(false);}}>Cancel editing</button>
          </form>}
        </section>}
      </>}
    </>}
  </main>;
}
