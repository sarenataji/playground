import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { clamp01 as clamp, chapterAt, chapters, localProgress, type Attention, type Feeling, type SceneState, type WatcherPart } from "./witnessExperience";
import "./witness.css";

const WitnessScene = lazy(() => import("./WitnessScene"));
const feelings: Record<Feeling, string> = { worry: "I am worried", tiredness: "I am tired", anger: "I am angry", joy: "I am joyful" };
const attentionDetails = {
  message: { label: "The message", text: "They’re disappointed in me.", note: "An interpretation comes forward. The reply is still unknown.", kind: "Meaning / an imagined answer" },
  window: { label: "The window", text: "Light moves across the curtain.", note: "The message is still unanswered. Another detail becomes available.", kind: "Seeing / light and movement" },
  cup: { label: "The cup", text: "Warmth. A little steam.", note: "Sensation comes forward. You don’t have to make the worry disappear.", kind: "Sensing / warmth in the hands" },
};
const continuations = {
  message: "A thought can return. You can listen without treating it as the whole story.",
  window: "Color and light are still here, even when you stop describing them.",
  cup: "Sensation can change without needing a running commentary.",
};
const homecomings = {
  message: { text: "“I’m here when you’re ready.”", note: "Sent. You still don’t know the answer. You can care without the story." },
  window: { text: "Light, moving.", note: "Seeing is already happening." },
  cup: { text: "Still warm.", note: "Warmth, weight, a breath." },
};
const watcherParts: Record<WatcherPart, { label: string; note: string }> = {
  sentence: { label: "A sentence", note: "The words arrive, just as “They’re disappointed in me” arrived." },
  picture: { label: "A picture of me", note: "A mental image of someone sitting and looking. The image is seen, too." },
  tension: { label: "Tightness", note: "Pressure around the eyes or face. A sensation, like the tight chest." },
  place: { label: "A place inside", note: "A sense of looking out from somewhere. That is felt, too." },
};
const watcherKeys = Object.keys(watcherParts) as WatcherPart[];
const shifts = [
  { name: "Absorbed", title: "“This is my reality.”", note: "A thought fills the frame. An interpretation feels like a fact." },
  { name: "Noticing", title: "“A thought is here.”", note: "The same experience has a little room around it." },
  { name: "Looking closer", title: "“Watching is noticed, too.”", note: "The felt observer appears beside everything else." },
];
function ShiftFigure({ step }: { step: number }) {
  return <svg className="witness-shift-figure" viewBox="0 0 240 150" aria-hidden="true">
    <rect width="240" height="150" rx="14" fill={step === 0 ? "#3d4a47" : "#e6e2d6"} />
    {step === 0 && <><circle cx="120" cy="75" r="96" fill="#6d6791" opacity=".55" /><circle cx="120" cy="75" r="60" fill="#6d6791" opacity=".7" /></>}
    {step === 1 && <><rect x="128" y="42" width="66" height="48" rx="9" fill="#b3aa92" /><rect x="134" y="48" width="46" height="36" rx="5" fill="#dcb878" /><path d="M140 94h42l8 34h-58z" fill="#616656" /><circle cx="78" cy="66" r="25" fill="#6d6791" opacity=".75" /></>}
    {step === 2 && <><circle cx="60" cy="52" r="19" fill="#6d6791" opacity=".75" /><circle cx="184" cy="98" r="17" fill="#c4704e" opacity=".75" /><circle cx="118" cy="104" r="13" fill="#dcb878" /><g opacity=".8"><rect x="134" y="28" width="36" height="26" rx="5" fill="#b3aa92" /><path d="M141 57h22l4 18h-30z" fill="#616656" /></g></>}
  </svg>;
}
function Copy({ eyebrow, title, children, className = "" }: { eyebrow: string; title: ReactNode; children: ReactNode; className?: string }) {
  return <div className={`witness-copy ${className}`}><span className="witness-kicker">{eyebrow}</span><h2>{title}</h2><div className="witness-copy-body">{children}</div></div>;
}

