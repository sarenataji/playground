import { useEffect, useRef } from "react";
import { waterNames } from "../content";
import { paperCanvas, seeded } from "../paper";
import type { SceneProps } from "../stage";
import { calligraphy, illustration, nibAt } from "./nameInk";
import { nameLife } from "./nameLife";
import { spots } from "../spots";
import "./name.css";

const ramp = (v: number) => Math.min(1, Math.max(0, v));

export default function NameScene({ progress, active, reduced, step }: SceneProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const tag = useRef<HTMLButtonElement>(null);
  const turns = useRef<number | null>(null);
  const angle = useRef(0);
  useEffect(() => {
    const el = canvas.current!;
    const button = tag.current!;
    const ctx = el.getContext("2d")!;
    const paper = ctx.createPattern(paperCanvas(420, 6, 1.7), "repeat")!;
    button.style.backgroundImage = `url(${paperCanvas(256, 3, 2).toDataURL()})`;
    const ink = document.createElement("canvas");
    ink.width = ink.height = 1000;
    const pen = ink.getContext("2d")!;
    pen.scale(2, 2);
    const writeGlyph = calligraphy(pen);
    const life = reduced ? null : nameLife(ctx);
    const stories = [0, 1, 2].map(illustration);
    let w = 0,
      h = 0,
      dpr = 1,
      last = -1,
      frame = 0,
      time = 0,
      prev = 0,
      dirty = true;
    const resize = new ResizeObserver(() => {
      w = el.clientWidth;
      h = el.clientHeight;
      dpr = Math.min(devicePixelRatio, 1.75);
      el.width = w * dpr;
      el.height = h * dpr;
      dirty = true;
    });
    resize.observe(el);
    let p = progress.current;
    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - prev) * 0.001);
      prev = now;
      if (!active.current || !w) return;
      p += (progress.current - p) * (reduced ? 1 : 1 - Math.exp(-dt * 14));
      if (Math.abs(p - progress.current) < 0.0001) p = progress.current;
      const target = turns.current ?? Math.round(ramp((p - 0.405) / 0.27) * 5);
      angle.current += (target - angle.current) * (reduced ? 1 : 1 - Math.exp(-dt * 7));
      if (Math.abs(angle.current - target) < 0.0001) angle.current = target;
      const n = Math.round(angle.current);
      const word = waterNames[n % waterNames.length];
      if (button.textContent !== word) {
        button.textContent = word;
        button.setAttribute("aria-label", `Change name, currently ${word}`);
      }
      button.style.transform = `translate(-50%,-50%) rotate(6deg) perspective(500px) rotateY(${(angle.current - n) * 180}deg)`;
      if (!life?.update(dt) && !dirty && p === last && (reduced || p <= 0.35)) return;
      dirty = false;
      if (!reduced) time += dt;
      const mobile = w <= 760;
      const size = Math.min(mobile ? w * 0.89 : w * 0.45, mobile ? h * 0.41 : h * 0.67);
      const cx = mobile ? w * 0.48 : w * 0.278;
      const cy = mobile ? (76 + h * 0.52) / 2 : h * 0.506;
      const scale = size / 500;
      const lift = ramp((p - 0.35) / 0.095);
      const open = ramp((p - 0.675) / 0.1);
      const write = ramp(0.15 + p * 3.15);
      const breadthEnd = 0.22;
      if (lift < 0.12) {
        const nib = nibAt(write);
        const long = size * 0.17;
        spots.ink = {
          x: cx + (nib.x - 250) * scale + Math.sin(0.62) * long * 0.52,
          y: cy + (nib.y - 250) * scale - Math.cos(0.62) * long * 0.52,
          size: long, turn: 0.62, hold: write < 1 ? 1 : 0.5,
        };
      }
      if (last !== p && (last < 0.28 || p < 0.28)) writeGlyph(write);
      last = p;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = 0.32;
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, w, h);
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.translate(-250, -250);
      if (lift < 1) {
        ctx.globalAlpha = 1 - lift;
        if (!lift) {
          ctx.shadowBlur = 3;
          ctx.shadowColor = "#16221d66";
          ctx.drawImage(ink, 0, 0, 500, 500);
          ctx.shadowBlur = 0;
        } else {
          ctx.globalAlpha = (1 - lift) * 0.36;
          ctx.shadowColor = "#274b44";
          ctx.shadowBlur = 20 * lift;
          ctx.drawImage(ink, -30 * lift, 15 * lift, 500 + 60 * lift, 500);
          ctx.shadowBlur = 0;
          ctx.globalAlpha = (1 - lift) ** 1.3;
          for (let y = 0; y < 1000; y += 4) {
            const offset = lift * (35 * Math.sin(y * 0.04) + 60 * Math.sin(y * 0.011) + 14 * Math.cos(y * 2));
            ctx.drawImage(
              ink,
              0,
              y,
              1000,
              4,
              offset - lift * 80,
              y / 2 + lift * 60,
              500 + lift * 160,
              3 + lift * 7,
            );
          }
        }
        life?.bleed(write, lift, time);
        ctx.strokeStyle = "#182b27";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(469, 427);
        ctx.bezierCurveTo(610, 411, 571, 541, 250 + (w - cx) / scale, 515);
        ctx.setLineDash([(ramp((p - 0.28) * 15) * w) / scale, (2 * w) / scale]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      button.style.left = cx + size * 0.21 + "px";
      button.style.top = cy - size * 0.13 + "px";
      button.style.opacity = String(ramp((p - 0.36) * 22) * (1 - open));
      if (!lift) return;
      const random = seeded(941);
      const bend = (y: number) =>
        240 +
        Math.sin(y * 0.017 + 0.54 + 0.15 * Math.cos(y * 0.027)) * (130 - open * 44) -
        3 * Math.max(0, -y - 45) -
        3 * (1 - open) * Math.max(0, y - (mobile ? 462 : 535));
      const drift = 40 + 400 * ramp((p - 0.4) / 0.6);
      spots.ink = {
        x: cx + (bend(drift) - 250) * scale, y: cy + (drift - 250) * scale, size: size * 0.13,
        turn: Math.PI + Math.atan2(bend(drift) - bend(drift + 20), 20), flat: 0.5, hold: 0.45,
      };
      const bank = 0.86;
      const mouth = (h * bank - cy) / scale + 250;
      spots.inkMouth = { x: cx + (bend(mouth) - 250) * scale, y: h * bank, size: 150 * breadthEnd * scale };
      const breadth = 1 - open * 0.82 + Math.sin(lift * Math.PI) * 1.5;
      for (let i = 0; i < 105; i++) {
        const bias = random() - 0.5;
        const wave = random() * 6;
        ctx.globalAlpha = lift * (i < 28 ? 0.055 : 0.16);
        ctx.strokeStyle = i % 3 === 0 ? "#237968" : i % 3 === 1 ? "#172a2b" : "#285667";
        ctx.lineWidth = (i < 28 ? 18 + random() * 48 : random() * 3 + 0.4) * breadth;
        ctx.beginPath();
        for (let j = -30; j <= 155; j++) {
          const y = j * 5 - 60;
          const x =
            bend(y) +
            breadth *
              (bias * (156 + 80 * Math.cos(y * 0.022)) + 7 * Math.sin(y * 0.05 + wave - time) + random() * 3);
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      for (let i = 0; i < 220; i++) {
        const y = random() * 580 - 40;
        const x = bend(y) + breadth * (random() - 0.5) * 260;
        ctx.fillStyle = "#172e2c";
        ctx.globalAlpha = lift * random() * 0.42;
        ctx.beginPath();
        ctx.arc(x, y, random() ** 5 * 4 + 0.45, 0, 7);
        ctx.fill();
      }
      life?.river(bend, lift, open);
      stories.forEach((art, i) => {
        const fade = ramp((p - 0.68 - i * 0.087) / 0.084);
        if (!fade) return;
        ctx.globalAlpha = fade;
        ctx.drawImage(art, i === 1 ? 205 : -6, -40 + i * 171 + 20 * (1 - fade), 280, 215);
      });
    }
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
    };
  }, [active, progress, reduced]);
  return (
    <>
      <canvas ref={canvas} className="name-canvas" aria-hidden="true" />
      <button
        ref={tag}
        type="button"
        className="name-tag"
        hidden={step !== 1}
        onClick={() => {
          turns.current = (turns.current ?? Math.round(angle.current)) + 1;
        }}
      />
    </>
  );
}
