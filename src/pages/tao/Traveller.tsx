import { useEffect, useRef } from "react";
import gsap from "gsap";
import { clamp, lerp } from "@/lib/motion";
import { chapters, type ChapterId } from "./content";
import { leafHeld, spots, type SpotName } from "./spots";

type Rest = { at: number; wide?: [number, number, number]; tall?: [number, number, number]; spot?: SpotName; flat?: number };

const route: Record<ChapterId, Rest[]> = {
  gate: [
    { at: 0.012, spot: "bough" },
    { at: 0.07, wide: [0.71, 0.8, 0.07], tall: [0.66, 0.4, 0.045], flat: 0.2 },
    { at: 0.13, wide: [0.56, 0.9, 0.075], tall: [0.36, 0.5, 0.05], flat: 0.85 },
    { at: 0.34, wide: [0.5, 0.84, 0.065], tall: [0.16, 0.46, 0.045], flat: 0.4 },
    { at: 0.5, wide: [0.49, 0.3, 0.06], tall: [0.14, 0.2, 0.042] },
    { at: 0.7, wide: [0.92, 0.2, 0.06], tall: [0.84, 0.13, 0.042] },
    { at: 0.86, wide: [0.9, 0.84, 0.07], tall: [0.84, 0.46, 0.045], flat: 0.4 },
    { at: 1, wide: [0.56, 0.84, 0.075], tall: [0.5, 0.48, 0.05], flat: 0.7 },
  ],
  name: [{ at: 0, spot: "ink" }, { at: 1, spot: "ink" }],
  mountain: [
    { at: 0, wide: [0.9, 0.2, 0.06], tall: [0.84, 0.14, 0.04] },
    { at: 0.28, wide: [0.52, 0.24, 0.055], tall: [0.12, 0.17, 0.04] },
    { at: 0.56, wide: [0.92, 0.6, 0.055], tall: [0.87, 0.36, 0.04] },
    { at: 0.8, wide: [0.49, 0.8, 0.06], tall: [0.12, 0.46, 0.04] },
    { at: 1, wide: [0.47, 0.72, 0.06], tall: [0.12, 0.46, 0.04] },
  ],
  vessel: [
    { at: 0, wide: [0.5, 0.26, 0.06], tall: [0.86, 0.15, 0.042] },
    { at: 0.36, wide: [0.52, 0.18, 0.055], tall: [0.87, 0.2, 0.04] },
    { at: 0.66, wide: [0.5, 0.7, 0.06], tall: [0.86, 0.44, 0.04] },
    { at: 0.92, wide: [0.48, 0.3, 0.06], tall: [0.84, 0.17, 0.042] },
    { at: 1, wide: [0.44, 0.44, 0.065], tall: [0.8, 0.3, 0.045] },
  ],
  river: [{ at: 0, spot: "riverLeaf" }, { at: 1, spot: "riverLeaf" }],
  settle: [{ at: 0, spot: "bowl" }, { at: 0.95, spot: "bowl" }],
  block: [
    { at: 0, wide: [0.88, 0.16, 0.06], tall: [0.84, 0.13, 0.042] },
    { at: 0.32, wide: [0.52, 0.17, 0.055], tall: [0.12, 0.14, 0.04] },
    { at: 0.66, wide: [0.48, 0.84, 0.055], tall: [0.9, 0.115, 0.036] },
    { at: 1, wide: [0.6, 0.92, 0.06], tall: [0.5, 0.108, 0.036] },
  ],
  boat: [{ at: 0, spot: "boat" }, { at: 1, spot: "boat" }],
};

type Pose = { x: number; y: number; size: number; flat: number; turn: number; hold: number };

function rest(point: Rest, w: number, h: number, top: number): Pose {
  const spot = point.spot && spots[point.spot];
  if (spot) return { x: spot.x, y: spot.y + top, size: spot.size, flat: spot.flat ?? 0, turn: spot.turn ?? 0, hold: spot.hold ?? 0.6 };
  const [x, y, size] = (w <= 760 ? point.tall : point.wide) ?? [w <= 760 ? 0.48 : 0.6, 0.3, 0.05];
  return { x: x * w, y: y * h, size: size * h, flat: point.flat ?? 0, turn: 0, hold: 0 };
}

function blend(a: Pose, b: Pose, t: number): Pose {
  const s = t * t * (3 - 2 * t);
  return {
    x: lerp(a.x, b.x, s), y: lerp(a.y, b.y, s), size: lerp(a.size, b.size, s),
    flat: lerp(a.flat, b.flat, s), turn: lerp(a.turn, b.turn, s), hold: lerp(a.hold, b.hold, t > 0.9 || t < 0.1 ? s : 0),
  };
}