export function Witness() {
  const journey = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const orbit = useRef({ x: 0, y: 0, manual: false });
  const reduced = useRef(false);
  const motionPaused = useRef(false);
  const attention = useRef<Attention>(null);
  const anchorElements = useRef<(HTMLButtonElement | null)[]>([]);
  const pointerStart = useRef<{ x: number; angle: number } | null>(null);
  const [position, setPosition] = useState(0);
  const [past, setPast] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState<Attention>(null);
  const [thoughtDepth, setThoughtDepth] = useState(0);
  const [noticed, setNoticed] = useState(false);
  const [feeling, setFeeling] = useState<Feeling>("worry");
  const [path, setPath] = useState<SceneState["path"]>("window");
  const [attentionHistory, setAttentionHistory] = useState<Exclude<Attention, null>[]>([]);
  const [parts, setParts] = useState<WatcherPart[]>([]);
  const [inquiryNote, setInquiryNote] = useState<WatcherPart | "nothing" | null>(null);
  const [lifted, setLifted] = useState(false);
  const [replied, setReplied] = useState(false);
  const sceneState = useRef<SceneState>({ lifted: false, feeling: "worry", noticed: false, parts: [], path: "window", replied: false });
  const [reflection, setReflection] = useState<number | null>(null);
  const index = chapterAt(position);
  const chapter = chapters[index];
  const phase = chapter.phase;
  sceneState.current = { lifted, feeling, noticed, parts, path, replied: replied && phase === "rest" };
  const local = localProgress(position);
  const ease = (t: number) => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const storyFade = phase === "story" || phase === "sensation" ? 1 - ease((position - .162) / .028) : 0;
  const feelFade = phase === "story" || phase === "sensation" ? ease((position - .176) / .032) : 0;
  const storyLocal = clamp((position - .09) / .09);
  const interactive = phase === "orbit";
  const canAttend = phase === "inside" || phase === "attention" || phase === "rest";
  const dark = ["inside", "story", "sensation", "attention", "rest"].includes(phase) || (phase === "unframe" && local > .8);
  const unframeFade = 1 - ease((local - .42) / .2);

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
        progress.current = clamp(-el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - window.innerHeight));
        setPosition(progress.current);
        setPast(el.getBoundingClientRect().bottom < 60);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { cancelAnimationFrame(frame); media.removeEventListener("change", preference); window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);
  useEffect(() => { reduced.current = reduceMotion; motionPaused.current = paused; }, [reduceMotion, paused]);
  useEffect(() => {
    attention.current = focused;
    setThoughtDepth(0);
    if (focused !== "message" || !canAttend) return;
    const first = window.setTimeout(() => setThoughtDepth(1), 850);
    const second = window.setTimeout(() => setThoughtDepth(2), 2300);
    return () => { clearTimeout(first); clearTimeout(second); };
  }, [focused, canAttend]);
  useEffect(() => { setFocused(null); setLifted(false); attention.current = null; }, [phase]);

  const visit = (p: number) => {
    const el = journey.current;
    if (!el) return;
    if (p === 0) { orbit.current = { x: 0, y: 0, manual: false }; setFocused(null); setNoticed(false); setParts([]); setInquiryNote(null); setReplied(false); setAttentionHistory([]); setPath("window"); setReflection(null); }
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + p * (el.offsetHeight - window.innerHeight), behavior: "instant" });
  };
  const focus = (target: Attention) => {
    setFocused(target); attention.current = target;
    if (target === "message" && phase === "rest") setReplied(true);
    if (target && phase === "attention") {
      setPath(target);
      setAttentionHistory(items => items.includes(target) ? items : [...items, target]);
    }
  };

  return (
    <main className={`witness-page${reduceMotion || paused ? " witness-still" : ""}`}>
      <header className={`witness-nav${dark && !past ? " is-dark" : ""}`}><a href="/">Sarena</a><span>Witness / An experience in ten chapters</span><a href="/rooms">All rooms ↗</a></header>
      <section ref={journey} className="witness-journey" aria-label="An interactive exploration of attention and awareness">
        <div className={`witness-stage${dark ? " is-dark" : ""}${lifted ? " is-lifted" : ""}`} data-phase={phase}>
          <div className="witness-canvas-wrap" tabIndex={interactive ? 0 : -1} role="group"
            aria-label="A room revealed inside the television head of a seated figure. In the viewer chapter, use left and right arrow keys or drag to look around."
            onKeyDown={e => { if (interactive && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); orbit.current.manual = true; orbit.current.x = Math.max(-1, Math.min(1, orbit.current.x + (e.key === "ArrowRight" ? .16 : -.16))); } }}
            onPointerDown={e => { if (canAttend) focus(null); if (interactive && e.pointerType !== "mouse") { pointerStart.current = { x: e.clientX, angle: orbit.current.x }; e.currentTarget.setPointerCapture(e.pointerId); } }}
            onPointerMove={e => {
              if (!interactive || reduced.current) return;
              orbit.current.manual = true;
              if (e.pointerType === "mouse") { orbit.current.x = (e.clientX / window.innerWidth - .5) * 2; orbit.current.y = (e.clientY / window.innerHeight - .5) * 2; }
              else if (pointerStart.current) orbit.current.x = Math.max(-1, Math.min(1, pointerStart.current.angle + (e.clientX - pointerStart.current.x) / (window.innerWidth * .65)));
            }} onPointerUp={() => { pointerStart.current = null; }} onPointerCancel={() => { pointerStart.current = null; }}>
            <Suspense fallback={null}><WitnessScene progress={progress} orbit={orbit} reduced={reduced} attention={attention} anchors={anchorElements} motionPaused={motionPaused} state={sceneState} onReady={() => setReady(true)} onError={() => setFailed(true)} /></Suspense>
          </div>
          {!ready && !failed && <div className="witness-loading">A little room for perspective<span /></div>}
          {failed && <div className="witness-fallback" role="status">The 3D room isn’t available here. The visual chapters and exercises still work.</div>}
          <div className={`witness-edge${(focused === "message" && phase !== "rest") || (phase === "story" && !lifted) || phase === "sensation" ? " is-absorbed" : ""}`} />
          <h1 className="witness-sr-only">Witness: the movie, the viewer, and what comes next</h1>
          <nav className="witness-chapters" aria-label="Experience chapters">{chapters.map((item, i) => <button type="button" key={item.phase} aria-label={`${i + 1}. ${item.label}`} aria-current={i === index ? "step" : undefined} onClick={() => visit(item.start + .002)}><span>{String(i + 1).padStart(2, "0")}</span><i /><small>{item.label}</small></button>)}</nav>

          {phase === "inside" && <>
            <Copy eyebrow="01 / The movie" title={<>For a moment,<br /><em>this is everything.</em></>}><p>A room. Your phone. Something on your mind.<br />This is the movie of an ordinary afternoon.</p><p className="witness-instruction">Touch a detail. Then scroll to see what happens.</p></Copy>
            <div className="witness-film-label" aria-hidden="true"><i /> A moment, already unfolding</div>
          </>}
          {storyFade > .02 && <div className="witness-handoff" style={{ opacity: storyFade, transform: `translateY(${(1 - storyFade) * -36}px)` }}>
            <Copy eyebrow="02 / The dialogue" title={<>A fact becomes<br /><em>a whole story.</em></>}><p>There is no reply yet. The mind fills in the silence, and the light leaves the room.</p><button type="button" className="witness-fill-button" aria-pressed={lifted} disabled={storyLocal < .3} onClick={() => setLifted(!lifted)}>{lifted ? "Let the story return" : "Set the story aside"}</button></Copy>
            <div className={`witness-story-stack${lifted ? " is-lifted" : ""}`}>
              <div className="witness-message-card"><span>What happened</span><p>Hey, is everything okay?</p><small>Delivered · No reply yet</small></div>
              <div className="witness-story-card" style={{ opacity: lifted ? 0 : clamp(storyLocal * 5), transform: `translateY(${(1 - clamp(storyLocal * 3)) * 22}px)` }}><span>The interpretation</span><p>“They’re disappointed in me.”</p><i className="witness-thought-tail" aria-hidden="true" /></div>
              <div className="witness-story-card is-identity" style={{ opacity: lifted ? 0 : clamp((storyLocal - .3) * 4), transform: `translateY(${(1 - clamp((storyLocal - .25) * 3)) * 22}px)` }}><span>The story of me</span><p>“I always mess things up.”</p><i className="witness-thought-tail" aria-hidden="true" /></div>
              <p className="witness-scene-note" aria-live="polite" style={{ opacity: lifted ? 1 : 0 }}>{lifted ? "Same room. Same message." : ""}</p>
            </div>
          </div>}
          {feelFade > .02 && <div className="witness-handoff" style={{ opacity: feelFade, transform: `translateY(${(1 - feelFade) * 42}px) scale(${.96 + feelFade * .04})` }}>
            <Copy eyebrow="03 / The soundtrack" title={<>And the story<br /><em>can be felt.</em></>}><p>The chest tightens. Now the thought can feel like a verdict.</p><p>Thought and sensation play together. Both are part of the movie.</p></Copy>
            <div className="witness-body-visual">
              <svg viewBox="0 0 440 520" aria-hidden="true">
                <defs>
                  <linearGradient id="witness-body-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6dfc4" stopOpacity=".34" /><stop offset=".55" stopColor="#f6dfc4" stopOpacity=".2" /><stop offset="1" stopColor="#f6dfc4" stopOpacity="0" /></linearGradient>
                  <radialGradient id="witness-body-heat"><stop offset="0" stopColor="#f0774a" stopOpacity=".95" /><stop offset=".45" stopColor="#dd7a50" stopOpacity=".4" /><stop offset="1" stopColor="#dd7a50" stopOpacity="0" /></radialGradient>
                </defs>
                <path fill="url(#witness-body-fill)" d="M220 26c30 0 48 24 47 57-1 28-12 47-24 58 0 22 6 33 34 43 48 17 80 32 89 82 10 58 13 146 16 254H58c3-108 6-196 16-254 9-50 41-65 89-82 28-10 34-21 34-43-12-11-23-30-24-58-1-33 17-57 47-57z" />
                <circle className="witness-body-heat" cx="220" cy="284" r="112" fill="url(#witness-body-heat)" />
                <path className="witness-body-wave" pathLength="1" d="M0 284h92c14 0 16-9 24-9s10 9 22 9h20l12-34 18 82 20-120 22 142 18-88 12 18h22c12 0 14-9 22-9s10 9 24 9h112" />
              </svg>
              <div className="witness-body-caption"><span className="witness-body-thought">“I did something wrong.”</span><small>Tight chest. Held breath. One example of worry.</small></div>
            </div>
          </div>}
          {phase === "pullback" && <Copy eyebrow="04 / A little distance" title={<>The same moment.<br /><em>A wider view.</em></>} className="witness-copy-low"><p>The room is still dim. The message is still unanswered.</p><p>What felt like the whole world is now something you can notice.</p></Copy>}
          {interactive && <>
            <Copy eyebrow="05 / The viewer" title={<>“I can watch<br /><em>this happening.”</em></>}><p>The chair is a metaphor for taking perspective.<br />A thought can be present without becoming the whole truth.</p><p className="witness-instruction">Stay here a little. There is another discovery ahead.</p></Copy>
            <div className="witness-orbit-help"><span>↔</span><p>{reduceMotion ? "Choose a view" : "Move across the scene or drag to look around"}</p><div>{["Back", "Side", "Front"].map((name, i) => <button type="button" key={name} onClick={() => { orbit.current.x = i * .5; orbit.current.manual = true; }}>{name}</button>)}</div></div>
          </>}
          {phase === "attention" && <>
            <Copy eyebrow="06 / Attention edits the movie" title={<>One room.<br /><em>More to notice.</em></>}><p>Attention is what comes to the foreground. Choose a detail, then try another.</p>
              <div className="witness-attention-choices">{(["message", "window", "cup"] as const).map(item => <button type="button" key={item} aria-pressed={focused === item} onClick={() => focus(item)}>{attentionDetails[item].label}</button>)}</div>
              <p className="witness-attention-definition">Awareness means experience is present to be noticed. Attention moves within it.</p>
            </Copy>
            <div className="witness-attention-readout" aria-live="polite"><span className="witness-kicker">{focused ? attentionDetails[focused].kind : "Choose a detail"}</span><p>{focused ? attentionDetails[focused].text : "What comes forward for you?"}</p><small>{focused ? attentionDetails[focused].note : "The room continues while your attention moves."}</small><p className="witness-attention-bridge">{attentionHistory.length > 1 ? `You moved between ${attentionHistory.map(item => attentionDetails[item].label.toLowerCase()).join(" and ")}. Each was available to be noticed.` : "Try two details. Does the rest of the room have to disappear?"}</p></div>
          </>}
          <div className="witness-details-layer" hidden={!canAttend || !ready}>{(["message", "window", "cup"] as const).map((target, i) => <button type="button" key={target} ref={el => { anchorElements.current[i] = el; }} className={`witness-detail${focused === target ? " is-selected" : ""}`} aria-label={`Notice ${attentionDetails[target].label.toLowerCase()}`} aria-pressed={focused === target} onPointerEnter={e => { if (e.pointerType === "mouse" && phase !== "rest") focus(target); }} onFocus={() => { if (phase !== "rest") focus(target); }} onClick={() => focus(target)}><i /><span>{attentionDetails[target].label}</span></button>)}</div>
          {phase === "inside" && focused && <div className="witness-opening-detail" aria-live="polite"><span className="witness-kicker">{attentionDetails[focused].label}</span><p>{focused === "message" ? thoughtDepth >= 2 ? "“They must be upset with me.”" : thoughtDepth >= 1 ? "“Did I say something wrong?”" : "Hey, is everything okay?" : attentionDetails[focused].text}</p><small>{focused === "message" ? "No reply yet. Notice the associations arriving." : attentionDetails[focused].note}</small></div>}

          {phase === "observer" && <section className="witness-exercise" aria-label="Practice noticing a feeling">
            <span className="witness-kicker">07 / Make the shift</span><h2>Make a little<br /><em>room around it.</em></h2>
            <p>Choose a feeling. See how it fills the screen.</p>
            <div className="witness-chips" role="group" aria-label="Example feelings">{(Object.keys(feelings) as Feeling[]).map(item => <button type="button" key={item} aria-pressed={feeling === item} onClick={() => { setFeeling(item); setNoticed(false); }}>{item}</button>)}</div>
            <div className="witness-quote" aria-live="polite"><p>{noticed ? <>“I am aware of <em>{feeling}</em>.”</> : <>“{feelings[feeling]}.”</>}</p><small>{noticed ? "The feeling is still here. So is the room. It is okay if nothing shifted for you." : "From inside, the feeling and the view are the same thing."}</small></div>
            <button type="button" className="witness-fill-button is-primary" onClick={() => setNoticed(!noticed)}>{noticed ? "Step back in" : "Try “I am aware of…”"}</button>
          </section>}
          {phase === "inquiry" && <section className="witness-exercise" aria-label="Explore the felt watcher">
            <span className="witness-kicker">08 / Notice the watcher</span><h2>Now the viewer<br /><em>is on the screen.</em></h2>
            <p id="witness-inquiry-question">Silently think “I am watching.” What is that feeling made of?</p>
            <div className="witness-chips" role="group" aria-labelledby="witness-inquiry-question">{watcherKeys.map(item => <button type="button" key={item} aria-pressed={parts.includes(item)} onClick={() => { const has = parts.includes(item); setParts(has ? parts.filter(part => part !== item) : [...parts, item]); setInquiryNote(has ? null : item); }}>{watcherParts[item].label}</button>)}<button type="button" aria-pressed={inquiryNote === "nothing"} onClick={() => setInquiryNote(inquiryNote === "nothing" ? null : "nothing")}>Nothing clear</button></div>
            <div className="witness-quote" aria-live="polite">{parts.length > 1 && <p>{parts.length === watcherKeys.length ? "All of this can be noticed. Who is left to add?" : "As each part is noticed, the figure thins."}</p>}<small>{inquiryNote === "nothing" ? "That is a fair answer. Nothing needs to be found. Notice what is here instead." : inquiryNote ? watcherParts[inquiryNote].note : "Choose anything that fits. This is not a test."}</small></div>
          </section>}
          {phase === "unframe" && unframeFade > .02 && <div className="witness-handoff" style={{ opacity: unframeFade }}><Copy eyebrow="09 / An open frame" title={<>Even the watcher<br /><em>can be noticed.</em></>}><p>It appears beside light, warmth, and worry.</p><p>What happens if you stop picturing someone behind it?</p></Copy></div>}
          {phase === "rest" && <><Copy eyebrow="10 / Life continues" title={<>Nothing to hold.<br /><em>Still, life.</em></>}><p>The same room. The same message. Thoughts pass, even “me, watching.”</p><p>You can still care, choose, and take part.</p>
              <div className="witness-chips" role="group" aria-label="Take part">{([["message", "Write back"], ["window", "Look outside"], ["cup", "Hold the cup"]] as const).map(([item, label]) => <button type="button" key={item} aria-pressed={focused === item} onClick={() => focus(item)}>{label}</button>)}</div>
            </Copy>
            <div className="witness-opening-detail is-home" aria-live="polite">{focused ? <><p>{homecomings[focused].text}</p><small>{homecomings[focused].note}</small></> : <small>{continuations[path]}</small>}</div></>}

          <footer className="witness-scene-footer"><div className="witness-chapter-status"><span>{String(index + 1).padStart(2, "0")} <i>/ 10</i></span><p>{chapter.hint}</p></div><div className="witness-footer-actions"><button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? "Resume motion" : "Pause motion"}</button>{index > 0 && <button type="button" aria-label="Previous chapter" onClick={() => visit(chapters[index - 1].start + .002)}>←</button>}<button type="button" onClick={() => index < chapters.length - 1 ? visit(chapters[index + 1].start + .002) : visit(0)}>{index < chapters.length - 1 ? "Next chapter ↗" : "Begin again ↗"}</button></div></footer>
          <div className="witness-progress" aria-hidden="true"><i style={{ transform: `scaleX(${position})` }} /></div>
        </div>
      </section>
      <section className="witness-after">
        <span className="witness-kicker">Back in your own afternoon</span><h2>None of this<br /><em>is who you are.</em></h2><p className="witness-after-intro">The worry is a scene. The story of me is a scene. The watcher is a scene. You do not have to become any of them. Life is already being seen.</p>
        <div className="witness-takeaways">{shifts.map((shift, i) => <article key={shift.name}><ShiftFigure step={i} /><span>{shift.name}</span><h3>{shift.title}</h3><p>{shift.note}</p></article>)}</div>
        <div className="witness-reflection"><span className="witness-kicker">A small check-in</span><h3>If worry returns, what could you try?</h3><div>{["Make the mind go blank", "Notice the feeling and the story", "Find a perfectly calm watcher"].map((answer, i) => <button type="button" key={answer} aria-pressed={reflection === i} onClick={() => setReflection(i)}>{answer}<span>↗</span></button>)}</div><p aria-live="polite">{reflection === null ? "There is no special state you have to achieve." : reflection === 1 ? "Yes. The worry can be present without every interpretation becoming a verdict. Even the sense of ‘me noticing’ is open to investigation." : reflection === 0 ? "Thoughts can keep arriving. Try noticing one without needing to remove it." : "Calm may come or go. The felt watcher is something to investigate, rather than a position you have to keep holding."}</p></div>
        <p className="witness-after-note">This is an invitation to explore your own experience. The TV, chair, and open space are metaphors. You don’t have to feel blank, calm, or separate from life for the inquiry to be useful.</p>
        <button type="button" onClick={() => visit(.562)}>Practice noticing ↗</button><button type="button" onClick={() => visit(.662)}>Explore the watcher ↗</button><button type="button" onClick={() => visit(0)}>Begin again ↺</button>
      </section>
    </main>
  );
}
