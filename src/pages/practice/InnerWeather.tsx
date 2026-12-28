import { useEffect, useRef, useState, type CSSProperties } from 'react';
import './practice.css';
import './inner-weather.css';

type Id = 'fog' | 'rain' | 'wind' | 'heat' | 'clouds' | 'clear';
const conditions: { id: Id; name: string; feels: string; self: string; weather: string; note: string; later: [number, number, number] }[] = [
  { id: 'fog', name: 'Fog', feels: 'Confusion, numbness, not knowing', self: '“I’m lost.”', weather: 'Fog is here.', note: 'Hard to see far right now. Fog lifts in its own time, not on command.', later: [1, .7, .45] },
  { id: 'rain', name: 'Rain', feels: 'Sadness, grief, tiredness', self: '“I’m a sad person.”', weather: 'Rain is falling.', note: 'Rain can fall without anything being wrong with the sky.', later: [1, .8, .6] },
  { id: 'wind', name: 'Wind', feels: 'Worry, restlessness, hurry', self: '“I’m an anxious wreck.”', weather: 'Wind is blowing.', note: 'Wind pushes things around. It does not decide where you go.', later: [1, .45, .7] },
  { id: 'heat', name: 'Heat', feels: 'Irritation, anger, pressure', self: '“I’m so angry.”', weather: 'Heat is building.', note: 'Heat can be strong and still pass through. It carries information, too.', later: [1, .55, .3] },
  { id: 'clouds', name: 'Heavy clouds', feels: 'Low mood, heaviness, dread', self: '“I’m hopeless.”', weather: 'Heavy clouds are here.', note: 'A low, grey day. Clouds can sit for a long time and still be weather.', later: [1, .9, .75] },
  { id: 'clear', name: 'Clear patches', feels: 'Ease, relief, a little lightness', self: '“Finally, I’m fixed.”', weather: 'A clear patch is here.', note: 'Clear patches count. They are weather too, and they also move.', later: [1, .5, .85] },
];
const chapters = ['Today’s sky', 'A state, not a self', 'The sky', 'It moves'];
const times = ['Now', 'In an hour', 'This evening'];

