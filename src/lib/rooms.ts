export type Room = {
  path: string;
  id: string;
  name: string;
  verb: string;
  note: string;
  paper: string;
  ink: string;
  dust: string;
  accent: string;
  bloom: string;
  sky: string;
  invert: boolean;
  inkRgb: [number, number, number];
};

export const rooms: Room[] = [
  {
    path: "/",
    id: "home",
    name: "Home",
    verb: "Arrive",
    note: "A clear place to land",
    paper: "#f3eee6",
    ink: "#161412",
    dust: "#8a8175",
    accent: "#c45c26",
    bloom: "#ead9a8",
    sky: "#efe4cc",
    invert: false,
    inkRgb: [0.09, 0.07, 0.05],
  },
  {
    path: "/rooms",
    id: "rooms",
    name: "Rooms",
    verb: "Wander",
    note: "Fourteen rooms, fourteen weathers",
    paper: "#f3f0e8",
    ink: "#1a221c",
    dust: "#7a8478",
    accent: "#5f8a72",
    bloom: "#e8cfc0",
    sky: "#cfe0da",
    invert: false,
    inkRgb: [0.22, 0.32, 0.26],
  },
  {
    path: "/breathe",
    id: "breathe",
    name: "Breathe",
    verb: "Live",
    note: "Match the room’s pulse",
    paper: "#dceee8",
    ink: "#16332c",
    dust: "#5d7a72",
    accent: "#3e8f82",
    bloom: "#b7ddd4",
    sky: "#f4faf7",
    invert: false,
    inkRgb: [0.18, 0.42, 0.36],
  },
  {
    path: "/dawn",
    id: "dawn",
    name: "Dawn",
    verb: "Wake",
    note: "A sky you can move",
    paper: "#f3d5c4",
    ink: "#2a2018",
    dust: "#8a6e60",
    accent: "#e08a4a",
    bloom: "#f0b48a",
    sky: "#7eabc8",
    invert: false,
    inkRgb: [0.82, 0.48, 0.28],
  },
  {
    path: "/pond",
    id: "pond",
    name: "Pond",
    verb: "Still",
    note: "Touch, then let it settle",
    paper: "#c5ddd8",
    ink: "#16332c",
    dust: "#4f736c",
    accent: "#2f6b6a",
    bloom: "#9ec9c0",
    sky: "#e7f3f0",
    invert: false,
    inkRgb: [0.16, 0.38, 0.36],
  },
  {
    path: "/bloom",
    id: "bloom",
    name: "Bloom",
    verb: "Grow",
    note: "Leave something living",
    paper: "#f6e6dc",
    ink: "#3a241c",
    dust: "#8a6a60",
    accent: "#d4786a",
    bloom: "#f0c8b4",
    sky: "#e8dcc8",
    invert: false,
    inkRgb: [0.78, 0.4, 0.36],
  },
  {
    path: "/hum",
    id: "hum",
    name: "Hum",
    verb: "Listen",
    note: "Pluck a quiet tone",
    paper: "#1c1830",
    ink: "#f4eefc",
    dust: "#b8a8d0",
    accent: "#d4b8f0",
    bloom: "#6a5a9a",
    sky: "#2a2448",
    invert: true,
    inkRgb: [0.7, 0.55, 0.88],
  },
  {
    path: "/release",
    id: "release",
    name: "Release",
    verb: "Let go",
    note: "Hold until it becomes light",
    paper: "#2a1c18",
    ink: "#f3eee6",
    dust: "#c9b2a4",
    accent: "#d4784a",
    bloom: "#8a3a22",
    sky: "#3a2420",
    invert: true,
    inkRgb: [0.72, 0.32, 0.18],
  },
  {
    path: "/letters",
    id: "letters",
    name: "Letters",
    verb: "Settle",
    note: "Words that can rest",
    paper: "#f4ead6",
    ink: "#2a2214",
    dust: "#8a7a5c",
    accent: "#c4a35a",
    bloom: "#ead9a8",
    sky: "#efe4cc",
    invert: false,
    inkRgb: [0.55, 0.42, 0.18],
  },
  {
    path: "/weather",
    id: "weather",
    name: "Weather",
    verb: "Gather",
    note: "Your hand is the climate",
    paper: "#121826",
    ink: "#f0ebe3",
    dust: "#9aa4b8",
    accent: "#e2b15a",
    bloom: "#3a4a72",
    sky: "#1a2236",
    invert: true,
    inkRgb: [0.72, 0.52, 0.22],
  },
  {
    path: "/walk",
    id: "walk",
    name: "Walk",
    verb: "Wander",
    note: "A hallway of quiet color",
    paper: "#161412",
    ink: "#f3eee6",
    dust: "#b7aea4",
    accent: "#cfe0da",
    bloom: "#c45c26",
    sky: "#2a2622",
    invert: true,
    inkRgb: [0.78, 0.72, 0.62],
  },
  {
    path: "/hold",
    id: "hold",
    name: "Hold",
    verb: "Open",
    note: "Set down what you are carrying",
    paper: "#e7eee4",
    ink: "#1c2618",
    dust: "#6d7c68",
    accent: "#5f7d55",
    bloom: "#d5e4c8",
    sky: "#c5d4c0",
    invert: false,
    inkRgb: [0.28, 0.4, 0.24],
  },
  {
    path: "/return",
    id: "return",
    name: "Return",
    verb: "Come home",
    note: "Nothing stays stretched",
    paper: "#efe6d8",
    ink: "#2a2218",
    dust: "#8a7a68",
    accent: "#8c6a4a",
    bloom: "#e2c8a8",
    sky: "#ddd0c0",
    invert: false,
    inkRgb: [0.4, 0.28, 0.16],
  },
  {
    path: "/depth",
    id: "depth",
    name: "Depth",
    verb: "Sink",
    note: "There is no destination",
    paper: "#0b0d10",
    ink: "#e8e6e0",
    dust: "#8e949e",
    accent: "#c9d4e0",
    bloom: "#2a3344",
    sky: "#141820",
    invert: true,
    inkRgb: [0.78, 0.82, 0.88],
  },
  {
    path: "/ink",
    id: "ink",
    name: "Ink",
    verb: "Mark",
    note: "Play without a score",
    paper: "#ece7dc",
    ink: "#1a2430",
    dust: "#6e7a86",
    accent: "#3d5c7a",
    bloom: "#c5d4e0",
    sky: "#d8cfc2",
    invert: false,
    inkRgb: [0.22, 0.32, 0.48],
  },
  {
    path: "/company",
    id: "company",
    name: "Company",
    verb: "Meet",
    note: "A gentle knock among friends",
    paper: "#cfe3dc",
    ink: "#16332c",
    dust: "#5a7a72",
    accent: "#2f6b5d",
    bloom: "#e8c9a0",
    sky: "#f3eee6",
    invert: false,
    inkRgb: [0.16, 0.36, 0.3],
  },
];

