import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, type ComponentType, type CSSProperties, type ReactNode, type RefObject } from "react";
import gsap from "gsap";
import { clamp } from "@/lib/motion";
import { type ChapterContent } from "./content";

export type SceneProps = {
  progress: RefObject<number>;
  active: RefObject<boolean>;
  passage: RefObject<number>;
  reduced: boolean;
  step: number;
};

export type SceneLoader = () => Promise<{ default: ComponentType<SceneProps> }>;

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export const deckle = (seed: number) => {
  const points = Array.from({ length: 121 }, (_, i) => {
    const wave = Math.sin(i * 0.21 + seed) * 7 + Math.sin(i * 0.83 + seed * 3) * 3;
    const fray = Math.abs(Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453) % 1;
    return `${(i / 120) * 1200},${(22 + wave + fray * 6).toFixed(1)}`;
  });
  return `M0,60 L${points.join(" L")} L1200,60 Z`;
};

const words = (text: string, start: number, pace: number) =>
  text.split(" ").flatMap((word, i) => [
    i ? " " : "",
    <span key={i} className="tao-word" style={{ "--delay": start + i * pace } as CSSProperties}>{word}</span>,
  ]);

const stateOf = (index: number, current: number) => (index === current ? "on" : index < current ? "past" : "next");

export function Chapter({ content, load, index, reduced, onEnter }: {
  content: ChapterContent;
  load: SceneLoader;
  index: number;
  reduced: boolean;
  onEnter: (index: number) => void;
}) {
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const active = useRef(false);
  const passage = useRef(-1);
  const [near, setNear] = useState(false);
  const [step, setStep] = useState(0);
  const Scene = useMemo(() => lazy(load), [load]);
  const edge = useMemo(() => deckle(index * 1.7 + 1), [index]);
  const [carrying, setCarrying] = useState(false);
  const { beats, carry } = content;

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const measure = () => {
      const bounds = el.getBoundingClientRect();
      const travel = Math.max(1, bounds.height - window.innerHeight);
      const value = clamp(-bounds.top / travel, 0, 1);
      progress.current = value;
      const view = window.innerHeight;
      passage.current = bounds.top > 0 ? -Math.min(1, bounds.top / view) : bounds.bottom < view ? Math.min(1, 1 - bounds.bottom / view) : 0;
      el.style.setProperty("--p", value.toFixed(4));
      setStep(beats.reduce((last, beat, i) => (value >= beat.at ? i : last), 0));
      setCarrying(value >= (1 + beats[beats.length - 1].at) / 2);
      if (bounds.top < window.innerHeight * 0.5 && bounds.bottom > window.innerHeight * 0.5) onEnter(index);
    };
    const sight = new IntersectionObserver(([entry]) => {
      active.current = entry.isIntersecting;
      gsap.ticker.remove(measure);
      if (entry.isIntersecting) gsap.ticker.add(measure);
      else measure();
    });
    const approach = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: "90% 0px" });
    sight.observe(el);
    approach.observe(el);
    return () => {
      active.current = false;
      gsap.ticker.remove(measure);
      sight.disconnect();
      approach.disconnect();
    };
  }, [beats, index, onEnter]);

  const shown = carry && carrying ? beats.length : step;
  const Heading = index === 0 ? "h1" : "h2";

  return (
    <section
      ref={section}
      id={content.id}
      className={`tao-chapter tao-${content.id} is-${content.side}`}
      data-nav-tone={content.tone}
      aria-label={content.label}
      style={{ "--ground": content.ground, "--ink": content.ink, "--length": `${content.length}svh` } as CSSProperties}
    >
      {index > 0 && (
        <svg className="tao-edge" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
          <path className="tao-edge-fiber" d={edge} transform="translate(0 -5)" />
          <path d={edge} />
        </svg>
      )}
      <div className="tao-stage">
        <div className="tao-scene">
          {near && (
            <SceneBoundary>
              <Suspense fallback={null}>
                <Scene progress={progress} active={active} passage={passage} reduced={reduced} step={step} />
              </Suspense>
            </SceneBoundary>
          )}
        </div>
        <div className="tao-copy">
          {beats.map((beat, i) => (
            <div key={beat.at} className="tao-beat" data-state={stateOf(i, shown)}>
              {beat.title && (i === 0 ? <Heading>{words(beat.title, 120, 70)}</Heading> : <h3>{words(beat.title, 120, 70)}</h3>)}
              <p>{words(beat.text, 420, 18)}</p>
            </div>
          ))}
          {carry && (
            <div className="tao-beat tao-carry" data-state={stateOf(beats.length, shown)}>
              <b>Try it</b>
              <svg viewBox="0 0 152 16" preserveAspectRatio="none" aria-hidden="true"><path d="M1 9C14 3 34 4 58 5.5S112 4 151 6.8C126 7.6 104 9.4 78 10.2S20 14 1 9Z" /></svg>
              <p>{words(carry, 260, 45)}</p>
            </div>
          )}
        </div>
        <p className="tao-glyph" aria-hidden="true"><span lang="zh-Hant">{content.glyph}</span><small>{content.sound}</small></p>
      </div>
    </section>
  );
}
