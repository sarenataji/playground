import { useEffect, useRef } from "react";
import gsap from "gsap";
import { clamp, lerp } from "@/lib/motion";
import { chapters, type ChapterId } from "./content";
import { paperCanvas, seeded } from "./paper";
import { spots } from "./spots";

type Point = { x: number; y: number; width: number };
type Pigments = { from: string; via: string; to: string; light: string };

const smooth = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function curve(points: Point[], steps = 64) {
  const spans = points.length - 1;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * spans;
    const k = Math.min(spans - 1, Math.floor(t));
    const f = t - k;
    const [a, b, c, d] = [points[Math.max(0, k - 1)], points[k], points[k + 1], points[Math.min(spans, k + 2)]];
    const knot = (key: keyof Point) =>
      0.5 * (2 * b[key] + (c[key] - a[key]) * f + (2 * a[key] - 5 * b[key] + 4 * c[key] - d[key]) * f * f + (3 * b[key] - a[key] - 3 * c[key] + d[key]) * f ** 3);
    return { x: knot("x"), y: knot("y"), width: Math.max(1, knot("width")) };
  });
}

const strands = (() => {
  const random = seeded(77);
  return Array.from({ length: 34 }, () => ({ lane: random() * 2 - 1, phase: random() * 6, weight: 0.4 + random() ** 3 * 3, bright: random() > 0.55, dash: 40 + random() * 130 }));
})();

function flow(c: CanvasRenderingContext2D, points: Point[], reach: number, alpha: number, time: number, tones: Pigments) {
  const line = curve(points);
  const count = Math.max(2, Math.round(line.length * reach));
  const shape = line.slice(0, count).map((point, i) => {
    const before = line[Math.max(0, i - 1)], after = line[Math.min(line.length - 1, i + 1)];
    const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
    const nib = reach < 1 ? Math.sqrt(clamp((count - 1 - i) / 9, 0, 1)) : 1;
    const edge = 1 + 0.07 * Math.sin(i * 0.62 - time * 1.4) + 0.04 * Math.sin(i * 1.7 + time);
    return { ...point, nx: -(after.y - before.y) / length, ny: (after.x - before.x) / length, half: (point.width / 2) * nib * edge };
  });
  const first = line[0], last = line[line.length - 1];
  const wash = c.createLinearGradient(first.x, first.y, last.x, last.y);
  wash.addColorStop(0, `${tones.from}00`);
  wash.addColorStop(0.16, tones.from);
  wash.addColorStop(0.5, tones.via);
  wash.addColorStop(0.8, tones.to);
  wash.addColorStop(1, `${tones.to}00`);
  c.globalAlpha = alpha;
  c.fillStyle = wash;
  c.beginPath();
  shape.forEach((s) => c.lineTo(s.x + s.nx * s.half, s.y + s.ny * s.half));
  shape.slice().reverse().forEach((s) => c.lineTo(s.x - s.nx * s.half, s.y - s.ny * s.half));
  c.fill();
  c.lineCap = "round";
  const shine = c.createLinearGradient(first.x, first.y, last.x, last.y);
  shine.addColorStop(0.08, `${tones.light}00`);
  shine.addColorStop(0.3, tones.light);
  shine.addColorStop(0.75, tones.light);
  shine.addColorStop(0.97, `${tones.light}00`);
  strands.forEach(({ lane, phase, weight, bright, dash }) => {
    c.globalAlpha = alpha * (bright ? 0.5 : 0.3);
    c.strokeStyle = bright ? shine : wash;
    c.lineWidth = weight;
    c.setLineDash(bright ? [dash, dash * 1.6] : []);
    c.lineDashOffset = -time * 150 - phase * 60;
    c.beginPath();
    shape.forEach((s, i) => {
      const drift = (lane * (bright ? 0.82 : 1.06) + 0.1 * Math.sin(i * 0.3 + phase - time)) * s.half;
      c.lineTo(s.x + s.nx * drift, s.y + s.ny * drift);
    });
    c.stroke();
  });
  c.setLineDash([]);
  c.globalAlpha = 1;
}

