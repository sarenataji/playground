import { MathUtils } from "three";
import { stillFor } from "../still";

const ease = MathUtils.smoothstep;

export function settleLife(bowl: HTMLElement, fish: SVGGElement) {
  const small = fish.cloneNode(true) as SVGGElement;
  small.removeAttribute("class");
  small.setAttribute("transform", "translate(470 320) scale(.53)");
  small.style.opacity = "0";
  fish.before(small);
  const lotus = document.createElementNS("http://www.w3.org/2000/svg", "g");
  lotus.style.opacity = "0";
  lotus.innerHTML = `
    <defs>
      <linearGradient id="lotus-shell" x1=".1" x2=".85" y2=".95">
        <stop stop-color="#bd6360"/><stop offset=".32" stop-color="#f4b19b"/>
        <stop offset=".61" stop-color="#fff7d8"/><stop offset="1" stop-color="#cf8575"/>
      </linearGradient>
      <clipPath id="lotus-surface"><path d="M-140 -170H140V0Q0 25 -140 0Z"/></clipPath>
    </defs>
    <ellipse cy="5" rx="110" ry="14" fill="#235852" opacity=".25"/>
    <path d="M-123 1Q-109 18 4 17T128 0M-84 20Q3 29 77 19" fill="none" stroke="#fff4ca" stroke-width="2"/>
    <g clip-path="url(#lotus-surface)">
      <g>
        <path d="M-6 26Q2 7 -3 -24L5 -24Q11 3 1 26" fill="#34745b"/>
        <g transform="translate(0 -9)">
          ${[0, -1, 1, -2, 2, -3, 3, -4, 4]
            .map(
              (n) => `
            <g>
              <path d="M0 0C-28 -10 -35 -44 0 -${94 - Math.abs(n) * 3}C34 -46 28 -12 0 0Z"
                fill="url(#lotus-shell)" stroke="#ffeac2" stroke-width="1.6"/>
              <path d="M0 -4Q-16 -34 -1 -71Q-11 -31 0 -4" fill="#fffbe6"/>
            </g>`,
            )
            .join("")}
          <path d="M-47 -18Q-23 -16 0 -3Q23 -16 47 -18Q12 17 0 6Q-12 17 -47 -18" fill="url(#settle-jade)" stroke="#a6c797"/>
        </g>
      </g>
    </g>`;
  bowl.querySelector("svg:last-of-type")!.append(lotus);
  const stem = lotus.querySelector("[clip-path] > g")!;
  const petals = stem.querySelectorAll("[transform] > g");
  let rise = 0,
    bloom = 0,
    companion = 0;
  return {
    update(p: number, mud: number, t: number, dt: number) {
      const still = stillFor();
      const clear = p >= 0.36 && mud < 0.18;
      const open = clear && still > 4.8;
      bloom = MathUtils.damp(bloom, open && rise > 0.87 ? 1 : 0, open ? 0.85 : 5, dt);
      rise = MathUtils.damp(rise, open || bloom > 0.2 ? 1 : 0, 3.6, dt);
      companion = MathUtils.damp(companion, clear && still > 10 ? 1 : 0, 3.2, dt);
      small.style.opacity = String(companion);
      if (companion > 0.001) {
        small.setAttribute(
          "transform",
          `translate(${470 + 91 * Math.cos(t * 0.37 - 0.45) + 90 * (1 - companion)} ${320 + 14 * Math.sin(t * 0.61)}) rotate(${7 * Math.sin(t * 0.68)}) scale(.53)`,
        );
      }
      lotus.style.opacity = String(rise);
      if (rise < 0.001) return;
      lotus.setAttribute("transform", `translate(258 ${155 + 2 * Math.sin(t * 1.6)})`);
      stem.setAttribute("transform", `translate(0 ${101 * (1 - rise)})`);
      petals.forEach((petal, i) => {
        const n = Math.ceil(i / 2);
        const spread = ease(bloom, 0.64 - 0.16 * n + i * 0.009, 1 - 0.12 * n + i * 0.003);
        petal.setAttribute(
          "transform",
          `rotate(${(i % 2 ? -1 : 1) * n * (2 + 18 * spread)}) scale(${0.72 + 0.28 * spread} 1)`,
        );
      });
    },
    dispose() {
      small.remove();
      lotus.remove();
    },
  };
}