export function Traveller() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!;
    const leaf = el.firstElementChild as SVGElement;
    const sections = chapters.map((chapter) => document.getElementById(chapter.id)!);
    let x = 0, y = 0, size = 0, flat = 0, turn = 0, hold = 0, vx = 0, vy = 0, time = 0, shown = 0, ready = false;
    const draw = (_: number, delta: number) => {
      const w = window.innerWidth, h = window.innerHeight;
      const dt = Math.min(0.05, delta / 1000);
      const index = Math.max(0, sections.findIndex((section) => section.getBoundingClientRect().bottom > 0));
      const bounds = sections[index].getBoundingClientRect();
      const travel = bounds.height - h;
      const p = clamp(-bounds.top / travel, 0, 1);
      const leave = clamp((-bounds.top - travel) / h, 0, 1);
      const id = chapters[index].id;
      const stops = route[id];
      const next = sections[index + 1];
      let aim: Pose;
      if (leave > 0 && next) {
        aim = blend(rest(stops[stops.length - 1], w, h, -leave * h), rest(route[chapters[index + 1].id][0], w, h, (1 - leave) * h), leave);
      } else {
        const after = stops.findIndex((stop) => stop.at > p);
        const b = after < 0 ? stops.length - 1 : after;
        const a = after < 0 ? b : Math.max(0, after - 1);
        const span = stops[b].at - stops[a].at;
        aim = blend(rest(stops[a], w, h, -leave * h), rest(stops[b], w, h, -leave * h), span ? (p - stops[a].at) / span : 0);
      }
      time += dt;
      if (!ready) {
        ({ x, y, size, flat, turn, hold } = aim);
        ready = Boolean(spots.bough) || index > 0;
      }
      const inRiver = id === "river" && leave === 0;
      if (!inRiver) leafHeld.current = true;
      else if (p > 0.015 || Math.hypot(aim.x - x, aim.y - y) < 10) leafHeld.current = false;
      const carried = leafHeld.current;
      const follow = carried ? 1 - Math.exp(-dt * (3.1 + aim.hold * 13)) : 1;
      const beforeX = x, beforeY = y;
      x += (aim.x - x) * follow;
      y += (aim.y - y) * follow;
      size += (aim.size - size) * (carried ? 1 - Math.exp(-dt * 5) : 1);
      flat += (aim.flat - flat) * (1 - Math.exp(-dt * 4));
      hold += (aim.hold - hold) * (1 - Math.exp(-dt * 4));
      const settle = 1 - Math.exp(-dt * 6);
      vx += (clamp((x - beforeX) / Math.max(dt, 0.004), -900, 900) - vx) * settle;
      vy += (clamp((y - beforeY) / Math.max(dt, 0.004), -900, 900) - vy) * settle;
      const speed = Math.min(1, Math.hypot(vx, vy) / 520);
      const loose = 1 - hold;
      const heading = aim.turn * hold + loose * (0.45 + vx * 0.0011 + 0.32 * Math.sin(time * 0.9));
      turn += (heading - turn) * (carried ? 1 - Math.exp(-dt * 7) : 1);
      const sway = loose * (10 + speed * 26);
      const wx = Math.sin(time * 1.15) * sway;
      const wy = Math.cos(time * 1.7) * sway * 0.45;
      const roll = loose * (1 - flat * 0.8) * (0.55 + speed * 0.5) * Math.sin(time * (1.5 + speed * 2.4));
      const pitch = flat * 0.95 + loose * (1 - flat) * 0.6 * Math.sin(time * 1.1 + 1);
      const wanted = carried && ready && !(id === "boat" && (p > 0.985 || leave > 0)) ? 1 : 0;
      shown += (wanted - shown) * (1 - Math.exp(-dt * (wanted ? 9 : 14)));
      el.style.opacity = shown.toFixed(3);
      el.style.visibility = shown < 0.01 ? "hidden" : "visible";
      el.style.transform = `translate3d(${(x + wx).toFixed(2)}px,${(y + wy).toFixed(2)}px,0) scale(${(size / 100).toFixed(4)})`;
      leaf.style.transform = `perspective(420px) rotateX(${pitch.toFixed(3)}rad) rotateZ(${turn.toFixed(3)}rad) rotateY(${roll.toFixed(3)}rad)`;
    };
    gsap.ticker.add(draw);
    return () => {
      gsap.ticker.remove(draw);
      leafHeld.current = false;
    };
  }, []);
  return (
    <div className="tao-leaf" ref={root} aria-hidden="true">
      <svg viewBox="-32 -50 64 100">
        <defs>
          <linearGradient id="tao-leaf-sun" x1=".2" y1="1" x2=".5" y2="0">
            <stop stopColor="#ffae23" /><stop offset="1" stopColor="#ffda49" />
          </linearGradient>
          <linearGradient id="tao-leaf-fire" x1=".5" y1="1" x2=".4" y2="0">
            <stop stopColor="#e04a14" /><stop offset="1" stopColor="#f7963a" />
          </linearGradient>
        </defs>
        <path d="M0 33C-11 29-25 16-24-3C-23-24-9-36-1-49C1-22-1 8 0 33Z" fill="url(#tao-leaf-sun)" />
        <path d="M0 33C12 28 24 14 23-5C21-25 8-36-1-49C1-22-1 8 0 33Z" fill="url(#tao-leaf-fire)" />
        <path d="M-1-46Q2-6 0 33Q1 43 7 49M0 22Q-11 17-19 6M0 9Q-12 3-22-9M0-5Q-10-11-18-22M0-18Q-6-23-12-32M0 22Q11 16 18 5M0 9Q12 2 21-11M0-5Q10-12 17-23M0-18Q5-24 10-32" fill="none" stroke="#ffe795" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
