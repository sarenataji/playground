import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import './practice.css';
import './soften.css';

const FLOOR = .3;
const places = [
  { name: 'Jaw', points: [[120, 82]], cue: 'Let the teeth part a little. Let the tongue rest.' },
  { name: 'Shoulders', points: [[80, 118], [160, 118]], cue: 'Let them drop, even a few millimetres.' },
  { name: 'Chest', points: [[120, 162]], cue: 'Let the breath move without managing it.' },
  { name: 'Belly', points: [[120, 248]], cue: 'Let the belly be soft, as if no one were looking.' },
  { name: 'Hands', points: [[46, 282], [194, 282]], cue: 'Uncurl the fingers. Let them be heavy.' },
];
const prompts = ['Someone you love', 'An email you’ve been avoiding', 'A plan for tomorrow', 'A time you were criticized'];
const reports = [
  { id: 'tight', label: 'Tightening', note: 'Contraction: a bracing, a pulling in. Often the body protecting something. It is not bad, and it is not a sign to stay away.' },
  { id: 'open', label: 'Opening', note: 'Opening: a softening or spreading. Pleasant, perhaps. It is not proof that something is right or the way to go.' },
  { id: 'both', label: 'Both', note: 'Tight and open at once is common. Bodies are rarely just one thing.' },
  { id: 'unsure', label: 'Not sure', note: 'Not noticing much is also an observation. Nothing has to happen.' },
];

