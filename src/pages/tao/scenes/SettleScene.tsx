import { useEffect, useRef } from "react";
import { MathUtils } from "three";
import type { SceneProps } from "../stage";
import { paperCanvas } from "../paper";
import { Bowl } from "./settleBowl";
import { settleLife } from "./settleLife";
import { stillFor } from "../still";
import { spots } from "../spots";
import { siltLayer } from "./settleSilt";
import "./settle.css";

export default function SettleScene({ progress, active, reduced }: SceneProps) {
  const bowl = useRef<HTMLDivElement>(null);
  const stir = useRef(() => {});
  useEffect(() => {
    const el = bowl.current!;
    el.style.setProperty("--settle-grain", `url(${paperCanvas(256, 37, 3).toDataURL()})`);
    const fish = el.querySelector<SVGGElement>(".settle-carp")!;
    const life = reduced ? null : settleLife(el, fish);
    const layer = siltLayer(el.querySelector("canvas")!);
    const { clock, mud, hand, impulse } = layer.uniforms;
    let previous = -1,
      last = 0,
      frame = 0,
      p = progress.current,
      cloud = 0,
      idle = 0,
      quiet = 0;
    const disturb = (amount: number, x = 0.5, y = 0.5) => {
      if (!active.current) return;
      cloud = Math.min(1, Math.max(cloud, mud.value) + amount);
      impulse.value = Math.min(1, impulse.value + amount * 2);
      hand.value.set(x, y);
      idle = 0;
    };
    stir.current = () => disturb(1);
    el.onpointermove = (e) => {
      const bounds = el.getBoundingClientRect();
      const x = (e.clientX - bounds.left) / bounds.width,
        y = (e.clientY - bounds.top) / bounds.height;
      if (x < 0.09 || x > 0.91 || y < 0.19 || y > 0.86) return;
      const distance = Math.hypot(e.movementX, e.movementY);
      if (distance) disturb(Math.min(0.25, distance * 0.004), x, 1 - y);
    };
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (!active.current) {
        last = 0;
        return;
      }
      const dt = Math.min(0.06, (now - last) / 1000);
      const snap = !last || reduced;
      last = now;
      p = MathUtils.lerp(p, progress.current, snap ? 1 : 1 - Math.exp(-dt * 10));
      idle += dt;
      if (idle > 0.48) cloud = Math.max(0, cloud - dt * 0.155);
      impulse.value *= Math.exp(-dt * 1.9);
      if (p < 0.36 || progress.current < p - 0.004) quiet = 0;
      else if (!reduced) quiet += dt;
      const thinning = life && p < 0.36 ? 0.15 * MathUtils.smoothstep(stillFor(), 2.5, 7) : 0;
      const level = Math.max(
        cloud,
        (1 - MathUtils.smoothstep(quiet, 0, 6) - thinning) *
          (0.79 + 0.19 * MathUtils.smoothstep(p, 0, 0.22)) *
          (1 - MathUtils.smoothstep(p, 0.33, 0.69)),
      );
      mud.value = MathUtils.lerp(
        mud.value,
        level,
        snap ? 1 : 1 - Math.exp(-dt * (level > mud.value ? 8 : 4)),
      );
      if (!reduced) clock.value += dt;
      const t = clock.value;
      const wide = el.offsetWidth, tall = el.offsetHeight;
      spots.bowl = {
        x: el.offsetLeft + wide * (0.04 + 0.025 * Math.sin(t * 0.31)),
        y: el.offsetTop - tall * (0.285 - 0.004 * Math.sin(t * 1.4)),
        size: wide * 0.125,
        turn: 1.9 + 0.35 * Math.sin(t * 0.23) + impulse.value * 1.4 * Math.sin(t * 3),
        flat: 1,
        hold: 0.75,
      };
      life?.update(p, mud.value, t, dt);
      fish.setAttribute(
        "transform",
        `translate(${375 + 98 * Math.cos(t * 0.37)} ${412 + 27 * Math.sin(t * 0.61)}) rotate(${-8 + 9 * Math.sin(t * 0.7)})`,
      );
      if (reduced) {
        if (previous === level && !layer.resized) return;
        previous = level;
        el.style.setProperty("--settle-alpha", String(mud.value));
        mud.value = 1;
        impulse.value = 0;
        layer.draw();
        mud.value = level;
      } else layer.draw();
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      el.onpointermove = null;
      life?.dispose();
      layer.dispose();
    };
  }, [progress, active, reduced]);
  return (
    <div className="settle-world">
      <div className="settle-bowl" ref={bowl}>
        <Bowl />
      </div>
      <button type="button" onClick={() => stir.current()}>
        Stir
      </button>
    </div>
  );
}
