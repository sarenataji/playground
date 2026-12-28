import { useEffect, useRef } from "react";
import * as T from "three";
import type { SceneProps } from "../stage";
import { riverWorld } from "./riverWater";
import { riverLife } from "./riverLife";
import { leafHeld, spots } from "../spots";
import "./river.css";

const ease = T.MathUtils.smoothstep;
const mix = T.MathUtils.lerp;

function Cook() {
  return (
    <svg className="river-cook" viewBox="-300 -330 600 660" aria-hidden="true">
      <defs>
        <filter id="river-fiber">
          <feTurbulence baseFrequency=".55" numOctaves="3" stitchTiles="stitch" />
        </filter>
      </defs>
      <path
        fill="#f1e4bd"
        d="M-272-303L-105-310 20-306 235-320 283-286 278 87 285 296 41 313-188 306-286 312-281 40Z"
      />
      {[-1, 1].map((side, i) => (
        <g key={side} data-piece="">
          <g transform={i ? "rotate(180)" : ""}>
            <path fill="#183e39" d="M0-207C-165-203-243-84-204 49Q-110 7 0 0C81-82-80-118 0-207" />
            <path fill="#327561" d="M0 5Q-110 12-202 54C-171 175-54 212 0 207C80 118-81 82 0 5" />
            {Array.from({ length: 14 }, (_, j) => (
              <path
                key={j}
                d={`M${-12 - j * 10} ${-183 + j * 5} q-53 75 0 132 t0 188`}
                fill="none"
                stroke="#efc67d"
                opacity=".48"
                strokeWidth={j % 3 === 0 ? 2 : 1}
              />
            ))}
          </g>
        </g>
      ))}
      <g data-knife="">
        <path d="M-9-144Q7-153 11-145L8-78H-9Z" fill="#ac3a20" />
        <path d="M-12-86H12V-76H-12Z" fill="#cd9145" />
        <path d="M-6-76L22-76Q20-18-4 0Z" fill="#263934" />
        <path d="M17-76Q17-27-4 0Q20-18 22-76Z" fill="#fffaf0" />
      </g>
      <rect
        x="-270"
        y="-295"
        width="540"
        height="590"
        filter="url(#river-fiber)"
        opacity=".23"
        style={{ mixBlendMode: "multiply" }}
      />
    </svg>
  );
}

