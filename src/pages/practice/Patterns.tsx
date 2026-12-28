import { useEffect, useRef, useState, type CSSProperties } from 'react';
import './practice.css';
import './patterns.css';

type Run = 'idle' | 'running' | 'stopped' | 'finished';

const loops = [
  {
    id: 'worry', label: 'A worry', trigger: 'A message: “Can we talk tomorrow?”', side: 'Maybe it’s just a question.',
    nodes: ['What if I messed up?', 'They’ll think less of me', 'I should have done more', 'I need to fix this'],
    name: 'the worry loop', helps: 'It may be trying to prepare you, so nothing catches you off guard. That is a caring intention, even when it runs too long.',
    unfinished: ['If', 'I', 'don’t', 'get', 'this', 'right,', 'they’ll', 'decide', 'that', 'I’m', 'not', 'good', 'enough.'],
    color: '#9c7fa8',
  },
  {
    id: 'planning', label: 'A to-do list', trigger: 'Lying in bed, almost asleep', side: 'The pillow is cool.',
    nodes: ['Did I reply to that?', 'Tomorrow I need to…', 'Don’t forget the…', 'What if I forget?'],
    name: 'the planning loop', helps: 'It may be trying to keep you from dropping something important. It wants things to go well for you.',
    unfinished: ['And', 'after', 'that', 'I', 'still', 'have', 'to', 'call', 'about', 'the', 'thing', 'before', 'Friday.'],
    color: '#7d93ad',
  },
  {
    id: 'replay', label: 'A replay', trigger: 'A conversation ended an hour ago', side: 'They laughed, too.',
    nodes: ['Why did I say that?', 'They looked at me oddly', 'I should have said…', 'Next time I’ll…'],
    name: 'the replay loop', helps: 'It may be trying to protect your connections, so you won’t be hurt or embarrassed again.',
    unfinished: ['If', 'only', 'I', 'had', 'just', 'said', 'it', 'differently,', 'then', 'they', 'would', 'have', 'understood.'],
    color: '#b0857a',
  },
];
const names = ['the worry loop', 'the planning loop', 'the replay loop', 'the fixing loop', 'the not-enough loop'];

// Geometry in a 400 × 370 viewBox; HTML labels are positioned in matching percentages.
const nodePoints = [[215, 95], [315, 195], [215, 295], [115, 195]];
const loopPath = 'M215 95 A100 100 0 0 1 315 195 A100 100 0 0 1 215 295 A100 100 0 0 1 115 195 A100 100 0 0 1 215 95';
const pct = (x: number, y: number) => ({ left: `${(x / 400) * 100}%`, top: `${(y / 370) * 100}%` });

