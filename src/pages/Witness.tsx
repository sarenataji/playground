import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { toggleSound, useSoundOn } from "@/lib/sound";
import { captionAt, captions, chapterAt, chapters, clamp01, localProgress, storyThoughts, type Attention, type Feeling, type SceneState } from "./witnessExperience";
import type { Gaze } from "./WitnessScene";
import "./witness.css";

const WitnessScene = lazy(() => import("./WitnessScene"));
const filmSeconds = 125;
const feelings: Record<Feeling, { inside: string; noticed: string }> = {
  worry: { inside: "“I am worried.”", noticed: "Worry is here,\nand I notice it." },
  tiredness: { inside: "“I am tired.”", noticed: "Tiredness is here,\nand I notice it." },
  anger: { inside: "“I am angry.”", noticed: "Anger is here,\nand I notice it." },
  joy: { inside: "“I am joyful.”", noticed: "Joy is here,\nand I notice it." },
};
const actions: Record<Exclude<Attention, null>, { label: string; result: string }> = {
  message: { label: "Write back", result: "“I’m here when you’re ready.”" },
  window: { label: "Look outside", result: "Light, moving." },
  cup: { label: "Drink the tea", result: "Still warm." },
};
const shifts = [
  { title: "“This is how it is.”", note: "The thought fills the room." },
  { title: "“A thought is here.”", note: "The room is still there around it." },
  { title: "“So is someone watching.”", note: "That feeling is in the room, too." },
];

function ShiftFigure({ step }: { step: number }) {
  return <svg className="witness-shift-figure" viewBox="0 0 240 150" aria-hidden="true">
    <rect width="240" height="150" rx="14" fill={step === 0 ? "#3d4a47" : "#e6e2d6"} />
    {step === 0 && <><circle cx="120" cy="75" r="96" fill="#6d6791" opacity=".55" /><circle cx="120" cy="75" r="60" fill="#6d6791" opacity=".7" /></>}
    {step === 1 && <><rect x="128" y="42" width="66" height="48" rx="9" fill="#b3aa92" /><rect x="134" y="48" width="46" height="36" rx="5" fill="#dcb878" /><path d="M140 94h42l8 34h-58z" fill="#616656" /><circle cx="78" cy="66" r="25" fill="#6d6791" opacity=".75" /></>}
    {step === 2 && <><circle cx="60" cy="52" r="19" fill="#6d6791" opacity=".75" /><circle cx="184" cy="98" r="17" fill="#c4704e" opacity=".75" /><circle cx="118" cy="104" r="13" fill="#dcb878" /><g opacity=".8"><rect x="134" y="28" width="36" height="26" rx="5" fill="#b3aa92" /><path d="M141 57h22l4 18h-30z" fill="#616656" /></g></>}
  </svg>;
}