function plate(paint: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const c = canvas.getContext("2d")!;
  c.translate(512, 512);
  c.scale(511, 511);
  c.beginPath();
  c.arc(0, 0, 1, 0, 7);
  c.clip();
  paint(c);
  c.globalCompositeOperation = "multiply";
  c.globalAlpha = 0.8;
  c.drawImage(paperCanvas(768, 12, 1.5), -1, -1, 2, 2);
  return canvas;
}

const heaven = () => plate((c) => {
  const blue = "#1d4a73", gold = "#ffdb95";
  const dot = (x: number, y: number, r: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  };
  c.fillStyle = blue;
  c.fillRect(-1, -1, 2, 2);
  c.fillStyle = gold;
  c.fillRect(0, -1, 1, 2);
  dot(0, -0.5, 0.5, gold);
  dot(0, 0.5, 0.5, blue);
  dot(0, -0.5, 0.108, blue);
  dot(0, 0.5, 0.108, gold);
});

const wheelhead = () => plate((c) => {
  c.fillStyle = "#c98a5a";
  c.fillRect(-1, -1, 2, 2);
  c.strokeStyle = "#733b24";
  c.lineWidth = 0.007;
  [0.46, 0.52, 0.68, 0.71, 0.9, 0.93].forEach((r) => {
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.stroke();
  });
});

const inkToStream: Pigments = { from: "#22393a", via: "#1f5a6d", to: "#4fa9b9", light: "#bfe6e2" };
const potToRiver: Pigments = { from: "#5fae9c", via: "#3c8c7b", to: "#2a7265", light: "#e6f3d0" };
const nightToBowl: Pigments = { from: "#173c55", via: "#3f7f7c", to: "#9cc7b0", light: "#fff0c4" };