export function roomByPath(path: string) {
  const clean = path.replace(/\/+$/, "") || "/";
  return rooms.find((r) => r.path === clean) ?? rooms[0];
}

export function nextRoom(path: string) {
  const current = roomByPath(path);
  const i = rooms.findIndex((r) => r.id === current.id);
  return rooms[(i + 1) % rooms.length];
}

rooms.push({
  path: "/playground", id: "playground", name: "Playground", verb: "Wander",
  note: "Every room, in one long scroll.",
  paper: "#f3eee6", ink: "#161412", dust: "#8a8175", accent: "#c45c26",
  bloom: "#ead9a8", sky: "#efe4cc", invert: false, inkRgb: [0.09, 0.07, 0.05],
});

rooms.push({
  path: "/witness", id: "witness", name: "Witness", verb: "Notice",
  note: "The same scene. A little more space.",
  paper: "#100f10", ink: "#f3e9d8", dust: "#ad9d8a", accent: "#d9b481",
  bloom: "#30251e", sky: "#191d22", invert: true, inkRgb: [0.7, 0.55, 0.35],
});

rooms.push({
  path: "/practice", id: "practice", name: "Practice", verb: "Explore",
  note: "Small experiments in noticing.",
  paper: "#f5f1e8", ink: "#2b332c", dust: "#716b5f", accent: "#547a65",
  bloom: "#dce4d5", sky: "#f0eadb", invert: false, inkRgb: [0.3, 0.42, 0.32],
}, {
  path: "/practice/layers", id: "layers", name: "Layers", verb: "Untangle",
  note: "One moment. See what each layer adds.",
  paper: "#f5f1e8", ink: "#2b332c", dust: "#716b5f", accent: "#547a65",
  bloom: "#dce4d5", sky: "#f0eadb", invert: false, inkRgb: [0.3, 0.42, 0.32],
});