function listNames(names: string[]) {
  if (names.length < 2) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

export function InnerWeather() {
  const [chapter, setChapter] = useState(0);
  const [active, setActive] = useState<Id[]>(['fog', 'wind']);
  const [focus, setFocus] = useState<Id>('wind');
  const [asWeather, setAsWeather] = useState(false);
  const [wide, setWide] = useState(false);
  const [time, setTime] = useState(0);
  const [deeper, setDeeper] = useState(false);
  const [paused, setPaused] = useState(false);
  const sections = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const nodes = sections.current.filter((node): node is HTMLElement => !!node);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setChapter(Number((entry.target as HTMLElement).dataset.chapter));
    }, { rootMargin: '-38% 0px -38% 0px', threshold: 0 });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  function moveTo(index: number) {
    sections.current[index]?.scrollIntoView({ behavior: 'instant', block: 'start' });
    sections.current[index]?.focus({ preventScroll: true });
    setChapter(index);
  }

  function toggle(id: Id) {
    setFocus(id);
    setActive(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  }

  const sky = Object.fromEntries(conditions.map(item => [`--${item.id}`, active.includes(item.id) ? item.later[time] : 0])) as CSSProperties;
  const activeNames = conditions.filter(item => active.includes(item.id)).map(item => item.name.toLowerCase());
  const named = listNames(activeNames);
  const forecast = active.length === 0 ? 'Not much weather at the moment.' : `${named[0].toUpperCase()}${named.slice(1)} ${active.length === 1 && !named.endsWith('s') ? 'is' : 'are'} here.`;
  const focused = conditions.find(item => item.id === focus)!;

  return <main className={`practice-page iw-page${paused ? ' motion-paused' : ''}`}>
    <header className="layers-intro iw-intro">
      <a className="practice-link" href="/practice">← All practices</a>
      <p className="practice-eyebrow">Practice 03 / Inner Weather</p>
      <h1>Rain is falling.<br /><em>You are not the rain.</em></h1>
      <p>Moods move through like weather: fog, wind, heat, a clear patch.<br />Explore holding several at once, without needing the sun to come out.</p>
      <div className="practice-actions"><button className="practice-button" onClick={() => moveTo(0)}>Guide me ↓</button><button className="practice-link" onClick={() => moveTo(2)}>Show me the sky ↗</button></div>
      <span className="layers-intro-note">Four short chapters · Choose as many conditions as you like</span>
    </header>
    <div className="layers-toolbar"><span>Inner Weather <b>0{chapter + 1} / 04</b></span><nav aria-label="Inner Weather chapters">{chapters.map((name, index) => <button key={name} aria-label={`${index + 1}. ${name}`} aria-current={chapter === index ? 'step' : undefined} onClick={() => moveTo(index)}><span>{index + 1}</span><span className="chapter-name">{name}</span></button>)}</nav><button className="practice-link pause-motion" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? 'Resume motion' : 'Pause motion'}</button></div>
    <div className="iw-journey">
      <div className={`iw-stage${wide ? ' is-wide' : ''}`} style={sky} aria-hidden="true">
        <div className="iw-weather">
          <div className="iw-clouds"><i /><i /><i /></div>
          <div className="iw-heat" />
          <div className="iw-clear"><i /><i /></div>
          <div className="iw-rain" />
          <div className="iw-wind"><i /><i /><i /><i /></div>
          <div className="iw-fog"><i /><i /><i /></div>
        </div>
        <div className="iw-sky-label">{wide ? 'THE SKY · ROOM FOR ALL OF IT' : 'INNER WEATHER'}</div>
        <div className="iw-stage-bottom"><span>{times[time]}</span><span>{forecast}</span></div>
      </div>
      <div className="iw-chapters">
        {chapters.map((name, index) => <section className="layers-chapter iw-chapter" key={name} data-chapter={index} tabIndex={-1} ref={node => { sections.current[index] = node; }} aria-labelledby={`iw-chapter-${index}`}>
          <p className="practice-eyebrow">0{index + 1} / {name}</p>
          {index === 0 && <><h2 id={`iw-chapter-${index}`}>What is the weather<br /><em>like inside?</em></h2><p>Choose any conditions that feel close. Several can be here at once; that is usual.</p><div className="iw-conditions" role="group" aria-label="Weather conditions">{conditions.map(item => <button key={item.id} className={`iw-chip iw-chip-${item.id}`} aria-pressed={active.includes(item.id)} onClick={() => toggle(item.id)}><i />{item.name}<span>{item.feels}</span></button>)}</div><div className="layer-description" aria-live="polite"><h3>{forecast}</h3><p>{active.includes(focus) ? focused.note : 'Choose a condition to add it to the sky, or choose it again to let it go.'}</p></div><small className="practice-muted">A rough match is enough. Weather words are a way to look, not a diagnosis.</small></>}
          {index === 1 && <><h2 id={`iw-chapter-${index}`}>“I am the storm.”<br /><em>“A storm is here.”</em></h2><p>Notice what happens when a passing state is spoken about like who you are, and then like weather.</p><div className={`iw-sentences${asWeather ? ' as-weather' : ''}`} aria-live="polite">{(active.length ? conditions.filter(item => active.includes(item.id)) : conditions.slice(0, 2)).map(item => <p key={item.id}><span className="iw-self">{item.self}</span><span className="iw-as-weather">{item.weather}</span></p>)}</div><button className="practice-button" aria-pressed={asWeather} onClick={() => setAsWeather(!asWeather)}>{asWeather ? 'Say it as identity again' : 'Say it as weather'} <span>↗</span></button><p className="practice-muted">{asWeather ? 'The feeling is still here, named as something happening rather than a fact about you.' : 'These sentences can feel true and final. Try the other wording and notice any difference.'}</p></>}
          {index === 2 && <><h2 id={`iw-chapter-${index}`}>The sky is not<br /><em>the weather.</em></h2><p>Weather fills the view. Then, if you widen it, there is something it is happening in: room enough for fog and wind and a clear patch, all together.</p><button className="practice-button" aria-pressed={wide} onClick={() => setWide(!wide)}>{wide ? 'Come back close' : 'Widen the view'} <span>↗</span></button><p className="practice-muted" aria-live="polite">{wide ? 'Nothing was removed. The same weather, with more sky around it.' : 'Up close, the weather can seem like everything.'}</p><div className="layers-aside">This is not a call to float above your life.<br /><strong>The weather is still yours to feel. It is not all you are.</strong></div><button className="practice-link" aria-expanded={deeper} aria-controls="iw-deeper" onClick={() => setDeeper(!deeper)}>{deeper ? '−' : '+'} Go deeper</button>{deeper && <div id="iw-deeper" className="layer-description"><p>Look for the edge of this sky. Is there one? And the sense of “me, noticing the weather”: does it show up like weather too, as a thought, an image, a sensation?</p><a className="practice-link" href="/witness">Explore the watcher in Witness ↗</a></div>}</>}
          {index === 3 && <><h2 id={`iw-chapter-${index}`}>It changes.<br /><em>Not always to sun.</em></h2><p>Move through the day. Some conditions ease, some linger, some return. None of it has to clear for the day to go on.</p><label className="iw-time"><span>{times[time]}</span><input type="range" min={0} max={2} step={1} value={time} aria-valuetext={times[time]} onChange={event => setTime(Number(event.target.value))} /><span className="iw-time-marks" aria-hidden="true">{times.map(item => <small key={item}>{item}</small>)}</span></label><p className="practice-muted" aria-live="polite">{time === 0 ? 'This is the weather now.' : active.length ? 'Some has softened. Some is still here. Nothing needed to be fixed first.' : 'Add some weather in chapter one to watch it move.'}</p><div className="layers-aside"><span className="practice-eyebrow">Take it into your day</span><p>Try a quick forecast: “Fog this morning, some wind.” Then ask what the day needs. You can take an umbrella and still go out.</p></div></>}
          <div className="layers-step-actions">{index > 0 && <button className="practice-link" onClick={() => moveTo(index - 1)}>← Previous</button>}{index < 3 ? <button className="practice-link" onClick={() => moveTo(index + 1)}>Next chapter →</button> : <a className="practice-link" href="/practice">Back to practices ↗</a>}</div>
        </section>)}
      </div>
    </div>
    <footer className="practice-footer"><p>Weather passes through.<br /><em>You can still walk out into it.</em></p><div className="practice-actions"><button className="practice-button" onClick={() => moveTo(0)}>Paint the sky again ↗</button><a className="practice-link" href="/practice/patterns">Next practice: Mind Patterns ↗</a></div></footer>
  </main>;
}
