import * as T from "three";
import { seeded } from "../paper";
import { stillFor } from "../still";
import { ease, group, type Cut } from "./gatePaper";

export function boatLife(landscape: T.Group, cut: Cut) {
  const random = seeded(173);
  const sky = cut(landscape, "M-1500 -1100H1500V45H-1500Z", "#54496c", -380, 0);
  const stars = Array.from({ length: 3 }, (_, i) => {
    let points = "";
    for (let j = 0; j < 13; j++) {
      const x = random() * 970 - 485,
        y = -92 - random() * 357;
      const r = 1.5 + random() * 2.9;
      points += `M${x} ${y - r}l${r * 0.32} ${r * 0.75} ${r * 0.5} ${r * 0.25} -${r * 0.55} ${r * 0.21} -${r * 0.27} ${r} -${r * 0.26} -${r} -${r * 0.55} -${r * 0.21} ${r * 0.53} -${r * 0.25}Z `;
    }
    return cut(landscape, points, "#fff5cb", -365 + i, 0);
  });
  const lamps = [5, 6.7, 10, 11.8].map((delay, i) => {
    const raft = group(landscape, 0, 0, -45, i < 2 ? 0.88 : 0.61);
    const lamp = group(raft);
    const base = cut(lamp, "M-33 -7L-23 2H22L33 -7Z", "#c25d38", 3, 0);
    const shade = cut(lamp, "M-21 -7L-24 -51L7 -55L23 -49L20 -7Z", "#ffbc63", 0, 0);
    const fold = cut(lamp, "M7 -55L23 -49L20 -7H6Z", "#e38046", 1, 0);
    const light = cut(lamp, "M-21 -49L5 -52V-9H-18Z", "#fff2ae", 2, 0);
    light.material.emissive.set("#804317");
    const flame = cut(lamp, "M-8 -14Q-17 -19 -6 -34Q-6 -27 -2 -23Q2 -16 -8 -14", "#fffde2", 3, 0);
    const reflection = cut(
      raft,
      "M-31 9Q0 5 34 10Q-3 14 -31 9M-18 19L24 16L7 21ZM-27 29Q-3 24 18 28L-5 31ZM-9 37L26 36L4 40ZM-15 50L9 48L1 52Z",
      "#ffbf72",
      0,
      0,
    );
    return { raft, lamp, reflection, paper: [base, shade, fold, light, flame], delay, amount: 0 };
  });
  for (const mesh of [sky, ...stars, ...lamps.flatMap((l) => [...l.paper, l.reflection])]) {
    mesh.material.transparent = true;
    mesh.material.depthWrite = false;
    mesh.material.opacity = 0;
    mesh.renderOrder = mesh.position.z;
  }
  return (time: number, dt: number, mobile: boolean) => {
    const still = stillFor();
    const fade = (value: number, delay: number) =>
      T.MathUtils.damp(value, still > delay ? 1 : 0, still > delay ? 1.4 : 3.8, dt);
    sky.material.opacity = 0.48 * fade(sky.material.opacity / 0.48, 2.4);
    sky.visible = sky.material.opacity > 0.001;
    stars.forEach((star, i) => {
      star.material.opacity = fade(star.material.opacity, 3.4 + i * 1.1);
      star.visible = star.material.opacity > 0.001;
    });
    lamps.forEach((l, i) => {
      l.amount = fade(l.amount, l.delay);
      l.raft.visible = l.amount > 0.001;
      if (!l.raft.visible) return;
      const phase = time * 0.32 + i * 2;
      const x = (mobile ? 274 : 262) + (i >= 2 ? (mobile ? 13 : 44) : 0) + 10 * Math.sin(phase);
      l.raft.position.x = (i % 2 ? -1 : 1) * x;
      l.raft.position.y = (i >= 2 ? 164 : 254) + 9 * Math.cos(phase);
      l.lamp.position.y = -31 * (1 - l.amount);
      l.lamp.rotation.z = 0.035 * Math.sin(phase * 4);
      l.paper.forEach((mesh) => (mesh.material.opacity = l.amount));
      l.reflection.material.opacity = 0.82 * ease(l.amount, 0.56, 1);
      l.reflection.scale.set(1 + 0.13 * Math.cos(time * 2 + i), 0.9 + 0.15 * Math.sin(time * 3 + i), 1);
    });
  };
}
