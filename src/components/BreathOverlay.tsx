import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { prefersReducedMotion } from "@/lib/motion";

// Three slow breaths, reachable from anywhere. Exhales are longer than inhales on purpose.
const IN = 4000;
const OUT = 6000;
const BREATHS = 3;

let open = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());
export const openBreath = () => { open = true; emit(); };
const closeBreath = () => { open = false; emit(); };

export function BreathOverlay() {
  const isOpen = useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, () => open, () => false);
  return isOpen ? <Breaths /> : null;
}

function Breaths() {
  const [breath, setBreath] = useState(0);
  const [phase, setPhase] = useState<"in" | "out" | "done">("in");
  const dialog = useRef<HTMLDivElement>(null);
  const previous = useRef<Element | null>(null);

  useEffect(() => {
    previous.current = document.activeElement;
    dialog.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeBreath(); };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      (previous.current as HTMLElement | null)?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (phase === "done") return;
    const timer = window.setTimeout(() => {
      if (phase === "in") setPhase("out");
      else if (breath + 1 >= BREATHS) setPhase("done");
      else { setBreath(breath + 1); setPhase("in"); }
    }, phase === "in" ? IN : OUT);
    return () => window.clearTimeout(timer);
  }, [phase, breath]);

  const still = prefersReducedMotion();
  return (
    <div className={`breath-overlay is-${phase}${still ? " is-still" : ""}`} role="dialog" aria-modal="true" aria-label="Three breaths" ref={dialog} tabIndex={-1}
      onClick={(e) => { if (e.target === e.currentTarget && phase === "done") closeBreath(); }}>
      <div className="breath-overlay-orb" aria-hidden="true"><i /><i /><i /></div>
      <p className="breath-overlay-word" aria-live="polite">
        {phase === "in" ? "Breathe in" : phase === "out" ? "And out, slowly" : "That’s all."}
      </p>
      <p className="breath-overlay-count">
        {phase === "done" ? "Nothing else is needed. Carry on whenever you’re ready." : `${breath + 1} of ${BREATHS}`}
      </p>
      <div className="breath-overlay-dots" aria-hidden="true">
        {Array.from({ length: BREATHS }, (_, i) => <span key={i} className={i < breath || phase === "done" ? "is-done" : i === breath ? "is-now" : ""} />)}
      </div>
      <button type="button" className="breath-overlay-close" onClick={closeBreath}>
        {phase === "done" ? "Return" : "Stop here"}
      </button>
    </div>
  );
}
