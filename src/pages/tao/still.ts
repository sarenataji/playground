import { useEffect } from "react";

let last = performance.now();
const signs = ["pointermove", "pointerdown", "wheel", "touchmove", "keydown", "scroll"] as const;

export const stillFor = () => (performance.now() - last) / 1000;

export function useStillness() {
  useEffect(() => {
    const stir = () => { last = performance.now(); };
    stir();
    signs.forEach((sign) => window.addEventListener(sign, stir, { passive: true }));
    return () => signs.forEach((sign) => window.removeEventListener(sign, stir));
  }, []);
}