rooms.push({
  path: "/practice/gap", id: "gap", name: "The Gap", verb: "Pause",
  note: "A little room before the response.",
  paper: "#f5f1e8", ink: "#2b332c", dust: "#756b5b", accent: "#9c805a",
  bloom: "#ebe2d1", sky: "#f0eadb", invert: false, inkRgb: [0.5, 0.4, 0.28],
});

rooms.push({
  path: "/feelings", id: "feelings", name: "Feelings", verb: "Name",
  note: "Small clues. A word for what’s here.",
  paper: "#f5f1e8", ink: "#303b30", dust: "#626b5c", accent: "#6c805d",
  bloom: "#dedfc5", sky: "#e5d5ee", invert: false, inkRgb: [0.3, 0.42, 0.32],
});

rooms.push({
  path: "/tao", id: "tao", name: "The Way", verb: "Flow",
  note: "Taoism, learned by watching a river.",
  paper: "#c9dad0", ink: "#16302d", dust: "#4f6a63", accent: "#2f7f69",
  bloom: "#dda866", sky: "#8fb4cc", invert: false, inkRgb: [0.12, 0.34, 0.33],
});

export const destinations = rooms.filter((r) => r.id !== "home" && r.id !== "rooms" && r.id !== "playground");

rooms.push({
  path: "/practice/inner-weather", id: "inner-weather", name: "Inner Weather", verb: "Allow",
  note: "A feeling can fill the sky without becoming who you are.",
  paper: "#eff0ec", ink: "#28323a", dust: "#68737a", accent: "#5d7894",
  bloom: "#d5dde6", sky: "#c9d6e2", invert: false, inkRgb: [0.34, 0.44, 0.55],
}, {
  path: "/practice/soften", id: "soften", name: "Soften", verb: "Feel",
  note: "Return to the body. Let the grip loosen a little.",
  paper: "#f4efe8", ink: "#3a2f2a", dust: "#7a6c62", accent: "#a8705a",
  bloom: "#efd8c8", sky: "#f1e4d6", invert: false, inkRgb: [0.6, 0.42, 0.34],
}, {
  path: "/practice/be", id: "be", name: "Just Be", verb: "Rest",
  note: "Spend a moment without making yourself a project.",
  paper: "#f3efe6", ink: "#2e2c28", dust: "#7b766b", accent: "#9a8763",
  bloom: "#e9dfc6", sky: "#ece6d8", invert: false, inkRgb: [0.55, 0.5, 0.4],
});

rooms.push({
  path: "/practice/patterns", id: "patterns", name: "Mind Patterns", verb: "Recognize",
  note: "A familiar loop. A name. An unfinished line.",
  paper: "#f5f1e8", ink: "#2f2b33", dust: "#6f6873", accent: "#8a6f94",
  bloom: "#e9e3ea", sky: "#efeaec", invert: false, inkRgb: [0.4, 0.33, 0.44],
}, {
  path: "/practice/direction", id: "direction", name: "Direction", verb: "Step",
  note: "A feeling, and a small step toward what matters.",
  paper: "#f5f1e8", ink: "#3f3529", dust: "#756b5b", accent: "#a3804f",
  bloom: "#f1e8d8", sky: "#efe9dc", invert: false, inkRgb: [0.55, 0.42, 0.26],
});
