import { useEffect, useRef, useState } from "react";
import { usePath } from "@/lib/path";
import { roomByPath } from "@/lib/rooms";
import { families, familyRooms } from "@/lib/families";
import { toggleSound, useSoundOn } from "@/lib/sound";
import { openBreath } from "./BreathOverlay";
import { MapOverlay } from "./MapOverlay";
import "./liquid-nav.css";

export function Nav() {
  const path = usePath();
  const [expanded, setExpanded] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const tools = useRef<HTMLDivElement>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const soundOn = useSoundOn();

  useEffect(() => {
    setMapOpen(false);
    setExpanded(false);
  }, [path]);

  useEffect(() => {
    if (!expanded) return;
    const startY = window.scrollY;
    const onOutside = (event: PointerEvent) => {
      if (!panel.current?.contains(event.target as Node)) setExpanded(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setExpanded(false);
        toggle.current?.focus();
      }
    };
    const onScroll = () => {
      if (Math.abs(window.scrollY - startY) > 35) {
        if (panel.current?.contains(document.activeElement)) toggle.current?.focus({ preventScroll: true });
        setExpanded(false);
      }
    };
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, [expanded]);

  useEffect(() => {
    let frame = 0;
    const updateContrast = () => {
      frame = 0;
      const button = toggle.current;
      if (!button) return;
      let dark = roomByPath(path).invert;
      const bounds = button.getBoundingClientRect();
      const y = bounds.top + bounds.height / 2;
      const entrance = document.querySelector('.windows-threshold');
      const exit = document.querySelector('.windows-end');
      if (entrance && exit) {
        const start = entrance.getBoundingClientRect();
        const end = exit.getBoundingClientRect();
        dark = y > start.top + start.height * .54 && y < end.top + end.height * .46;
      }
      // Dark bands inside light pages (and the reverse) mark themselves with data-nav-tone.
      document.querySelectorAll<HTMLElement>("[data-nav-tone]").forEach((band) => {
        const r = band.getBoundingClientRect();
        if (y > r.top && y < r.bottom) dark = band.dataset.navTone === "dark";
      });
      for (const el of [panel.current, tools.current]) {
        el?.style.setProperty('--signature-ink', dark ? '#edf4eb' : '#263e3d');
        el?.style.setProperty('--signature-glass', dark ? '#14201f8a' : '#ffffff9e');
        el?.style.setProperty('--signature-edge', dark ? '#ffffff1f' : '#ffffffe0');
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(updateContrast); };
    updateContrast();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('journey:ready', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('journey:ready', schedule);
    };
  }, [path]);

  const current = (href: string) => path === href || (href === "/practice" && path.startsWith("/practice/"));

  return (
    <>
      <div className="liquid-nav-space" aria-hidden="true" />
      <header ref={panel} className={`liquid-nav${expanded ? " is-expanded" : ""}`}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false); }}>
        <button ref={toggle} type="button" className="liquid-nav-toggle" aria-expanded={expanded}
          aria-controls="sarena-navigation" aria-label={expanded ? "Close navigation" : "Sarena — open navigation"}
          onClick={() => setExpanded(value => !value)}>
          <span>Sarena</span><i aria-hidden="true"><b /><b /></i>
        </button>
        <div className="liquid-nav-reveal" inert={!expanded}>
          <nav id="sarena-navigation" aria-label="Main navigation" aria-hidden={!expanded}>
            <div className="liquid-nav-top">
              <a href="/" aria-current={path === "/" ? "page" : undefined}>Home</a>
              <a href="/rooms" aria-current={path === "/rooms" ? "page" : undefined}>All rooms</a>
              <a href="/leave-a-note">Leave a note</a>
              <button type="button" className="liquid-nav-map" onClick={() => { setExpanded(false); setMapOpen(true); }}>Room map <span>↗</span></button>
            </div>
            <div className="liquid-nav-families">
              {families.map((family) => (
                <div key={family.id} className="liquid-nav-family" style={{ ["--family" as string]: family.color }}>
                  <p><i aria-hidden="true" />{family.name}<small>{family.promise}</small></p>
                  <div className="liquid-nav-links">
                    {familyRooms(family).filter((room) => !room.path.startsWith("/practice/")).map((room) => (
                      <a key={room.id} href={room.path} aria-current={current(room.path) ? "page" : undefined}>{room.name}</a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </nav>
        </div>
      </header>
      <div ref={tools} className="nav-tools">
        <button type="button" className="nav-tool nav-breath" onClick={openBreath} aria-label="Take three breaths">
          <i aria-hidden="true" /><span>Breathe</span>
        </button>
        <button type="button" className={`nav-tool nav-sound${soundOn ? " is-on" : ""}`} onClick={toggleSound}
          aria-pressed={soundOn} aria-label={soundOn ? "Turn ambient sound off" : "Turn ambient sound on"}>
          <svg viewBox="0 0 20 14" aria-hidden="true">{[2, 6, 10, 14, 18].map((x, i) => <line key={x} x1={x} x2={x} y1={7 - [2, 4, 6, 4, 2][i]} y2={7 + [2, 4, 6, 4, 2][i]} style={{ animationDelay: `${i * -0.23}s` }} />)}</svg>
          <span>{soundOn ? "Sound on" : "Sound"}</span>
        </button>
      </div>
      <MapOverlay open={mapOpen} onClose={() => setMapOpen(false)} />
    </>
  );
}
