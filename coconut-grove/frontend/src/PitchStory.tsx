import {useEffect, useRef} from 'react';
import type {CSSProperties} from 'react';
import type {ModelViewerElement} from '@google/model-viewer';
import './pitch.css';

type Dish = {id: string; name: string; file: string};

// One full turn of the plate across the answer steps.
const orbit = (turn: number) => `${23 + turn * 360}deg 58deg 88%`;
// One scroll stop per step, mid-band in update(): menu, 4 questions, plate, 4 answers, last turn.
const STEPS = [.03, .12, .2, .28, .36, .44, .52, .6, .68, .76, .92];
const PACE = 700; // ms per step, however hard the wheel or swipe.
// Survey figures come from the team's pitch deck (structured questionnaire, 38 respondents).
const questions = [
  {q: 'How big is it?', stat: '65.8%', said: 'of diners worry about portion sizes', a: 'See the whole serving from every angle.'},
  {q: 'What does it actually look like?', stat: '42.1%', said: 'lack clarity on presentation or ingredients', a: 'The real dish from Coconut Grove’s kitchen, not a stock photo.'},
  {q: 'What comes with it?', a: 'Fries and dip, the way Coconut Grove served it.'},
  {q: 'Why is the menu a PDF?', stat: '34.2%', said: 'find PDF menus annoying on phones', a: 'It opens in your phone’s browser. No app, no download.'},
];
// From Coconut Grove's printed reference menu, supplied by the team.
const menu = [
  ['Pasta', 'Calabrian Chili Pomodoro', '2000'],
  ['Rice', 'Heritage Grain & Harvest Risotto-Style Rice', '1800'],
  ['Chicken', 'Crispy Chicken Goujons', '900'],
  ['Sides', 'Pommes frites', '300'],
  ['Burgers', 'The Reserve Chuck Smash', '650'],
];
const journey = [
  ['Scan', 'Scan the QR code beside a dish.'],
  ['Open', 'It opens straight in your phone’s browser.'],
  ['Explore', 'Turn the plate and look closer.'],
  ['Order', 'Choose knowing what will arrive.'],
];
const stages = [
  ['Pilot', 'Selected Karachi cafés and restaurants, a few signature dishes each. Owner and guest feedback.', 'In progress with Coconut Grove'],
  ['Awareness', 'Live owner demos, plus short comparisons on Instagram and LinkedIn.'],
  ['Customers', 'Introductory subscriptions and more restaurant partnerships.'],
  ['Expand', 'More restaurants and areas of Karachi, then wider.'],
];
const team = ['Eman Khalid', 'Roshanay Rasheed', 'Sarah Jawed', 'Khadija Sahel'];
// shortcut: the ask has no buttons until real pilot and partner destinations are confirmed; add hrefs here.
const contact: {label: string; href: string}[] = [];

const clamp = (v: number) => Math.min(1, Math.max(0, v));

function Arrow({up}: {up?: boolean}) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" style={up ? {transform: 'rotate(-90deg)'} : undefined}><path d="M4 12h16m-7-7 7 7-7 7"/></svg>;
}

