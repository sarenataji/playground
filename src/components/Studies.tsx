import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

const studies = [
  {
    n: "01",
    title: "A worry",
    tag: "Carrying",
    body: "Something you keep turning over.",
    open: "You can hold this without solving it right now. It will still be here if you need it.",
  },
  {
    n: "02",
    title: "A list",
    tag: "Doing",
    body: "Everything that still needs doing.",
    open: "The list can wait for one breath. Nothing on it is asking you to be finished.",
  },
  {
    n: "03",
    title: "A hurt",
    tag: "Tender",
    body: "Something that touched a soft place.",
    open: "Something tender is here. It is allowed to take its time. You do not have to explain it.",
  },
  {
    n: "04",
    title: "A hope",
    tag: "Wanting",
    body: "Something you would love to be true.",
    open: "Let it be small and real. Hoping is a way of caring about your life.",
  },
];

export function Studies() {
  const root = useRef<HTMLElement>(null);
  const [held, setHeld] = useState<string | null>(null);
  const holdRef = useRef(0);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !root.current) return;
      gsap.from(".study", {
        clipPath: "inset(12% 8% 12% 8% round 40% 40% 40% 40%)",
        opacity: 0.4,
        stagger: 0.1,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 70%" },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="studies" id="studies">
      <div className="section-head">
        <p className="kicker">Things you might be carrying</p>
        <h2 className="display">Hold one until it opens.</h2>
        <p className="lede">Press and hold whatever feels closest. Nothing gets fixed here. It just gets a little room.</p>
      </div>
      <div className="study-grid">
        {studies.map((s) => (
          <button
            type="button"
            key={s.n}
            className={`study${held === s.n ? " is-open" : ""}`}
            aria-pressed={held === s.n}
            onPointerDown={() => {
              window.clearTimeout(holdRef.current);
              holdRef.current = window.setTimeout(() => setHeld(s.n), 420);
            }}
            onPointerUp={() => window.clearTimeout(holdRef.current)}
            onPointerLeave={() => window.clearTimeout(holdRef.current)}
            onClick={() => setHeld(held === s.n ? null : s.n)}
          >
            <span className="study-head">
              <span>{s.n}</span>
              <span className="study-tag">{s.tag}</span>
            </span>
            <span className="study-title">{s.title}</span>
            <span className="study-body" aria-live="polite">{held === s.n ? s.open : s.body}</span>
            <i className="study-blob" />
          </button>
        ))}
      </div>
    </section>
  );
}