export function Soften() {
  const [tension, setTension] = useState(() => places.map(() => 1));
  const [selected, setSelected] = useState(0);
  const [holding, setHolding] = useState(false);
  const [prompt, setPrompt] = useState<number | null>(null);
  const [report, setReport] = useState<number | null>(null);
  const [deeper, setDeeper] = useState(false);
  const [paused, setPaused] = useState(false);
  const hold = useRef<{ frame: number; started: number } | null>(null);
  const suppressClick = useRef(false);
  const explore = useRef<HTMLElement>(null);

  useEffect(() => () => { if (hold.current) cancelAnimationFrame(hold.current.frame); }, []);

  function stopHold() {
    if (hold.current) {
      cancelAnimationFrame(hold.current.frame);
      // A long press already softened; skip the click that follows it.
      suppressClick.current = performance.now() - hold.current.started > 250;
      hold.current = null;
    }
    setHolding(false);
  }

  function startHold(index: number) {
    stopHold();
    setSelected(index);
    setHolding(true);
    const started = performance.now();
    let previous = started;
    const tick = (now: number) => {
      const delta = Math.min(now - previous, 100);
      previous = now;
      if (!document.hidden) setTension(current => current.map((t, i) => i === index ? Math.max(FLOOR, t - delta / 5500) : t));
      if (hold.current) hold.current.frame = requestAnimationFrame(tick);
    };
    hold.current = { started, frame: requestAnimationFrame(tick) };
  }

  function holdHandlers(index: () => number) {
    return {
      onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        startHold(index());
      },
      onPointerUp: stopHold,
      onPointerCancel: stopHold,
      onLostPointerCapture: stopHold,
      onContextMenu: (event: MouseEvent) => event.preventDefault(),
    };
  }

  function softenStep(event: MouseEvent) {
    // Keyboard activation (detail 0) always takes a small step.
    if (suppressClick.current && event.detail !== 0) { suppressClick.current = false; return; }
    suppressClick.current = false;
    setTension(current => current.map((t, i) => i === selected ? Math.max(FLOOR, t - .14) : t));
  }

  function tryIt() {
    explore.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
    explore.current?.focus({ preventScroll: true });
  }

  const t = tension[selected];
  const place = places[selected];
  const message = holding ? place.cue : t >= .97 ? 'Some holding, perhaps. Notice it first, before changing anything.' : t <= FLOOR + .01 ? 'It loosened a little. Some holding may stay, and that is fine.' : 'A little softer. Is there anything that wants to stay held?';

  return <main className={`practice-page sf-page${paused ? ' motion-paused' : ''}`}>
    <header className="layers-intro sf-intro">
      <a className="practice-link" href="/practice">← All practices</a>
      <p className="practice-eyebrow">Practice 05 / Soften</p>
      <h1>The body was here<br /><em>all along.</em></h1>
      <p>Shoulders lift. A jaw sets. Hands curl without asking.<br />Find where you are holding, and let it loosen a little. Not all the way.</p>
      <div className="practice-actions"><button className="practice-button" onClick={tryIt}>Find a place ↓</button><a className="practice-link" href="#sf-opening">Contraction and opening ↗</a></div>
      <span className="layers-intro-note">Three short parts · Nothing to get right</span>
    </header>

    <section ref={explore} tabIndex={-1} className="sf-explore" aria-labelledby="sf-explore-title">
      <div className="sf-head">
        <div className="sf-head-top"><p className="practice-eyebrow">01 / Back to the body</p><button className="practice-link" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? 'Resume motion' : 'Pause motion'}</button></div>
        <h2 id="sf-explore-title">Where is it<br /><em>holding on?</em></h2>
        <p>Choose a place and check your own body there. Then hold the button, or tap it a few times, and let that place soften a little.</p>
      </div>
      <div className="sf-figure">
        <svg viewBox="0 0 240 360" aria-hidden="true">
          <defs><linearGradient id="sf-fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".72" stopColor="#6c5a4e" /><stop offset="1" stopColor="#6c5a4e" stopOpacity="0" /></linearGradient></defs>
          <g className="sf-outline" stroke="url(#sf-fade)">
            <ellipse cx="120" cy="50" rx="29" ry="37" />
            <path d="M109 86 L108 103 M131 86 L132 103" />
            <path d="M108 103 C97 109 72 109 63 119 C53 131 49 150 47 178 L40 264 M132 103 C143 109 168 109 177 119 C187 131 191 150 193 178 L200 264" />
            <path d="M70 146 C63 180 59 222 54 264 M170 146 C177 180 181 222 186 264" />
            <path d="M72 150 C76 200 73 240 76 280 C78 310 84 336 88 358 M168 150 C164 200 167 240 164 280 C162 310 156 336 152 358" />
            <ellipse cx="46" cy="282" rx="10" ry="17" /><ellipse cx="194" cy="282" rx="10" ry="17" />
          </g>
          {places.map((item, index) => item.points.map(([x, y]) => <g key={`${item.name}-${x}`} className={`sf-place${tension[index] > .62 ? ' is-gripping' : ''}${selected === index ? ' is-selected' : ''}`} style={{ '--t': tension[index], '--sf-color': `color-mix(in srgb, #b4634a ${Math.round(tension[index] * 100)}%, #7c9a84)` } as CSSProperties} transform={`translate(${x} ${y})`}>
            <circle className="sf-glow" r="20" />
            <g className="sf-rings">{[0, 1, 2].map(ring => <circle key={ring} className="sf-ring" r={5 + ring * 5} style={{ transform: `scale(${1 + (1 - tension[index]) * (1.1 + ring * .25)})` }} />)}</g>
          </g>))}
        </svg>
        {places.map((item, index) => item.points.map(([x, y], pointIndex) => <button key={`${item.name}-${pointIndex}`} tabIndex={-1} aria-hidden="true" className={`sf-hotspot${selected === index ? ' is-selected' : ''}`} style={{ left: `${x / 240 * 100}%`, top: `${y / 360 * 100}%` }} {...holdHandlers(() => index)} onClick={() => { suppressClick.current = false; setSelected(index); }}><span>{pointIndex === 0 ? item.name : ''}</span></button>))}
      </div>
      <div className="sf-controls">
        <div className="sf-places" role="group" aria-label="Places in the body">{places.map((item, index) => <button key={item.name} aria-pressed={selected === index} onClick={() => setSelected(index)} style={{ '--t': tension[index] } as CSSProperties}><i />{item.name}</button>)}</div>
        <button className={`practice-button sf-hold${holding ? ' is-holding' : ''}`} {...holdHandlers(() => selected)} onClick={softenStep}>Hold to soften the {place.name.toLowerCase()} <span>↗</span></button>
        <p className="sf-cue" aria-live="polite">{message}</p>
        <div className="sf-meter" aria-hidden="true"><span style={{ width: `${(1 - t) / (1 - FLOOR) * 100}%` }} /></div>
        <p className="practice-muted">The figure only loosens partway, on purpose. If a place does not soften, that is information, not failure. Sometimes the body holds on for a reason.</p>
        <button className="practice-link" onClick={() => setTension(places.map(() => 1))}>Let the figure start again ↻</button>
      </div>
    </section>

    <section id="sf-opening" className={`sf-opening${report === null ? '' : ` report-${reports[report].id}`}`} aria-labelledby="sf-opening-title">
      <div>
        <p className="practice-eyebrow">02 / Contraction and opening</p>
        <h2 id="sf-opening-title">Something comes to mind.<br /><em>The body answers.</em></h2>
        <p>Bring one of these to mind for a breath or two. Then notice: does anything pull in, or spread out?</p>
        <div className="detail-choices sf-prompts" role="group" aria-label="Something to bring to mind">{prompts.map((item, index) => <button key={item} aria-pressed={prompt === index} onClick={() => { setPrompt(index); setReport(null); }}>{item}<span>↗</span></button>)}</div>
        <p className="sf-ask">What did you notice?</p>
        <div className="sf-reports" role="group" aria-label="What you noticed">{reports.map((item, index) => <button key={item.id} aria-pressed={report === index} onClick={() => setReport(index)}>{item.label}</button>)}</div>
      </div>
      <div className="sf-field-scene">
        <div className="sf-field" aria-hidden="true"><i /><i /><i /></div>
        <strong>{prompt === null ? 'Choose something to bring to mind' : prompts[prompt]}</strong>
        <div className="detail-answer sf-answer" aria-live="polite">{report === null ? <p>There is no right reaction. Any answer is an observation.</p> : <><span className="practice-eyebrow">{reports[report].label}</span><p>{reports[report].note}</p></>}</div>
      </div>
    </section>

    <section className="gap-integration sf-integration">
      <p className="practice-eyebrow">03 / Information, not a verdict</p>
      <h2>Tight is not wrong.<br /><em>Open is not an answer.</em></h2>
      <p>A caring, difficult choice can feel tight. An easy, unhelpful one can feel open. The body is worth listening to, alongside what you know and what you value. It does not have to make the decision for you.</p>
      <div className="layers-aside"><span className="practice-eyebrow">Take it into your day</span><p>A few times a day, find one place that is gripping. Let it go about five percent. Then return to what you were doing, with that place included.</p></div>
      <button className="practice-link" aria-expanded={deeper} aria-controls="sf-deeper" onClick={() => setDeeper(!deeper)}>{deeper ? '−' : '+'} Go deeper</button>
      {deeper && <div className="layer-description" id="sf-deeper"><p>When you let a place soften, is there also a slight effort to soften “correctly”? That effort can be felt in the body too. Can it loosen a little, as well?</p></div>}
    </section>

    <footer className="practice-footer"><p>Not all the way.<br /><em>Just a little, and then onward.</em></p><div className="practice-actions"><button className="practice-button" onClick={tryIt}>Soften another place ↗</button><a className="practice-link" href="/practice/direction">Next practice: Direction ↗</a></div></footer>
  </main>;
}