export function Witness() {
  const journey = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const gaze = useRef<Gaze>({ x: 0, y: 0, movedAt: -Infinity, turn: 0 });
  const reduced = useRef(false);
  const motionPaused = useRef(false);
  const dragStart = useRef<{ x: number; turn: number } | null>(null);
  const [position, setPosition] = useState(0);
  const [past, setPast] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [feeling, setFeeling] = useState<Feeling>("worry");
  const [taken, setTaken] = useState<Attention>(null);
  const sceneState = useRef<SceneState>({ feeling: "worry", taken: null });
  const soundOn = useSoundOn();
  const index = chapterAt(position);
  const phase = chapters[index].phase;
  const local = localProgress(position);
  sceneState.current = { feeling, taken };
  const dark = ["inside", "story", "sensation", "attention", "rest"].includes(phase) || (phase === "pullback" && local < .2) || (phase === "unframe" && local > .66);
  const caption = captionAt(position);
  const line = caption && captions[caption.index];
  const text = !line ? "" : "feeling" in line ? feelings[feeling][line.feeling === "noticed" ? "noticed" : "inside"] : phase === "rest" && taken ? actions[taken].result : line.text;

  useEffect(() => {
    if (ready || failed) window.dispatchEvent(new CustomEvent("journey:ready", { detail: "/witness" }));
  }, [ready, failed]);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setReduceMotion(media.matches);
    preference(); media.addEventListener("change", preference);
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = journey.current;
        if (!el) return;
        const bounds = el.getBoundingClientRect();
        progress.current = clamp01(-bounds.top / Math.max(1, el.offsetHeight - window.innerHeight));
        setPosition(progress.current);
        setPast(bounds.bottom < 60);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { cancelAnimationFrame(frame); media.removeEventListener("change", preference); window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);
  useEffect(() => { reduced.current = reduceMotion; motionPaused.current = paused; }, [reduceMotion, paused]);
  useEffect(() => { gaze.current.turn = 0; gaze.current.movedAt = -Infinity; if (phase !== "rest") setTaken(null); }, [phase]);
  useEffect(() => {
    const el = journey.current;
    if (!playing || !el) return;
    let frame = 0, previous = performance.now(), top = window.scrollY;
    const end = el.offsetTop + el.offsetHeight - window.innerHeight;
    const step = (now: number) => {
      top = Math.min(end, top + Math.min(now - previous, 100) / 1000 * (el.offsetHeight - window.innerHeight) / filmSeconds);
      previous = now;
      window.scrollTo({ top, behavior: "instant" });
      if (top >= end) setPlaying(false); else frame = requestAnimationFrame(step);
    };
    const stop = () => setPlaying(false);
    const stopOnScrollKey = (event: KeyboardEvent) => { if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", "Escape"].includes(event.key)) stop(); };
    frame = requestAnimationFrame(step);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    window.addEventListener("keydown", stopOnScrollKey);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("wheel", stop); window.removeEventListener("touchmove", stop); window.removeEventListener("keydown", stopOnScrollKey); };
  }, [playing]);

  const visit = (p: number) => {
    const el = journey.current;
    if (!el) return;
    setPlaying(false);
    window.scrollTo({ top: el.offsetTop + p * (el.offsetHeight - window.innerHeight), behavior: "instant" });
  };
  const lookAt = (x: number, y: number) => {
    gaze.current.x = (x / window.innerWidth - .5) * 2;
    gaze.current.y = (.5 - y / window.innerHeight) * 2;
    gaze.current.movedAt = performance.now();
  };

  return (
    <main data-lenis-prevent="" className={`witness-page${reduceMotion || paused ? " witness-still" : ""}`}>
      <header className={`witness-nav${dark && !past ? " is-dark" : ""}`}>
        <a href="/">Sarena</a>
        <div>
          <button type="button" aria-label="Sound" aria-pressed={soundOn} onClick={toggleSound}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l5 4V6l-5 4z" />{soundOn ? <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /> : <path d="m16 10 4 4m0-4-4 4" />}</svg></button>
          <a href="/rooms">Rooms</a>
        </div>
      </header>
      <section ref={journey} className="witness-journey" aria-label="Witness">
        <h1 className="witness-sr-only">Witness</h1>
        <div className="witness-sr-only">
          <p>A sunlit room with a phone, a window and a cup of tea. Thoughts gather in front of it: {storyThoughts.map(thought => thought.text).join(" ")} The view then pulls back. The room and the thoughts are a picture on the television head of a seated figure.</p>
          {captions.map(item => <p key={item.from}>{"feeling" in item ? feelings.worry[item.feeling === "noticed" ? "noticed" : "inside"] : item.text}</p>)}
        </div>
        <div className={`witness-stage${dark ? " is-dark" : ""}${failed ? " is-plain" : ""}`} data-phase={phase}
          onPointerMove={e => {
            if (e.pointerType === "mouse" || phase === "attention") lookAt(e.clientX, e.clientY);
            if (phase !== "orbit") return;
            if (e.pointerType === "mouse") gaze.current.turn = gaze.current.x;
            else if (dragStart.current) gaze.current.turn = Math.max(-1, Math.min(1, dragStart.current.turn + (e.clientX - dragStart.current.x) / (window.innerWidth * .5)));
          }}
          onPointerDown={e => { lookAt(e.clientX, e.clientY); dragStart.current = { x: e.clientX, turn: gaze.current.turn }; }}
          onPointerUp={() => { dragStart.current = null; }} onPointerCancel={() => { dragStart.current = null; }}>
          <div className="witness-canvas-wrap" tabIndex={phase === "orbit" ? 0 : -1} role="group" aria-label="Turn around the figure with the left and right arrow keys"
            onKeyDown={e => { if (phase === "orbit" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); gaze.current.turn = Math.max(-1, Math.min(1, gaze.current.turn + (e.key === "ArrowRight" ? .16 : -.16))); } }}>
            <Suspense fallback={null}><WitnessScene progress={progress} gaze={gaze} reduced={reduced} motionPaused={motionPaused} state={sceneState} onReady={() => setReady(true)} onError={() => setFailed(true)} /></Suspense>
          </div>
          {!ready && !failed && <div className="witness-loading"><span /></div>}
          <div className="witness-shade" />
          {line && caption && <div className={`witness-caption${caption.index === 0 ? " is-title" : phase === "observer" || (phase === "rest" && position > .932) ? " is-raised" : ""}`} aria-hidden="true" style={{ opacity: caption.opacity }}><p key={text}>{text}</p></div>}
          {phase === "observer" && <div className="witness-choices" role="group" aria-label="Feeling">{(Object.keys(feelings) as Feeling[]).map(item => <button type="button" key={item} aria-pressed={feeling === item} onClick={() => setFeeling(item)}>{item}</button>)}</div>}
          {phase === "rest" && position > .932 && <div className="witness-choices" role="group" aria-label="Take part">{(Object.keys(actions) as (keyof typeof actions)[]).map(item => <button type="button" key={item} aria-pressed={taken === item} onClick={() => setTaken(taken === item ? null : item)}>{actions[item].label}</button>)}</div>}
          <p className="witness-sr-only" aria-live="polite">{phase === "rest" && taken ? actions[taken].result : ""}</p>

          <nav className="witness-chapters" aria-label="Chapters">{chapters.map((item, i) => <button type="button" key={item.phase} aria-label={item.label} aria-current={i === index ? "step" : undefined} onClick={() => visit(item.start + .012)}><i /><small>{item.label}</small></button>)}</nav>
          <div className="witness-controls">
            {!reduceMotion && position < .995 && <button type="button" onClick={() => setPlaying(!playing)}>{playing ? "Pause" : position < .03 ? "Scroll, or play" : "Play"}</button>}
            {!reduceMotion && !playing && position >= .03 && <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? "Resume motion" : "Pause motion"}</button>}
          </div>
          <div className="witness-progress" aria-hidden="true"><i style={{ transform: `scaleX(${position})` }} /></div>
        </div>
      </section>
      <section className="witness-after">
        <h2>Next time a thought<br />fills the room</h2>
        <div className="witness-takeaways">{shifts.map((shift, i) => <article key={shift.title}><ShiftFigure step={i} /><h3>{shift.title}</h3><p>{shift.note}</p></article>)}</div>
        <button type="button" onClick={() => { setTaken(null); setFeeling("worry"); visit(0); }}>Begin again</button>
      </section>
    </main>
  );
}