export function Patterns() {
  const [loop, setLoop] = useState(0);
  const [drawKey, setDrawKey] = useState(0);
  const [named, setNamed] = useState<string | null>(null);
  const [custom, setCustom] = useState('');
  const [kindness, setKindness] = useState(false);
  const [run, setRun] = useState<Run>('idle');
  const [shown, setShown] = useState(0);
  const [deeper, setDeeper] = useState(false);
  const [paused, setPaused] = useState(false);
  const watchRef = useRef<HTMLElement>(null);
  const tryRef = useRef<HTMLElement>(null);
  const current = loops[loop];
  const words = current.unfinished;

  useEffect(() => {
    if (run !== 'running' || paused) return;
    const timer = window.setInterval(() => {
      setShown(count => Math.min(count + 1, words.length));
    }, 650);
    return () => window.clearInterval(timer);
  }, [run, paused, words.length]);

  useEffect(() => {
    if (run === 'running' && shown >= words.length) setRun('finished');
  }, [run, shown, words.length]);

  function chooseLoop(index: number) {
    setLoop(index);
    setDrawKey(key => key + 1);
    setNamed(null);
    setCustom('');
    setKindness(false);
    setRun('idle');
    setShown(0);
  }

  function jump(target: HTMLElement | null) {
    target?.scrollIntoView({ behavior: 'instant', block: 'start' });
    target?.focus({ preventScroll: true });
  }

  function startThought() {
    setShown(1);
    setRun('running');
  }

  const progress = shown / words.length;
  const nameCandidates = names.includes(current.name) ? names : [current.name, ...names];

  return <main className={`practice-page patterns-page${paused ? ' motion-paused' : ''}`}>
    <header className="layers-intro patterns-intro">
      <a className="practice-link" href="/practice">← All practices</a>
      <p className="practice-eyebrow">Practice 04 / Mind Patterns</p>
      <h1>One thought.<br /><em>A familiar path.</em></h1>
      <p>Some thoughts branch into the same route again and again.<br />Watch one draw itself, give it a name, and leave a line unfinished.</p>
      <div className="practice-actions"><button className="practice-button" onClick={() => jump(watchRef.current)}>Guide me ↓</button><button className="practice-link" onClick={() => jump(tryRef.current)}>Try an unfinished thought ↗</button></div>
      <span className="layers-intro-note">Three small experiments · Nothing to get right</span>
    </header>

    <section ref={watchRef} tabIndex={-1} className="patterns-watch" aria-labelledby="patterns-watch-title">
      <div className="patterns-copy">
        <div className="patterns-top"><p className="practice-eyebrow">01 / Watch it loop</p><button className="practice-link" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? 'Resume motion' : 'Pause motion'}</button></div>
        <h2 id="patterns-watch-title">It starts small.<br /><em>Then it finds a groove.</em></h2>
        <p>Something happens. A thought appears. It leads to another, and another, until it arrives back where it began.</p>
        <p>Choose a starting point and watch the route draw itself.</p>
        <div className="patterns-choices" role="group" aria-label="Choose a starting point">{loops.map((item, index) => <button key={item.id} aria-pressed={loop === index} onClick={() => chooseLoop(index)} style={{ '--loop-color': item.color } as CSSProperties}><i />{item.label}<span>0{index + 1}</span></button>)}</div>
        <button className="practice-link" onClick={() => setDrawKey(key => key + 1)}>Watch it again ↻</button>
        <div className="layers-aside">The faint branch is another direction that was there, too.<br /><strong>A loop is a well-worn path, not the only path.</strong></div>
      </div>
      <figure className={`patterns-map${named ? ' is-named' : ''}`} key={`${current.id}-${drawKey}`} style={{ '--loop-color': current.color } as CSSProperties} aria-label={`A thought loop: ${current.trigger}, then ${current.nodes.join(', then ')}, then back to the start.`}>
        <svg viewBox="0 0 400 370" aria-hidden="true">
          <path className="patterns-entry" pathLength={1} d="M28 70 C 90 40, 150 110, 215 95" />
          <path className="patterns-side" pathLength={1} d="M215 95 C 250 70, 290 60, 330 40" />
          <path className="patterns-loop" pathLength={1} d={loopPath} />
          <path className="patterns-pulse" pathLength={1} d={loopPath} />
          {nodePoints.map(([x, y], index) => <circle key={index} className="patterns-dot" cx={x} cy={y} r={4} style={{ '--i': index } as CSSProperties} />)}
        </svg>
        <span className="patterns-trigger">{current.trigger}</span>
        <span className="patterns-side-label" style={pct(330, 40)}>{current.side}</span>
        {current.nodes.map((node, index) => <span key={node} className={`patterns-node node-${index}`} style={{ ...pct(nodePoints[index][0], nodePoints[index][1]), '--i': index } as CSSProperties}>{node}</span>)}
        <span className="patterns-center" style={pct(215, 146)}>{named ? <><small>Oh, it’s</small>{named}</> : <small>…and around again</small>}</span>
      </figure>
    </section>

    <section className="patterns-name" aria-labelledby="patterns-name-title">
      <p className="practice-eyebrow">02 / Name the pattern</p>
      <h2 id="patterns-name-title">“Oh, it’s this one.”<br /><em>A name makes a little room.</em></h2>
      <p>Naming does not argue with the thoughts or try to stop them. It recognizes a pattern you have met before.</p>
      <div className="patterns-names" role="group" aria-label="Name this loop">{nameCandidates.map(item => <button key={item} aria-pressed={named === item} onClick={() => setNamed(item)}>{item}</button>)}</div>
      <form className="patterns-custom" onSubmit={event => { event.preventDefault(); if (custom.trim()) setNamed(custom.trim()); }}>
        <label htmlFor="patterns-custom-name">Or use your own words</label>
        <div><input id="patterns-custom-name" value={custom} maxLength={32} placeholder="the ‘what if’ loop" onChange={event => setCustom(event.target.value)} /><button className="practice-link" type="submit">Name it ↗</button></div>
      </form>
      <p className="patterns-status" aria-live="polite">{named ? `“Oh, it’s ${named}.” The loop is still drawn above. It just has a name now.` : 'Choose any name, or none. Playful names are welcome.'}</p>

      <div className="patterns-kind">
        <div className="patterns-kind-art" aria-hidden="true"><i /><i /><b>{kindness ? '♡' : '?'}</b></div>
        <div>
          <p className="practice-eyebrow">What might it be trying to do?</p>
          <p>Loops often start as protection. Before treating this one as a problem, you could ask what it is looking after.</p>
          <button className="practice-button" aria-expanded={kindness} aria-controls="patterns-helps" onClick={() => setKindness(!kindness)}>{kindness ? 'Hide the guess' : 'See one possibility'} <span>↗</span></button>
          {kindness && <div id="patterns-helps" className="layer-description"><p>{current.helps}</p><p>You might try: <strong>“Thanks for trying to help. I’ve got this moment.”</strong></p></div>}
        </div>
      </div>
    </section>

    <section ref={tryRef} tabIndex={-1} className={`patterns-try run-${run}`} aria-labelledby="patterns-try-title" style={{ '--thought-progress': progress, '--loop-color': current.color } as CSSProperties}>
      <p className="practice-eyebrow">03 / Leave it unfinished</p>
      <h2 id="patterns-try-title">A thought is a line<br /><em>that is still being drawn.</em></h2>
      <p>Start the thought. Whenever you like, leave it where it is—mid-branch, mid-sentence.</p>
      <div className="patterns-line-scene">
        <p className="patterns-words" aria-live="polite">{shown === 0 ? <span className="patterns-placeholder">The thought has not started.</span> : words.slice(0, shown).join(' ')}{run === 'stopped' && <span className="patterns-gap" aria-hidden="true" />}</p>
        <div className="patterns-track" aria-hidden="true"><i className="patterns-line" /><b className="patterns-tip" /></div>
      </div>
      <div className="gap-controls">
        {run === 'idle' && <button className="practice-button" onClick={startThought}>Start the thought <span>↗</span></button>}
        {run === 'running' && <button className="practice-button" onClick={() => setRun('stopped')}>Leave it here <span>◦</span></button>}
        {run === 'stopped' && <button className="practice-link" onClick={() => setRun('running')}>Let it continue →</button>}
        {run !== 'idle' && <button className="practice-link" onClick={() => { setShown(0); setRun('idle'); }}>Try again ↻</button>}
      </div>
      <p className="patterns-status" role="status">{run === 'idle' ? 'There is nothing to get right. Leaving it unfinished is an experiment, not a test.' : run === 'running' ? paused ? 'Motion is paused. The thought is waiting.' : 'The thought is drawing itself…' : run === 'stopped' ? 'Left unfinished. It may start again in a moment—that is normal. Notice what is here in the space after the last word.' : 'It finished itself. That is fine, too. You watched a sentence happen.'}</p>
      <div className="layers-aside">The point is not to make thoughts disappear.<br /><strong>It is noticing that a thought is something that happens.</strong></div>
    </section>

    <section className="gap-integration patterns-life">
      <p className="practice-eyebrow">04 / Take it with you</p>
      <h2>A loop is a habit.<br /><em>Not a verdict.</em></h2>
      <p>When the familiar route starts again, try naming it lightly: <strong>“Oh, {named ?? current.name}.”</strong> Then ask what this moment actually needs—a note on tomorrow’s list, a kind word, a breath, or simply the next thing you were doing.</p>
      <div className="layers-aside">You can step back into your day.<br />The loop may come with you, a little quieter or not.</div>
      <button className="practice-link" aria-expanded={deeper} aria-controls="patterns-deeper" onClick={() => setDeeper(!deeper)}>{deeper ? '−' : '+'} Go deeper</button>
      {deeper && <div className="layer-description" id="patterns-deeper"><p>Who is the one naming the loop? Is there a sentence, an image, or a feeling of “me, watching”? That can be noticed, too—no need to find a final answer.</p><a className="practice-link" href="/witness">Explore the watcher in Witness ↗</a></div>}
    </section>

    <footer className="practice-footer"><p>A familiar thought.<br /><em>A little more room to live.</em></p><div className="practice-actions"><a className="practice-button" href="/practice/soften">Next practice: Soften ↗</a><a className="practice-link" href="/practice">Back to practices ↗</a></div></footer>
  </main>;
}
