import { rooms, type Room } from "@/lib/rooms";

export type FamilyId = "calm" | "play" | "notice";

export type Family = {
  id: FamilyId;
  name: string;
  promise: string;
  note: string;
  color: string;
  rooms: string[];
};

// Each family answers a different need: settle the body, leave the head, or look inward.
export const families: Family[] = [
  {
    id: "calm",
    name: "Calm",
    promise: "Settle the body",
    note: "Two minutes or less. Nothing to read, nothing to get right.",
    color: "#7fbcae",
    rooms: ["breathe", "pond", "dawn", "hum", "depth", "walk"],
  },
  {
    id: "play",
    name: "Play",
    promise: "Get out of your head",
    note: "Things to touch, drag, and scatter. Your hands lead, the mind follows.",
    color: "#e4a477",
    rooms: ["letters", "weather", "ink", "company", "return", "release", "bloom", "hold"],
  },
  {
    id: "notice",
    name: "Notice",
    promise: "Look a little closer",
    note: "Gentle experiments in seeing thoughts and feelings as they happen.",
    color: "#a99ad6",
    rooms: ["feelings", "witness", "tao", "practice", "layers", "gap", "inner-weather", "patterns", "soften", "direction", "be"],
  },
];

export const familyRooms = (family: Family): Room[] =>
  family.rooms.map((id) => rooms.find((r) => r.id === id)).filter((r): r is Room => !!r);

export const familyOf = (roomId: string) => families.find((f) => f.rooms.includes(roomId));

export type Mood = {
  id: string;
  label: string;
  clue: string;
  color: string;
  reply: string;
  rooms: string[];
};

// The front-door check-in. Suggestions are invitations, not prescriptions.
export const moods: Mood[] = [
  { id: "buzzy", label: "Busy mind", clue: "Too many tabs open", color: "#ba8dff", reply: "Let’s give the thoughts somewhere slower to land.", rooms: ["breathe", "pond", "walk"] },
  { id: "heavy", label: "Heavy", clue: "Low, tired, weighed down", color: "#72b4ff", reply: "No need to lift it all. Start with something soft.", rooms: ["release", "bloom", "dawn"] },
  { id: "restless", label: "Restless", clue: "Want to move, not sure where", color: "#ff9278", reply: "Use your hands for a while. The mind can follow.", rooms: ["letters", "weather", "company"] },
  { id: "okay", label: "Okay, actually", clue: "Fine, a little open", color: "#82dbb3", reply: "A good moment to wander or make something.", rooms: ["ink", "hum", "return"] },
  { id: "curious", label: "Curious", clue: "Want to look inward", color: "#f4c454", reply: "Here’s where noticing starts.", rooms: ["feelings", "witness", "layers"] },
  { id: "unsure", label: "Not sure", clue: "No word for it yet", color: "#f6a9d1", reply: "That’s a fine place to begin. Let’s find a word together.", rooms: ["feelings", "breathe", "pond"] },
];

export const roomById = (id: string) => rooms.find((r) => r.id === id);
