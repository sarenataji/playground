import { useSyncExternalStore } from "react";
import { audio } from "@/lib/chime";

/**
 * Optional ambient bed, generated live: filtered noise for air or water and a slow,
 * quiet chord for warmth. Off until the visitor asks for it, and remembered after that.
 */
type Bed = { noise: "pink" | "brown"; cutoff: number; air: number; chord: number[]; warmth: number; sway: number };

const beds: Record<string, Bed> = {
  calm: { noise: "pink", cutoff: 700, air: 0.05, chord: [130.8, 196, 261.6], warmth: 0.018, sway: 0.05 },
  water: { noise: "pink", cutoff: 1800, air: 0.06, chord: [146.8, 220, 293.7], warmth: 0.012, sway: 0.09 },
  wind: { noise: "pink", cutoff: 420, air: 0.11, chord: [110, 164.8, 220], warmth: 0.01, sway: 0.13 },
  night: { noise: "brown", cutoff: 300, air: 0.07, chord: [98, 146.8, 196, 246.9], warmth: 0.02, sway: 0.03 },
  morning: { noise: "pink", cutoff: 1100, air: 0.035, chord: [174.6, 261.6, 329.6], warmth: 0.016, sway: 0.06 },
  deep: { noise: "brown", cutoff: 180, air: 0.12, chord: [65.4, 98, 130.8], warmth: 0.022, sway: 0.02 },
  play: { noise: "pink", cutoff: 900, air: 0.03, chord: [196, 246.9, 293.7, 392], warmth: 0.012, sway: 0.08 },
  room: { noise: "brown", cutoff: 520, air: 0.05, chord: [123.5, 185, 246.9], warmth: 0.014, sway: 0.04 },
};

const roomBed: Record<string, string> = {
  breathe: "calm", pond: "water", dawn: "morning", hum: "night", depth: "deep", walk: "room",
  weather: "wind", release: "deep", letters: "play", ink: "play", company: "play", return: "calm",
  bloom: "morning", hold: "calm", witness: "room", tao: "water", feelings: "play", practice: "calm",
  be: "deep", "inner-weather": "wind", soften: "calm", patterns: "room", direction: "morning",
  layers: "room", gap: "room",
};

const KEY = "sarena-sound";
const listeners = new Set<() => void>();
let enabled = typeof localStorage !== "undefined" && localStorage.getItem(KEY) === "on";
let currentRoom = "home";
let master: GainNode | null = null;
let active: { stop: (at: number) => void } | null = null;

function noiseBuffer(ctx: AudioContext, kind: Bed["noise"]) {
  const length = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    if (kind === "brown") {
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    } else {
      b0 = 0.99765 * b0 + white * 0.099;
      b1 = 0.963 * b1 + white * 0.2965;
      b2 = 0.57 * b2 + white * 1.0526;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.12;
    }
  }
  return buffer;
}

function startBed(ctx: AudioContext, out: AudioNode, bed: Bed) {
  const now = ctx.currentTime;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(1, now + 2.5);
  gain.connect(out);
  const nodes: AudioScheduledSourceNode[] = [];

  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx, bed.noise);
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = bed.cutoff;
  const air = ctx.createGain();
  air.gain.value = bed.air;
  // The air swells slowly, like breath or surf.
  const swell = ctx.createOscillator();
  swell.frequency.value = bed.sway;
  const swellDepth = ctx.createGain();
  swellDepth.gain.value = bed.air * 0.6;
  swell.connect(swellDepth).connect(air.gain);
  source.connect(filter).connect(air).connect(gain);
  nodes.push(source, swell);

  bed.chord.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = i % 2 ? "triangle" : "sine";
    osc.frequency.value = freq;
    osc.detune.value = (i - 1) * 4;
    const voice = ctx.createGain();
    voice.gain.value = bed.warmth;
    const drift = ctx.createOscillator();
    drift.frequency.value = 0.03 + i * 0.017;
    const driftDepth = ctx.createGain();
    driftDepth.gain.value = bed.warmth * 0.8;
    drift.connect(driftDepth).connect(voice.gain);
    osc.connect(voice).connect(gain);
    nodes.push(osc, drift);
  });

  nodes.forEach((n) => n.start(now));
  return {
    stop(at: number) {
      gain.gain.cancelScheduledValues(at);
      gain.gain.setValueAtTime(gain.gain.value, at);
      gain.gain.linearRampToValueAtTime(0, at + 1.6);
      nodes.forEach((n) => n.stop(at + 1.7));
      window.setTimeout(() => gain.disconnect(), 2000);
    },
  };
}

function play() {
  const ctx = audio();
  if (!ctx) return;
  if (!master) {
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
  }
  active?.stop(ctx.currentTime);
  active = startBed(ctx, master, beds[roomBed[currentRoom] ?? "calm"]);
}

function stop() {
  const ctx = audio();
  if (ctx) active?.stop(ctx.currentTime);
  active = null;
}

export function setSoundRoom(roomId: string) {
  const bed = roomBed[roomId] ?? "calm";
  const changed = (roomBed[currentRoom] ?? "calm") !== bed;
  currentRoom = roomId;
  // Before the first gesture there is nothing playing yet; the gesture starts the right bed.
  if (enabled && changed && active) play();
}

export function toggleSound() {
  enabled = !enabled;
  try {
    localStorage.setItem(KEY, enabled ? "on" : "off");
  } catch {
    /* The choice still applies to this visit. */
  }
  if (enabled) play();
  else stop();
  listeners.forEach((fn) => fn());
}

/** Browsers only allow audio after a gesture, so a remembered "on" resumes on the first touch. */
export function resumeSoundOnGesture() {
  if (!enabled) return () => {};
  const start = () => {
    audio();
    if (enabled && !active) play();
    cleanup();
  };
  const cleanup = () => {
    window.removeEventListener("pointerdown", start);
    window.removeEventListener("keydown", start);
  };
  window.addEventListener("pointerdown", start);
  window.addEventListener("keydown", start);
  return cleanup;
}

export function useSoundOn() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => enabled,
    () => false,
  );
}
