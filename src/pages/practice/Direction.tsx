import { useEffect, useRef, useState, type CSSProperties } from 'react';
import './practice.css';
import './direction.css';

type Walk = 'still' | 'walking' | 'arrived';

const values = [
  { name: 'Connection', note: 'Being close to the people who matter to you.', color: '#d79a6a', steps: ['send a two-line message to a friend', 'ask someone how their day really was', 'put my phone away at dinner'] },
  { name: 'Honesty', note: 'Letting what is true for you be known.', color: '#c9a45c', steps: ['send the email I’ve been putting off', 'say “I’m not sure yet” out loud', 'tell one person how I actually feel'] },
  { name: 'Rest', note: 'Giving your body and mind room to recover.', color: '#9fb08a', steps: ['lie down for ten minutes', 'say no to one extra thing', 'go to bed twenty minutes earlier'] },
  { name: 'Growth', note: 'Learning, trying, stretching a little.', color: '#88a9a0', steps: ['work on the hard task for ten minutes', 'ask the question I’m shy to ask', 'write the first messy sentence'] },
  { name: 'Care', note: 'Looking after yourself or someone else.', color: '#cf8f8a', steps: ['drink a glass of water', 'step outside for five minutes', 'book the appointment'] },
];
const feelings = [
  { name: 'nervous', weather: 'a flutter of wind', color: '#9fb4c9' },
  { name: 'tired', weather: 'low fog', color: '#b8b3a8' },
  { name: 'sad', weather: 'soft rain', color: '#8f9fb6' },
  { name: 'irritated', weather: 'heat', color: '#d39b7b' },
  { name: 'unsure', weather: 'drifting cloud', color: '#bdb5cc' },
  { name: 'restless', weather: 'gusts', color: '#a7c0ad' },
];
// The path from “you, now” toward the value, in a 400 × 400 viewBox.
const routePath = 'M40 360 C 120 330, 110 230, 200 210 S 300 120, 350 52';

