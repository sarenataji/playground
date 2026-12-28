import { useCallback, useEffect, useRef, useState } from "react";
import { NextPath } from "@/components/NextPath";
import { prefersReducedMotion } from "@/lib/motion";
import { chapters, reminders, type ChapterId } from "./content";
import { Passages } from "./Passages";
import { useStillness } from "./still";
import { Traveller } from "./Traveller";
import { Chapter, deckle, type SceneLoader } from "./stage";
import "./tao.css";

const scenes: Record<ChapterId, SceneLoader> = {
  gate: () => import("./scenes/GateScene"),
  name: () => import("./scenes/NameScene"),
  mountain: () => import("./scenes/MountainScene"),
  vessel: () => import("./scenes/VesselScene"),
  river: () => import("./scenes/RiverScene"),
  settle: () => import("./scenes/SettleScene"),
  block: () => import("./scenes/BlockScene"),
  boat: () => import("./scenes/BoatScene"),
};

const endEdge = deckle(9);

const stones = chapters.map((_, i) => ({ x: 14 + Math.sin(i * 1.9) * 7, y: 16 + i * 40 }));
const stream = stones.reduce((d, s, i) => {
  if (!i) return `M${s.x} ${s.y}`;
  const before = stones[i - 1];
  return `${d} C${before.x} ${before.y + 20} ${s.x} ${s.y - 20} ${s.x} ${s.y}`;
}, "");

export function Tao() {
  const [current, setCurrent] = useState(0);
  const [reduced] = useState(prefersReducedMotion);
  const [ended, setEnded] = useState(false);
  const end = useRef<HTMLElement>(null);
  const enter = useCallback((index: number) => setCurrent(index), []);
  useStillness();

  useEffect(() => {
    const el = end.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setEnded(entry.isIntersecting), { rootMargin: "0px 0px -45% 0px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <main className="tao">
      <nav className="tao-stream" data-tone={chapters[current].tone} data-hidden={ended} aria-label="Chapters">
        <svg viewBox="0 0 28 312" aria-hidden="true">
          <path d={stream} />
          <path className="tao-stream-water" d={stream} pathLength={1} style={{ strokeDashoffset: 1 - current / (chapters.length - 1) }} />
        </svg>
        {chapters.map((chapter, i) => (
          <a key={chapter.id} href={`#${chapter.id}`} aria-current={i === current ? "step" : undefined}
            style={{ left: stones[i].x, top: stones[i].y }}>
            <i aria-hidden="true" /><span>{chapter.label}</span>
          </a>
        ))}
      </nav>
      {chapters.map((chapter, i) => (
        <Chapter key={chapter.id} content={chapter} load={scenes[chapter.id]} index={i} reduced={reduced} onEnter={enter} />
      ))}
      {!reduced && <Passages />}
      {!reduced && <Traveller />}
      <section ref={end} className="tao-end" data-nav-tone="dark" aria-labelledby="tao-end-title">
        <svg className="tao-edge" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
          <path className="tao-edge-fiber" d={endEdge} transform="translate(0 -5)" />
          <path d={endEdge} />
        </svg>
        <h2 id="tao-end-title">Keep these in your pocket.</h2>
        <dl>
          {reminders.map((r) => (
            <div key={r.when}>
              <span aria-hidden="true" lang="zh-Hant">{r.glyph}</span>
              <dt>{r.when}</dt>
              <dd>{r.then}</dd>
            </div>
          ))}
        </dl>
        <p>The lines here are plain-English retellings. To read the source, start with chapters 8, 11, 15, 63 and 67 of the <cite>Tao Te Ching</cite>.</p>
      </section>
      <NextPath />
    </main>
  );
}