export default function PitchStory({dishes, onPick}: {dishes: Dish[]; onPick: (id: string | null) => void}) {
  const burger = dishes.find(d => d.file === 'chicken-jalapeno-burger')!;
  const root = useRef<HTMLDivElement>(null);
  const focal = useRef<HTMLElement>(null);
  const viewer = useRef<ModelViewerElement>(null);

  useEffect(() => { import('@google/model-viewer').catch(() => {}); }, []); // On failure the poster stays.

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // Final composition, no pin.
    const story = root.current!, section = focal.current!;
    story.dataset.live = '';
    const items = [...section.querySelectorAll<HTMLElement>('.qa li')];
    const model = viewer.current!;
    let raf = 0;
    const update = () => {
      raf = 0;
      const box = section.getBoundingClientRect();
      const p = clamp(-box.top / Math.max(1, box.height - innerHeight));
      // 0–.08 name alone · .08–.40 one question per step · .40 plate · .48–.80 one answer per step.
      const asked = Math.floor((p - .08) / .08) + 1;
      const answered = Math.floor((p - .48) / .08) + 1;
      items.forEach((li, i) => { li.dataset.state = i < answered ? 'answered' : i < asked ? 'asked' : 'hidden'; });
      section.dataset.asked = String(asked > 0);
      section.dataset.plate = String(p >= .4);
      model.cameraOrbit = orbit(clamp((p - .4) / .6)); // model-viewer eases toward it, so the turn stays fluid.
    };
    const onScroll = () => { raf ||= requestAnimationFrame(update); };
    update();
    addEventListener('scroll', onScroll, {passive: true});
    addEventListener('resize', onScroll);

    // While the story fills the screen, every gesture moves exactly one step, so a hard flick can't skip it.
    let lastStep = 0;
    const step = (dir: number, e: Event) => {
      const box = section.getBoundingClientRect();
      if (!dir || box.top > innerHeight * .5 || box.bottom < innerHeight * .5) return;
      const span = box.height - innerHeight, start = scrollY + box.top, p = (scrollY - start) / span;
      let at = -1;
      STEPS.forEach((s, i) => { if (p >= s - .04) at = i; });
      const next = at + dir;
      if (next >= STEPS.length || next < 0) return; // Past either end: normal scrolling resumes.
      e.preventDefault();
      if (performance.now() - lastStep < PACE) return;
      lastStep = performance.now();
      scrollTo({top: start + STEPS[next] * span, behavior: 'smooth'});
    };
    const onWheel = (e: WheelEvent) => step(Math.sign(e.deltaY), e);
    const keys: Record<string, number> = {ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1};
    const onKey = (e: KeyboardEvent) => {
      if (!(e.target instanceof HTMLElement) || e.target.closest('input, textarea, select, button, a')) return;
      step((keys[e.key] ?? 0) * (e.shiftKey && e.key === ' ' ? -1 : 1), e);
    };
    let touchY = 0, swiped = false;
    const onTouchStart = (e: TouchEvent) => { touchY = e.touches[0].clientY; swiped = false; };
    const onTouchMove = (e: TouchEvent) => {
      const dy = touchY - e.touches[0].clientY;
      if (swiped) { e.preventDefault(); return; }
      if (Math.abs(dy) > 24) { step(Math.sign(dy), e); swiped = e.defaultPrevented; }
    };
    addEventListener('wheel', onWheel, {passive: false});
    addEventListener('keydown', onKey);
    addEventListener('touchstart', onTouchStart, {passive: true});
    addEventListener('touchmove', onTouchMove, {passive: false});
    const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-in'); reveal.unobserve(entry.target); }
    }), {rootMargin: '0px 0px -15% 0px'});
    story.querySelectorAll('[data-reveal]').forEach(el => reveal.observe(el));
    return () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
      removeEventListener('wheel', onWheel);
      removeEventListener('keydown', onKey);
      removeEventListener('touchstart', onTouchStart);
      removeEventListener('touchmove', onTouchMove);
      cancelAnimationFrame(raf);
      reveal.disconnect();
      delete story.dataset.live;
    };
  }, []);

  return <div className="story" id="about" tabIndex={-1} ref={root} aria-labelledby="story-title">
    <section className="focal" ref={focal} aria-label="Why diners need Dine 3D">
      <div className="focal-stage">
        <div className="plate-area">
          <figure className="menu-card">
            <p className="menu-card-name">Coconut Grove</p>
            <dl>{menu.map(([section, item, price]) => <div key={section}><dt>{section}</dt><dd>{item}</dd><dd className="price">{price}</dd></div>)}</dl>
            <figcaption>Coconut Grove’s printed menu. Names and prices, nothing else.</figcaption>
          </figure>
          <div className="turn">
            {/* Same model file as the menu viewer, so it is usually already cached. Scroll turns the camera. */}
            <model-viewer ref={viewer} src="/models/chicken-jalapeno-burger.glb" poster="/models/chicken-jalapeno-burger.webp"
              loading="lazy" alt="Coconut Grove’s Reserve Chuck Smash with fries and dip, turning on its plate"
              camera-orbit={orbit(0)} touch-action="pan-y" shadow-intensity="0.65" interaction-prompt="none"/>
            <p className="plate-caption">Coconut Grove’s Reserve Chuck Smash</p>
          </div>
        </div>
        <div className="qa-area">
          <ol className="qa">
            {questions.map(item => <li key={item.q}>
              <span className="tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>
              <p className="q">{item.q}</p>
              <div className="qa-detail">
                <p className="stat">{item.stat ? <><strong>{item.stat}</strong> {item.said}</> : 'Is there a side? A sauce?'}</p>
                <p className="answer">{item.a}</p>
              </div>
            </li>)}
          </ol>
          <p className="footnote">Figures from our survey of 38 diners in Karachi.</p>
        </div>
      </div>
    </section>

    <section className="payoff" data-reveal>
      <h2 id="story-title">See your food before you order it.</h2>
      <p>Scan. Explore. Visualize. Order with confidence.</p>
      <button className="story-link" onClick={() => onPick(burger.id)}>Turn the burger yourself <Arrow up/></button>
    </section>

    <section className="journey scene-blue" aria-labelledby="journey-title">
      <h2 id="journey-title" data-reveal>From curiosity to confirmation.</h2>
      <ol data-reveal>
        {journey.map(([title, text], i) => <li key={title} style={{'--i': i} as CSSProperties}>
          <span className="step-dot" aria-hidden="true">{i + 1}</span><h3>{title}</h3><p>{text}</p>
        </li>)}
      </ol>
      <p className="journey-note" data-reveal>No app to install. No sign-in.</p>
    </section>

    <section className="compare" aria-labelledby="compare-title">
      <h2 id="compare-title" data-reveal>Menus are digital today. The dish is still static.</h2>
      <div className="compare-grid" data-reveal>
        <div className="compare-today"><h3>Today</h3><p>Paper menus, QR codes that open a PDF, and one static photo per dish, if that.</p></div>
        <div className="compare-us"><h3>With Dine 3D</h3><p>Every featured dish is a real plate you can turn, opened from its own QR code in the browser.</p></div>
      </div>
      <p className="compare-close" data-reveal>We’re not just digitizing menus. We’re changing how guests experience them.</p>
    </section>

    <section className="partner" aria-labelledby="partner-title">
      <div className="partner-copy" data-reveal>
        <img src="/assets/palm.svg" width="46" height="56" alt=""/>
        <h2 id="partner-title">Our first restaurant partner: Coconut Grove</h2>
        <p>Diners told us they want this: about 92% of the people we surveyed were open to the idea. The next proof had to come from a restaurant.</p>
        <p>Coconut Grove, in PECHS, Karachi, is that restaurant. Five dishes from their kitchen are live on this site. PECHS lies between Tipu Sultan Road and Shahrah-e-Faisal, the area our respondents were most interested in.</p>
        <p className="partner-note">Survey responses, not paid customers or completed sales.</p>
      </div>
      <ul className="partner-dishes" data-reveal>
        {dishes.map((dish, i) => <li key={dish.id} style={{'--i': i} as CSSProperties}>
          <button aria-label={`Open ${dish.name} in 3D`} onClick={() => onPick(dish.id)}>
            <span className="partner-photo"><img loading="lazy" width="200" height="200" src={`/models/${dish.file}.webp`} alt=""/></span>
            <span>{dish.name}</span>
          </button>
        </li>)}
      </ul>
    </section>

    <section className="restaurants" aria-labelledby="restaurants-title">
      <h2 id="restaurants-title" data-reveal>Built for restaurants.</h2>
      <div className="restaurants-grid" data-reveal>
        <div><h3>Who it’s for</h3>
          <ul><li>Casual cafés</li><li>Fast-food and fast-casual chains</li><li>Premium dining</li><li>Hotels and food businesses</li></ul>
        </div>
        <div><h3>How it works</h3>
          <dl>
            <dt>One-time setup</dt><dd>We create the 3D previews of your chosen dishes.</dd>
            <dt>Monthly plan</dt><dd>Your 3D menu stays live, with a QR code for each dish.</dd>
            <dt>Premium plans</dt><dd>More dishes, branches, QR codes and views, plus analytics and support.</dd>
          </dl>
        </div>
      </div>
    </section>

    <section className="roadmap scene-blue" aria-labelledby="roadmap-title">
      <h2 id="roadmap-title" data-reveal>Enter through pilots, then grow with proof.</h2>
      <ol data-reveal>
        {stages.map(([title, text, now], i) => <li key={title} className={now ? 'is-now' : undefined} style={{'--i': i} as CSSProperties}>
          <span className="step-dot" aria-hidden="true">{i + 1}</span>
          <h3>{title}</h3><p>{text}</p>{now && <p className="now">{now}</p>}
        </li>)}
      </ol>
    </section>

    <section className="team" aria-labelledby="team-title">
      <h2 id="team-title" data-reveal>Built across business and technology.</h2>
      <ul data-reveal>{team.map((name, i) => <li key={name} style={{'--i': i} as CSSProperties}>{name}</li>)}</ul>
    </section>

    <section className="ask scene-blue" aria-labelledby="ask-title">
      <h2 id="ask-title" data-reveal>Help us transform the restaurant experience.</h2>
      <p data-reveal>We’re looking for restaurant partners and funding to bring Dine 3D to more tables, starting in Karachi.</p>
      {contact.length > 0 && <div className="ask-actions" data-reveal>
        {contact.map(c => <a key={c.href} className="ask-button" href={c.href}>{c.label}</a>)}
      </div>}
      <button className="story-link" onClick={() => onPick(null)}>Back to the menu <Arrow up/></button>
    </section>
  </div>;
}
