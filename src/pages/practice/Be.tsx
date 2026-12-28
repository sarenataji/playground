import { useEffect, useRef, useState } from 'react';
import { playTone } from '../../lib/chime';
import './practice.css';
import './be.css';

type Phase = 'choose' | 'sitting' | 'ended';
const lengths = [
  { minutes: 5, label: '5 minutes' },
  { minutes: 10, label: '10 minutes' },
  { minutes: 15, label: '15 minutes' },
  { minutes: 0, label: 'Untimed' },
];

function softBell() {
  playTone(392, 2.6, 0.035);
  window.setTimeout(() => playTone(588, 2.2, 0.018), 70);
}

export function Be() {
  const [minutes, setMinutes] = useState(10);
  const [phase, setPhase] = useState<Phase>('choose');
  const [timerPaused, setTimerPaused] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const [showTime, setShowTime] = useState(true);
  const [bell, setBell] = useState(false);
  const [endedEarly, setEndedEarly] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [deeper, setDeeper] = useState(false);
  const total = useRef(0);
  const session = useRef<HTMLElement>(null);

  useEffect(() => {
    if (phase !== 'sitting' || timerPaused) return;
    let previous = performance.now();
    // Time away from the page is not counted; returning starts from now.
    const onVisible = () => { previous = performance.now(); };
    const id = window.setInterval(() => {
      const now = performance.now();
      if (!document.hidden) total.current += Math.min(now - previous, 1500);
      previous = now;
      setElapsed(total.current);
      if (minutes && total.current >= minutes * 60000) {
        if (bell) softBell();
        setEndedEarly(false);
        setPhase('ended');
      }
    }, 500);
    document.addEventListener('visibilitychange', onVisible);
    return () => { window.clearInterval(id); document.removeEventListener('visibilitychange', onVisible); };
  }, [phase, timerPaused, minutes, bell]);

  function focusSession() {
    session.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
    session.current?.focus({ preventScroll: true });
  }

  function begin() {
    total.current = 0;
    setElapsed(0);
    setTimerPaused(false);
    setEndedEarly(false);
    if (bell) softBell();
    setPhase('sitting');
    focusSession();
  }

  function endNow() {
    setEndedEarly(true);
    setPhase('ended');
  }

  function again() {
    total.current = 0;
    setElapsed(0);
    setTimerPaused(false);
    setPhase('choose');
    focusSession();
  }

  const left = minutes ? Math.max(0, minutes * 60000 - elapsed) : 0;
  const minutesLeft = Math.ceil(left / 60000);
  const timeText = !minutes ? 'Untimed. End whenever you like.' : minutesLeft <= 1 ? 'Less than a minute left' : `About ${minutesLeft} minutes left`;

  return <main className={`practice-page be-page${motionPaused ? ' motion-paused' : ''}`}>
    <header className="layers-intro be-intro">
      <a className="practice-link" href="/practice">← All practices</a>
      <p className="practice-eyebrow">Practice 07 / Just Be</p>
      <h1>Nothing to fix.<br /><em>For a little while.</em></h1>
      <p>No technique to get right. No goal to reach.<br />Sit with whatever is here, and let it be enough.</p>
      <div className="practice-actions"><button className="practice-button" onClick={focusSession}>Find a quiet moment ↓</button></div>
      <span className="layers-intro-note">5, 10, 15 minutes or untimed · No score · Nothing is saved</span>
    </header>

    <section ref={session} tabIndex={-1} className={`be-session be-phase-${phase}${timerPaused ? ' is-timer-paused' : ''}`} aria-labelledby="be-session-title">
      <div className="be-session-top"><span className="practice-eyebrow">01 / Stillness</span><button className="practice-link" aria-pressed={motionPaused} onClick={() => setMotionPaused(!motionPaused)}>{motionPaused ? 'Resume motion' : 'Pause motion'}</button></div>
      <div className="be-horizon" aria-hidden="true"><div className="be-light" /><div className="be-line" /></div>

      {phase === 'choose' && <div className="be-panel">
        <h2 id="be-session-title">How long would<br /><em>you like to stay?</em></h2>
        <div className="be-lengths" role="group" aria-label="Length of the stillness">{lengths.map(item => <button key={item.label} aria-pressed={minutes === item.minutes} onClick={() => setMinutes(item.minutes)}>{item.label}</button>)}</div>
        <label className="be-bell"><input type="checkbox" checked={bell} onChange={event => setBell(event.target.checked)} /> A soft bell at the start and end</label>
        <button className="practice-button" onClick={begin}>Begin <span>↗</span></button>
        <p className="practice-muted">Sit or lie however is comfortable. Eyes open or closed.</p>
      </div>}

      {phase === 'sitting' && <div className="be-panel be-sitting">
        <h2 id="be-session-title">Nothing to do.<br /><em>Just this.</em></h2>
        <p>Thoughts may come. Sounds, too. They are allowed to be here.</p>
        {showTime && <p className="be-time">{timerPaused ? 'Paused' : timeText}</p>}
        <div className="gap-controls be-controls">
          <button className="practice-button" onClick={() => setTimerPaused(!timerPaused)}>{timerPaused ? 'Resume' : 'Pause'}</button>
          <button className="practice-link" onClick={endNow}>End now</button>
          <button className="practice-link" aria-pressed={!showTime} onClick={() => setShowTime(!showTime)}>{showTime ? 'Hide the time' : 'Show the time'}</button>
        </div>
      </div>}

      {phase === 'ended' && <div className="be-panel be-ended">
        <h2 id="be-session-title">Nothing needed improving.<br /><em>Return when you like.</em></h2>
        <p>{endedEarly ? 'Ending early is fine, too. However long it was, it was enough.' : 'However it went, it was enough.'}</p>
        <div className="gap-controls"><button className="practice-link" onClick={again}>Sit again ↻</button><a className="practice-link" href="#be-return">Back to the day ↓</a></div>
      </div>}

      <p className="gap-status be-status" role="status">{phase === 'choose' ? 'Choose a length, or untimed, and begin when you are ready.' : phase === 'sitting' ? timerPaused ? 'The timer is paused. Time away from this page is not counted.' : minutes ? `Sitting for ${minutes} minutes.` : 'Sitting, untimed.' : 'The stillness has ended.'}</p>
    </section>

    <section className="gap-integration be-notes">
      <p className="practice-eyebrow">02 / If you notice effort</p>
      <h2>Trying is allowed<br /><em>to be here, too.</em></h2>
      <p>Perhaps you notice trying to be calm, or to do this well. You do not have to stop it, and you do not have to keep it going. It can come and go like a sound.</p>
      <div className="layers-aside">A busy mind is not a failed sit.<br /><strong>Being does not need a better version of now.</strong></div>
      <button className="practice-link" aria-expanded={deeper} aria-controls="be-deeper" onClick={() => setDeeper(!deeper)}>{deeper ? '−' : '+'} Go deeper</button>
      {deeper && <div className="layer-description" id="be-deeper"><p>Is there someone doing the being? Look gently, without needing an answer. If a sense of “me, sitting here” appears, it can be noticed like everything else.</p><a className="practice-link" href="/witness">Explore the watcher in Witness ↗</a></div>}
    </section>

    <section id="be-return" className="gap-integration be-return">
      <p className="practice-eyebrow">03 / Take it with you</p>
      <h2>Then, the next thing.<br /><em>Fully.</em></h2>
      <p>When you get up, notice the first thing you do: a sip of water, a message, a step. Let it be done as part of the same stillness, not after it.</p>
      <p>Stillness is not somewhere else to stay. It can come with you, into the conversation, the dishes, the walk.</p>
    </section>

    <footer className="practice-footer"><p>Nothing to become.<br /><em>Life, as it is, continues.</em></p><div className="practice-actions"><a className="practice-button" href="/practice">Back to practices ↗</a><a className="practice-link" href="/witness">Return to the beginning: Witness ↗</a></div></footer>
  </main>;
}