export function Passages() {
  const surface = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = surface.current!;
    const c = canvas.getContext("2d")!;
    const section = (id: ChapterId) => document.getElementById(id)!;
    const order = chapters.map((chapter) => section(chapter.id));
    let w = 0, h = 0, time = 0, showing = false;
    let plates: { heaven: HTMLCanvasElement; wheel: HTMLCanvasElement } | undefined;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    const crossings: Partial<Record<ChapterId, (q: number, fade: number) => void>> = {
      mountain: (q, fade) => {
        const tall = w <= 760, mouth = spots.inkMouth;
        const up = -q * h, down = (1 - q) * h;
        flow(c, tall ? [
          { x: w * 0.66, y: h * 0.945 + up, width: 6 },
          { x: w * 0.68, y: h * 0.99 + up, width: 34 },
          { x: w * 0.54, y: h * 0.08 + down, width: 56 },
          { x: w * 0.5, y: h * 0.2 + down, width: 16 },
        ] : [
          { x: mouth?.x ?? w * 0.2, y: (mouth?.y ?? h * 0.78) + up, width: mouth?.size ?? 40 },
          { x: (mouth?.x ?? w * 0.2) + w * 0.03, y: h * 0.97 + up, width: 62 },
          { x: w * 0.53, y: h * 0.045 + down, width: 88 },
          { x: w * 0.7, y: h * 0.14 + down, width: 60 },
          { x: w * 0.705, y: h * 0.3 + down, width: 18 },
        ], smooth(q, 0, 0.62), fade, time, inkToStream);
      },
      vessel: (q) => {
        const from = spots.disc, to = spots.wheel;
        if (!from || !to || q >= 1) return;
        plates ??= { heaven: heaven(), wheel: wheelhead() };
        const go = smooth(q, 0.04, 0.96);
        const dip = w <= 760 ? Math.sin(go * Math.PI) : 0;
        const x = lerp(from.x, to.x, go) + dip * w * 0.2;
        const y = lerp(from.y, to.y + (1 - q) * h, go) - Math.sin(go * Math.PI) * h * 0.16;
        const r = lerp(from.size, to.size, go) * (1 - dip * 0.55);
        const squash = lerp(1, to.flat ?? 0.37, smooth(q, 0.12, 0.92));
        const depth = r * 0.13 * Math.sqrt(1 - squash * squash);
        const angle = -(from.turn ?? 0) + q * q * 9 + time * 0.4 * smooth(q, 0, 0.3);
        const clay = smooth(q, 0.42, 0.9);
        c.save();
        c.translate(x, y);
        c.shadowColor = `rgba(20,22,30,${0.34 * Math.sin(go * Math.PI)})`;
        c.shadowBlur = 40;
        c.shadowOffsetY = 34;
        c.fillStyle = clay > 0.5 ? "#7d3b22" : "#173f5c";
        c.beginPath();
        c.ellipse(0, depth, r * 0.99, r * squash * 0.99, 0, 0, 7);
        c.rect(-r * 0.99, 0, r * 1.98, depth);
        c.fill();
        c.shadowColor = "transparent";
        c.scale(1, squash);
        c.rotate(angle);
        c.drawImage(plates.heaven, -r, -r, 2 * r, 2 * r);
        c.globalAlpha = clay;
        c.drawImage(plates.wheel, -r, -r, 2 * r, 2 * r);
        c.restore();
      },
      river: (q, fade) => {
        const tall = w <= 760, rim = spots.rim;
        const up = -q * h, down = (1 - q) * h;
        flow(c, tall || !rim ? [
          { x: w * 0.62, y: h * 0.945 + up, width: 6 },
          { x: w * 0.6, y: h * 0.99 + up, width: 34 },
          { x: w * 0.46, y: h * 0.07 + down, width: 130 },
          { x: w * 0.48, y: h * 0.22 + down, width: 260 },
        ] : [
          { x: rim.x, y: rim.y + up, width: 10 },
          { x: rim.x + 6, y: rim.y + (h - rim.y) * 0.45 + up, width: 17 },
          { x: rim.x + w * 0.02, y: h * 0.93 + up, width: 44 },
          { x: w * 0.49, y: h * 0.02 + down, width: 96 },
          { x: w * 0.63, y: h * 0.09 + down, width: 150 },
          { x: w * 0.69, y: h * 0.23 + down, width: 190 },
        ], smooth(q, 0, 0.6), fade, time, potToRiver);
      },
      settle: (q, fade) => {
        const tall = w <= 760, bowl = spots.bowl;
        if (!bowl) return;
        const up = -q * h, down = (1 - q) * h;
        flow(c, tall ? [
          { x: w * 0.7, y: h * 0.945 + up, width: 8 },
          { x: w * 0.68, y: h * 0.99 + up, width: 40 },
          { x: w * 0.56, y: h * 0.04 + down, width: 20 },
          { x: w * 0.54, y: bowl.y + down, width: 14 },
        ] : [
          { x: w * 0.69, y: h * 0.72 + up, width: 330 },
          { x: w * 0.6, y: h * 0.92 + up, width: 170 },
          { x: w * 0.4, y: h * 0.02 + down, width: 62 },
          { x: w * 0.34, y: bowl.y * 0.55 + down, width: 26 },
          { x: w * 0.335, y: bowl.y + h * 0.03 + down, width: 20 },
        ], smooth(q, 0, 0.72), fade, time, nightToBowl);
      },
    };
    const draw = (_: number, delta: number) => {
      const index = order.findIndex((el) => el.getBoundingClientRect().bottom > window.innerHeight * 1.0001);
      const id = chapters[index]?.id;
      const cross = id && crossings[id];
      let visible = false;
      if (cross) {
        const bounds = order[index].getBoundingClientRect();
        const q = clamp(1 - bounds.top / h, 0, 1);
        const fade = 1 - smooth(-bounds.top, 0, h * 0.35);
        visible = q > 0.002 && fade > 0;
        if (visible) {
          time += Math.min(0.05, delta / 1000);
          c.clearRect(0, 0, w, h);
          cross(q, fade);
        }
      }
      if (visible !== showing) {
        showing = visible;
        canvas.style.visibility = visible ? "visible" : "hidden";
      }
    };
    gsap.ticker.add(draw);
    return () => {
      gsap.ticker.remove(draw);
      observer.disconnect();
    };
  }, []);
  return <canvas className="tao-passage" ref={surface} aria-hidden="true" />;
}
