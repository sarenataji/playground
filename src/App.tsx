import { lazy, Suspense, useCallback, useEffect, useState, type ComponentType, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Gate } from "./components/Gate";
import { Nav } from "./components/Nav";
import { Atmosphere } from "./components/Atmosphere";
import { InkLayer } from "./components/InkLayer";
import { BreathOverlay } from "./components/BreathOverlay";
import { Welcome } from "./pages/Welcome";
import { RoomPage } from "./pages/RoomPage";
import { bindPointer } from "./lib/pointer";
import { prefersReducedMotion } from "./lib/motion";
import { handleNavClick, usePath } from "./lib/path";
import { roomByPath } from "./lib/rooms";
import { applyTheme } from "./lib/theme";
import { recordVisit } from "./lib/memory";
import { resumeSoundOnGesture, setSoundRoom } from "./lib/sound";
import "./components/companions.css";

gsap.registerPlugin(ScrollTrigger);

const named = <K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) =>
  () => load().then((m) => ({ default: m[name] }));

// Only the front door loads up front. Every room arrives when it is visited (or hovered).
const roomModules = {
  "/playground": named(() => import("./pages/OriginalHome"), "OriginalHome"),
  "/rooms": named(() => import("./pages/Home"), "Home"),
  "/feelings": named(() => import("./components/FeelingFinder"), "FeelingFinder"),
  "/leave-a-note": named(() => import("./pages/LeaveNote"), "LeaveNote"),
  "/my-notes": named(() => import("./pages/NoteWall"), "NoteWall"),
  "/practice": named(() => import("./pages/practice/Practice"), "Practice"),
  "/practice/layers": named(() => import("./pages/practice/Layers"), "Layers"),
  "/practice/gap": named(() => import("./pages/practice/Gap"), "Gap"),
  "/practice/inner-weather": named(() => import("./pages/practice/InnerWeather"), "InnerWeather"),
  "/practice/soften": named(() => import("./pages/practice/Soften"), "Soften"),
  "/practice/be": named(() => import("./pages/practice/Be"), "Be"),
  "/practice/patterns": named(() => import("./pages/practice/Patterns"), "Patterns"),
  "/practice/direction": named(() => import("./pages/practice/Direction"), "Direction"),
  "/witness": named(() => import("./pages/Witness"), "Witness"),
  "/tao": named(() => import("./pages/tao/Tao"), "Tao"),
  "/breathe": named(() => import("./components/Breath"), "Breath"),
  "/dawn": named(() => import("./components/Dawn"), "Dawn"),
  "/pond": named(() => import("./components/Pond"), "Pond"),
  "/bloom": named(() => import("./components/Bloom"), "Bloom"),
  "/hum": named(() => import("./components/Hum"), "Hum"),
  "/release": named(() => import("./components/Shatter"), "Shatter"),
  "/letters": named(() => import("./components/GravityType"), "GravityType"),
  "/weather": named(() => import("./components/Magnets"), "Magnets"),
  "/walk": named(() => import("./components/Corridor"), "Corridor"),
  "/hold": named(() => import("./components/Studies"), "Studies"),
  "/return": named(() => import("./components/Springs"), "Springs"),
  "/depth": named(() => import("./components/Tunnel"), "Tunnel"),
  "/ink": named(() => import("./components/InkTable"), "InkTable"),
  "/company": named(() => import("./components/Arena"), "Arena"),
};
type RoutePath = keyof typeof roomModules;
const lazyRooms = Object.fromEntries(
  Object.entries(roomModules).map(([path, load]) => [path, lazy(load)]),
) as Record<RoutePath, ReturnType<typeof lazy>>;

// These pages bring their own layout; the rest sit inside a shared room frame.
const fullPages = new Set<string>(["/playground", "/rooms", "/leave-a-note", "/my-notes", "/witness", "/tao"]);

function RouteReady({ children, path }: { children: ReactNode; path: string }) {
  useEffect(() => {
    // Lazy content must be measured after it mounts, not while its import is pending.
    const frame = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      // These rooms signal when their asynchronous canvas is ready.
      if (path !== "/witness" && path !== "/weather") {
        window.dispatchEvent(new CustomEvent("journey:ready", { detail: path }));
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [path]);
  return children;
}

function RouteBody({ path }: { path: string }) {
  const Room = lazyRooms[path as RoutePath];
  if (!Room) return <Welcome />;
  if (path === "/feelings") return <main><Room /></main>;
  if (path.startsWith("/practice") || fullPages.has(path)) return <Room />;
  return <RoomPage><Room /></RoomPage>;
}

export default function App() {
  const path = usePath();
  const room = roomByPath(path);
  const notesPage = path === "/leave-a-note" || path === "/my-notes";
  const [open, setOpen] = useState(() => {
    if (typeof window === "undefined") return false;
    if (prefersReducedMotion()) return true;
    return sessionStorage.getItem("sarena-open") === "1";
  });

  const unlock = useCallback(() => {
    sessionStorage.setItem("sarena-open", "1");
    setOpen(true);
  }, []);

  useEffect(() => bindPointer(), []);
  useEffect(() => resumeSoundOnGesture(), []);

  useEffect(() => {
    // Warm a room on navigation intent without downloading every room in advance.
    const preload = (event: Event) => {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      const href = link?.getAttribute("href");
      if (!href) return;
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const load = roomModules[url.pathname as keyof typeof roomModules];
      if (load) void load().catch(() => { /* Navigation can retry a failed preload. */ });
    };
    document.addEventListener("pointerover", preload);
    document.addEventListener("focusin", preload);
    return () => {
      document.removeEventListener("pointerover", preload);
      document.removeEventListener("focusin", preload);
    };
  }, []);

  useEffect(() => {
    applyTheme(room);
    setSoundRoom(room.id);
    if (path === room.path) recordVisit(room.id);
    if (notesPage) document.title = path === "/my-notes" ? "Your little collection · Sarena" : "Leave a little something · Sarena";
  }, [room, notesPage, path]);

  useEffect(() => {
    if (!open && !notesPage) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }

    window.scrollTo(0, 0);

    if (prefersReducedMotion() || notesPage) {
      document.body.style.overflow = "";
      const onClick = handleNavClick;
      document.addEventListener("click", onClick);
      return () => document.removeEventListener("click", onClick);
    }

    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.09,
    });
    lenis.on("scroll", ScrollTrigger.update);
    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);
    document.body.style.overflow = "";

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      const href = a?.getAttribute("href");
      if (href?.startsWith("#")) {
        e.preventDefault();
        lenis.scrollTo(href, { offset: -12 });
        return;
      }
      handleNavClick(e);
    };
    document.addEventListener("click", onClick);

    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(onTick);
      lenis.destroy();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [open, path, notesPage]);

  return (
    <>
      {!open && !notesPage && <Gate onUnlock={unlock} />}
      <div
        className={`site${open || notesPage ? " is-open" : ""}${room.invert ? " is-invert" : ""}${
          path === "/playground" ? " is-scroll-home" : ""
        }`}
      >
        {!notesPage && path !== "/" && path !== "/playground" && path !== "/tao" && room.id !== "home" && <Atmosphere />}
        {!notesPage && path !== "/witness" && <Nav />}
        <Suspense fallback={<main className="page" style={{ minHeight: "100svh" }} aria-busy="true"><p role="status" className="lede">Opening the room…</p></main>}>
          <RouteReady key={path} path={path}><RouteBody path={path} /></RouteReady>
        </Suspense>
      </div>
      <InkLayer active={open && !notesPage} />
      <BreathOverlay />
    </>
  );
}
