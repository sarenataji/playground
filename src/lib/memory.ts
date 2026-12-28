import { useSyncExternalStore } from "react";

// Everything stays in this browser. No account, no streaks, no score.
export type Memory = {
  visits: Record<string, number>;
  trail: string[];
  days: string[];
  mood?: string;
  feeling?: string[];
  lastSeen?: string;
};

const KEY = "sarena-memory";
const empty: Memory = { visits: {}, trail: [], days: [] };
const listeners = new Set<() => void>();
let cached: Memory | null = null;

export const today = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

function read(): Memory {
  if (cached) return cached;
  try {
    const raw = localStorage.getItem(KEY);
    cached = raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch {
    cached = empty;
  }
  return cached!;
}

function write(next: Memory) {
  cached = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* Private browsing can refuse storage; memory simply stays for this visit. */
  }
  listeners.forEach((fn) => fn());
}

export function remember(update: (memory: Memory) => Partial<Memory>) {
  const current = read();
  write({ ...current, ...update(current) });
}

export function recordVisit(roomId: string) {
  if (roomId === "home" || roomId === "rooms") return;
  remember((m) => ({
    visits: { ...m.visits, [roomId]: (m.visits[roomId] ?? 0) + 1 },
    trail: [roomId, ...m.trail.filter((id) => id !== roomId)].slice(0, 8),
  }));
}

let arrival: { previous?: string } | null = null;

/** Marks today once per page load and returns the previous visit day, if any. */
export function markArrival() {
  if (arrival) return arrival.previous;
  const m = read();
  const day = today();
  arrival = { previous: m.lastSeen && m.lastSeen !== day ? m.lastSeen : undefined };
  if (m.lastSeen !== day) remember((x) => ({ days: [...x.days.filter((d) => d !== day), day].slice(-60), lastSeen: day }));
  return arrival.previous;
}

export function forget() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* Nothing to remove. */
  }
  cached = empty;
  listeners.forEach((fn) => fn());
}

export function useMemory() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    read,
    () => empty,
  );
}