export default function RiverScene({ progress, active, reduced, step }: SceneProps) {
  const root = useRef<HTMLDivElement>(null);
  const pushing = useRef(false);
  const pushUntil = useRef(0);
  useEffect(() => {
    const el = root.current!;
    const canvas = el.querySelector("canvas")!;
    const target = el.querySelector<HTMLElement>(".river-target")!;
    const cook = el.querySelector<SVGSVGElement>("svg")!;
    const pieces = cook.querySelectorAll("[data-piece]");
    const knife = cook.querySelector("[data-knife]")!;
    const renderer = new T.WebGLRenderer({ canvas, antialias: true });
    const world = riverWorld();
    const life = reduced ? null : riverLife(world.scene, world.leaf);
    const screen = new T.Vector3();
    const vein = new T.Vector3();
    const camera = new T.PerspectiveCamera(45, 1, 0.1, 115);
    let w = 1,
      h = 1,
      unit = 1,
      cx = 0,
      cy = 0;
    const observer = new ResizeObserver(() => {
      w = el.clientWidth;
      h = el.clientHeight;
      const mobile = w <= 760;
      cx = w * (mobile ? 0.48 : 0.689);
      cy = h * (mobile ? 0.31 : 0.5);
      unit = mobile ? Math.min(w / 7.8, h / 16) : Math.min(w / 14.2, h / 9);
      previous = -1;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
      renderer.setSize(w, h, false);

      target.style.width = target.style.height = Math.max(52, unit * 1.24) + "px";
    });
    observer.observe(el);
    let drag = false,
      grabZ = 0,
      startX = 0,
      startY = 0,
      dx = 0,
      dy = 0;
    const begin = (e: PointerEvent) => {
      drag = true;
      grabZ = z;
      startX = e.clientX;
      startY = e.clientY;
      dx = dy = 0;
      target.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      dx = (e.clientX - startX) / unit;
      dy = (e.clientY - startY) / unit;
    };
    let freed = 0;
    const release = () => {
      if (drag || pushing.current) {
        freed = 1;
        previous = -1;
      }
      drag = pushing.current = false;
      pushUntil.current = 0;
    };
    target.onpointerdown = begin;
    target.onpointermove = move;
    target.onlostpointercapture = release;
    window.addEventListener("blur", release);
    let previous = -1,
      current = 0,
      p = progress.current,
      last = 0,
      t = 0,
      frame = 0,
      strain = 0,
      x = 0,
      z = -2.9,
      held = false;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (!active.current) {
        last = 0;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      const snap = !last || reduced;
      last = now;
      p = mix(p, progress.current, snap ? 1 : 1 - Math.exp(-dt * 15));
      if (progress.current >= 0.36 || progress.current < 0.15) release();
      const pushingNow = drag || pushing.current || now < pushUntil.current;
      if (reduced && previous === p && !drag && held === pushingNow) return;
      previous = p;
      const night = ease(p, 0.83, 0.89);
      const depth = ease(p, 0.535, 0.707) * (1 - night);
      const paper = ease(p, 0.72, 0.756) * (1 - ease(p, 0.875, 0.908));
      const cut = ease(p, 0.75, 0.89);
      cook.style.opacity = String(paper);
      cook.style.transform = `translate(-50%,${-50 + (reduced ? 0 : (1 - paper) * 95)}%) rotate(-3deg)`;
      pieces.forEach((piece, i) =>
        piece.setAttribute("transform", `translate(${(i ? 1 : -1) * (3 + 46 * cut)} 0)`),
      );
      knife.setAttribute(
        "transform",
        `translate(${-24 * Math.sin(cut * Math.PI * 4)} ${-190 + 400 * cut}) rotate(${20 * Math.cos(cut * Math.PI * 4)})`,
      );
      if (!reduced) t += dt;

      if (held && !pushingNow) freed = 1;
      held = pushingNow;
      if (p < 0.13 || p > 0.54 || (pushingNow && !drag)) freed = 0;
      const struggle = ease(p, 0.14, 0.185) * (1 - ease(p, 0.326, 0.36));
      const effort = pushingNow
        ? drag
          ? Math.min(1, 0.12 + Math.hypot(dx, dy) * 0.7)
          : 1
        : struggle * (1 - freed) * 0.68;
      strain = mix(strain, effort, snap ? 1 : 1 - Math.exp(-dt * 9));
      const travel = Math.max(ease(p, 0.35, 0.55), freed * 0.72 * (1 - ease(p, 0.49, 0.55)));
      const route = -3.28 + 2.85 * ease(p, 0, 0.15) + 3.62 * travel - 2.6 * depth;
      const desired = mix(route + 0.14 * Math.sin(t * 1.3), 1.38, night);
      const offset = drag ? grabZ - desired + Math.tanh(dy) * 0.92 : -strain * (1 + 0.21 * Math.sin(t * 5));
      z = mix(z, desired + offset, snap ? 1 : 1 - Math.exp(-dt * (pushingNow ? 4 : 3.3)));
      x = mix(
        x,
        -0.98 * Math.sin(z * 0.97) + (drag ? 0.56 * Math.tanh(dx) : 0),
        snap ? 1 : 1 - Math.exp(-dt * 8),
      );
      const leaf = world.leaf;
      leaf.position.set(x + 0.04 * strain * Math.sin(t * 39), 0, z);
      leaf.rotation.set(
        -strain * 0.61,
        0.65 * Math.cos(z) + 0.13 * Math.sin(t * 1.5) + 0.1 * strain * Math.cos(t * 32),
        strain * 0.55,
      );
      leaf.scale.set(1, 1 + strain * 2.2, 1 - strain * 0.19);
      world.uniforms.leaf.value.set(leaf.position.x, z);
      world.uniforms.force.value = strain;
      world.uniforms.time.value = current += reduced ? 0 : dt * (1 - night * 0.89);
      world.update(depth, night);
      life?.update(p, t, dt, pushingNow);
      const angle = 1.02 - depth * 0.78;

      const distance = 65 - 55 * depth;
      camera.fov = T.MathUtils.radToDeg(2 * Math.atan(h / (2 * unit * distance)));
      camera.setViewOffset(w, h, w * 0.5 - cx, h * 0.5 - cy, w, h);
      camera.position.set(0, Math.sin(angle) * distance, Math.cos(angle) * distance);
      camera.lookAt(0, 0, 0);
      leaf.visible = reduced || !leafHeld.current;
      renderer.render(world.scene, camera);

      leaf.updateMatrixWorld();
      const tip = leaf.localToWorld(vein.set(0.06, 0.05, -0.79)).project(camera);
      const tipX = tip.x * w, tipY = -tip.y * h;
      const heel = leaf.localToWorld(vein.set(0.04, 0.05, 0.79)).project(camera);
      const leanX = (tipX - heel.x * w) / 2, leanY = (tipY + heel.y * h) / 2;
      const projected = screen.copy(leaf.position).project(camera);
      target.style.transform = `translate(-50%,-50%) translate(${((1 + projected.x) * w) / 2}px,${((1 - projected.y) * h) / 2}px)`;
      spots.riverLeaf = {
        x: ((1 + projected.x) * w) / 2,
        y: ((1 - projected.y) * h) / 2,
        size: Math.hypot(leanX, leanY),
        turn: Math.atan2(leanX, -leanY),
        hold: 1,
      };
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("blur", release);
      target.onpointerdown = target.onpointermove = target.onlostpointercapture = null;
      life?.dispose();
      world.dispose();
      renderer.dispose();
    };
  }, [active, progress, reduced]);
  return (
    <div className="river-world" ref={root}>
      <canvas aria-hidden="true" />
      <Cook />
      <div className="river-target" hidden={step !== 1} data-lenis-prevent-touch="" />
      {step === 1 && (
        <button
          type="button"
          className="river-push"
          onClick={(e) => {
            if (e.detail === 0) pushUntil.current = performance.now() + 350;
          }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            pushUntil.current = performance.now() + 350;
            pushing.current = true;
          }}
          onLostPointerCapture={() => {
            pushing.current = false;
          }}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              if (!e.repeat) pushUntil.current = performance.now() + 350;
              pushing.current = true;
            }
          }}
          onKeyUp={(e) => {
            if (e.key === " " || e.key === "Enter") {
              pushing.current = false;
            }
          }}
          onBlur={() => {
            pushing.current = false;
          }}
        >
          Push upstream
        </button>
      )}
    </div>
  );
}