export function Direction() {
  const [value, setValue] = useState<number | null>(null);
  const [feeling, setFeeling] = useState<number | null>(null);
  const [step, setStep] = useState<string | null>(null);
  const [custom, setCustom] = useState('');
  const [but, setBut] = useState(false);
  const [walk, setWalk] = useState<Walk>('still');
  const [walker, setWalker] = useState<{ x: number; y: number } | null>(null);
  const [deeper, setDeeper] = useState(false);
  const [paused, setPaused] = useState(false);
  const route = useRef<SVGPathElement>(null);
  const walked = useRef(0);
  const composeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (walk !== 'walking' || paused) return;
    const path = route.current;
    if (!path) return;
    const length = path.getTotalLength();
    let frame = 0;
    let previous = performance.now();
    const tick = (now: number) => {
      if (!document.hidden) walked.current = Math.min(1, walked.current + Math.min(now - previous, 100) / 4200);
      previous = now;
      const point = path.getPointAtLength(walked.current * length);
      setWalker({ x: point.x, y: point.y });
      if (walked.current >= 1) setWalk('arrived');
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [walk, paused]);

  function resetWalk() {
    walked.current = 0;
    setWalker(null);
    setWalk('still');
  }

  function chooseValue(index: number) {
    setValue(index);
    setStep(null);
    resetWalk();
  }

  function takeStep() {
    setBut(false);
    walked.current = 0;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      walked.current = 1;
      setWalker({ x: 350, y: 52 });
      setWalk('arrived');
      return;
    }
    setWalk('walking');
  }

  function jump() {
    composeRef.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
    composeRef.current?.focus({ preventScroll: true });
  }

  const chosen = value === null ? null : values[value];
  const mood = feeling === null ? null : feelings[feeling];
  const ready = !!(chosen && mood && step);
  const lit = but ? .46 : .12 + (chosen ? .28 : 0) + (mood ? .2 : 0) + (step ? .4 : 0);
  const sceneStyle = {
    '--lit': lit,
    '--value-color': chosen?.color ?? '#c9b48f',
    '--weather': mood?.color ?? '#d6cfc1',
  } as CSSProperties;

  return <main className={`practice-page direction-page${paused ? ' motion-paused' : ''}`}>
    <header className="layers-intro direction-intro">
      <a className="practice-link" href="/practice">← All practices</a>
      <p className="practice-eyebrow">Practice 06 / Direction</p>
      <h1>A feeling is here.<br /><em>And you can still move.</em></h1>
      <p>You don’t have to wait for the weather to clear.<br />Choose what matters, notice what you feel, and find one small step.</p>
      <div className="practice-actions"><a className="practice-button" href="#direction-and">Guide me ↓</a><button className="practice-link" onClick={jump}>Compose a step ↗</button></div>
      <span className="layers-intro-note">One small word · Nothing here is sent</span>
    </header>

    <section id="direction-and" className="direction-and">
      <div>
        <p className="practice-eyebrow">01 / Two small words</p>
        <h2>“But” waits.<br /><em>“And” walks.</em></h2>
        <p>“I want to send the email, <strong>but</strong> I’m nervous” can make the feeling sound like a locked door.</p>
        <p>“I’m nervous, <strong>and</strong> I can send the email” lets both be true. The feeling is real. So is the step.</p>
      </div>
      <div className="direction-sentences" aria-hidden="true">
        <div className="is-but"><span>I want to send the email,</span><b>but</b><span>I’m nervous.</span><i /></div>
        <div className="is-and"><span>I’m nervous,</span><b>and</b><span>I can send the email.</span><i /></div>
      </div>
    </section>

    <section ref={composeRef} tabIndex={-1} className="direction-compose" aria-labelledby="direction-compose-title">
      <div className={`direction-stage walk-${walk}${but ? ' is-but' : ''}${chosen ? ' has-value' : ''}`} style={sceneStyle} aria-hidden="true">
        <div className="direction-stage-caption">{walk === 'arrived' ? 'THE WEATHER CAME ALONG' : but ? 'THE FEELING AS A WALL' : 'WEATHER IN THE BACKGROUND. A DIRECTION AHEAD.'}</div>
        <div className="direction-canvas">
          <div className="direction-weather"><i /><i /><i /></div>
          <svg viewBox="0 0 400 400">
            <path className="direction-route-base" d={routePath} />
            <path ref={route} className="direction-route-lit" pathLength={1} d={routePath} />
            <line className="direction-wall" x1="193" y1="186" x2="207" y2="234" />
            <circle className="direction-value-glow" cx="350" cy="52" r="34" />
            <circle className="direction-value" cx="350" cy="52" r="8" />
            <circle className="direction-you" cx="40" cy="360" r="6" />
            {walker && <g className="direction-walker" transform={`translate(${walker.x} ${walker.y})`}><ellipse className="direction-walker-cloud" cx="-16" cy="16" rx="16" ry="9" /><circle r="6" /></g>}
          </svg>
          <span className="direction-label label-you">you, now</span>
          <span className="direction-label label-value">{chosen ? chosen.name : 'what matters'}</span>
          <span className="direction-label label-weather">{mood ? `${mood.name} · ${mood.weather}` : 'today’s weather'}</span>
          {step && <span className="direction-label label-step">{step}</span>}
        </div>
      </div>

      <div className="direction-steps">
        <div className="direction-top"><p className="practice-eyebrow">02 / Compose a step</p><button className="practice-link" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? 'Resume motion' : 'Pause motion'}</button></div>
        <h2 id="direction-compose-title">Weather, direction,<br /><em>one small step.</em></h2>

        <div className="direction-block">
          <h3><span>1</span>What matters to you right now?</h3>
          <div className="direction-chips" role="group" aria-label="Choose a value">{values.map((item, index) => <button key={item.name} aria-pressed={value === index} onClick={() => chooseValue(index)} style={{ '--chip-color': item.color } as CSSProperties}><i />{item.name}</button>)}</div>
          <p className="practice-muted" aria-live="polite">{chosen ? `${chosen.name}: ${chosen.note} The light ahead brightens.` : 'Choose the one that feels closest today. It is a direction, not a destination.'}</p>
        </div>

        <div className="direction-block">
          <h3><span>2</span>What feeling is here?</h3>
          <div className="direction-chips" role="group" aria-label="Choose a feeling">{feelings.map((item, index) => <button key={item.name} aria-pressed={feeling === index} onClick={() => setFeeling(index)} style={{ '--chip-color': item.color } as CSSProperties}><i />{item.name}</button>)}</div>
          <p className="practice-muted" aria-live="polite">{mood ? `Like ${mood.weather}. It colors the background. It does not have to leave.` : 'There is no wrong feeling to choose. Mixed is fine; pick one to start.'}</p>
        </div>

        <div className="direction-block">
          <h3><span>3</span>One step, small enough for today</h3>
          {chosen ? <div className="direction-step-options" role="group" aria-label={`Small steps toward ${chosen.name.toLowerCase()}`}>{chosen.steps.map(item => <button key={item} aria-pressed={step === item} onClick={() => { setStep(item); resetWalk(); }}>{item}<span>↗</span></button>)}</div> : <p className="practice-muted">Choose what matters first, and a few small steps will appear.</p>}
          <form className="direction-custom" onSubmit={event => { event.preventDefault(); if (custom.trim()) { setStep(custom.trim()); resetWalk(); } }}>
            <label htmlFor="direction-custom-step">Or write your own</label>
            <div><input id="direction-custom-step" value={custom} maxLength={60} placeholder="text Maya back" onChange={event => setCustom(event.target.value)} /><button className="practice-link" type="submit">Use this ↗</button></div>
          </form>
        </div>

        <div className={`direction-sentence${but ? ' is-but' : ''}`}>
          <p className="practice-eyebrow">Your sentence</p>
          <p className="direction-sentence-text" aria-live="polite">{but
            ? <>I want to <em>{step ?? '…'}</em>, <b>but</b> I feel <em>{mood?.name ?? '…'}</em>.</>
            : <>I feel <em>{mood?.name ?? '…'}</em> <b>and</b> I can <em>{step ?? '…'}</em>.</>}</p>
          <div className="direction-sentence-actions">
            <button className="practice-link" aria-pressed={but} onClick={() => { setBut(!but); resetWalk(); }}>{but ? 'Return to “and”' : 'Try it with “but”'}</button>
            {ready && !but && walk === 'still' && <button className="practice-button" onClick={takeStep}>Take the step, in imagination <span>↗</span></button>}
            {walk !== 'still' && <button className="practice-link" onClick={resetWalk}>Walk it again ↻</button>}
          </div>
          <p className="practice-muted" role="status">{but
            ? 'Notice how “but” can make the feeling a gate that must open first. The path stops at the weather.'
            : walk === 'walking' ? paused ? 'Motion is paused. Take your time.' : 'Walking toward what matters. The weather walks along.'
            : walk === 'arrived' ? `You reached the step${mood ? `, and ${mood.name} came too` : ''}. That is allowed. Nothing needed to be cleared first.`
            : ready ? 'Both parts are true at once. When you are ready, imagine taking the step.'
            : 'Fill in all three to complete the sentence. There is no best answer.'}</p>
        </div>
      </div>
    </section>

    <section className="gap-integration direction-life">
      <p className="practice-eyebrow">03 / The feeling may come along</p>
      <h2>Not after the storm.<br /><em>With the weather.</em></h2>
      <p>Values are like a direction on a compass. You never “arrive” at connection or care once and for all—you take the next small step toward them, today, with whatever feeling is here.</p>
      <p>When you notice yourself waiting to feel ready, try: <strong>“I feel ___ and I can ___.”</strong> Then do the smallest honest version of the step. If you don’t, that is information, not failure.</p>
      <div className="layers-aside">The feeling does not need to be fixed first.<br /><strong>It can come with you.</strong></div>
      <button className="practice-link" aria-expanded={deeper} aria-controls="direction-deeper" onClick={() => setDeeper(!deeper)}>{deeper ? '−' : '+'} Go deeper</button>
      {deeper && <div className="layer-description" id="direction-deeper"><p>Is there a “me” who has to feel ready, brave, or calm before living? Notice the thought “I’m not ready yet.” It can be weather, too—present, real, and not in charge of every step.</p></div>}
    </section>

    <footer className="practice-footer"><p>The weather can stay.<br /><em>You can still walk toward what matters.</em></p><div className="practice-actions"><a className="practice-button" href="/practice/be">Next practice: Just Be ↗</a><a className="practice-link" href="/practice">Back to practices ↗</a></div></footer>
  </main>;
}
