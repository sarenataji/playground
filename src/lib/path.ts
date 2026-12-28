import { startTransition, useEffect, useState } from "react";

let current = typeof window === "undefined" ? "/" : window.location.pathname;
const listeners = new Set<() => void>();

function sync() {
  window.dispatchEvent(new Event("journey:start"));
  current = window.location.pathname.replace(/\/+$/, "") || "/";
  listeners.forEach((fn) => fn());
}

let leaving = 0;

export function go(to: string) {
  const next = to.replace(/\/+$/, "") || "/";
  if (next === current) return;
  const root = document.documentElement;
  const navigate = () => {
    // Lift the veil when the destination says it is ready, so the old room never flashes back.
    const lift = () => {
      window.removeEventListener("journey:ready", lift);
      window.clearTimeout(fallback);
      requestAnimationFrame(() => root.classList.remove("is-leaving"));
    };
    const fallback = window.setTimeout(lift, 1500);
    window.addEventListener("journey:ready", lift);
    window.history.pushState({}, "", next);
    sync();
  };
  window.clearTimeout(leaving);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !document.querySelector(".site.is-open")) {
    navigate();
    return;
  }
  root.classList.add("is-leaving");
  leaving = window.setTimeout(navigate, 260);
}

export function usePath() {
  const [path, setPath] = useState(current);

  useEffect(() => {
    const onChange = () => {
      // Keep the current room visible until the destination's code is ready.
      startTransition(() => setPath(window.location.pathname.replace(/\/+$/, "") || "/"));
    };
    listeners.add(onChange);
    window.addEventListener("popstate", sync);
    onChange();
    return () => {
      listeners.delete(onChange);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  return path;
}

export function handleNavClick(e: MouseEvent) {
  const a = (e.target as HTMLElement | null)?.closest?.("a");
  if (!a) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  const href = a.getAttribute("href");
  if (!href || href.startsWith("http") || href.startsWith("mailto:")) return;
  if (href.startsWith("#")) return;
  const url = new URL(href, window.location.origin);
  if (url.origin !== window.location.origin) return;
  e.preventDefault();
  go(url.pathname);
}
