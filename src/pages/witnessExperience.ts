export type Attention = "message" | "window" | "cup" | null;
export type Feeling = "worry" | "tiredness" | "anger" | "joy";
export type SceneState = { feeling: Feeling; taken: Attention };
export const chapters = [
  { phase: "inside", start: 0, label: "The movie" },
  { phase: "story", start: .09, label: "The story" },
  { phase: "sensation", start: .18, label: "The soundtrack" },
  { phase: "pullback", start: .27, label: "A little distance" },
  { phase: "orbit", start: .37, label: "The viewer" },
  { phase: "attention", start: .46, label: "Attention" },
  { phase: "observer", start: .56, label: "The shift" },
  { phase: "inquiry", start: .66, label: "The watcher" },
  { phase: "unframe", start: .77, label: "An open frame" },
  { phase: "rest", start: .89, label: "Life continues" },
] as const;
export type WitnessPhase = typeof chapters[number]["phase"];
export const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
export const chapterAt = (p: number) => chapters.reduce((current, chapter, index) => p >= chapter.start ? index : current, 0);
export const phaseAt = (p: number): WitnessPhase => chapters[chapterAt(p)].phase;
export const localProgress = (p: number) => {
  const index = chapterAt(p);
  return clamp01((p - chapters[index].start) / ((chapters[index + 1]?.start ?? 1) - chapters[index].start));
};
const cameraStops = [0, .055, .11, .16, .39, .56, .8, .84, .9, .97, 1];
export function cameraProgressAt(p: number) {
  const index = chapterAt(p);
  return cameraStops[index] + (cameraStops[index + 1] - cameraStops[index]) * localProgress(p);
}

export const storyThoughts = [
  { text: "No reply yet.", x: -.44, y: .5, width: .56 },
  { text: "Did I say something wrong?", x: .42, y: .7, width: .52 },
  { text: "They’re disappointed in me.", x: .1, y: .27, width: .78 },
  { text: "They’re pulling away.", x: -.48, y: .03, width: .58 },
  { text: "I should have known.", x: .48, y: .02, width: .54 },
  { text: "I always do this.", x: -.34, y: .84, width: .5 },
  { text: "I always mess things up.", x: 0, y: -.21, width: .86 },
];
export const lightTargetAt = (p: number) => {
  const local = localProgress(p);
  return local < .38 ? 0 : local < .7 ? 1 : 2;
};
export const feelingNoticedAt = (p: number) => phaseAt(p) !== "observer" || localProgress(p) > .46;
export const watcherPartStarts = [.2, .37, .54, .71];
export const watcherPartsAt = (p: number) => {
  const phase = phaseAt(p);
  if (phase === "unframe") return watcherPartStarts.length;
  return phase === "inquiry" ? watcherPartStarts.filter(start => localProgress(p) > start).length : 0;
};

export const captions = [
  { from: -1, to: .036, text: "For a moment,\nthis is everything." },
  { from: .046, to: .086, text: "You sent a message.\nNo one has answered." },
  { from: .096, to: .122, text: "The mind fills the silence." },
  { from: .19, to: .216, text: "The body believes it." },
  { from: .228, to: .262, text: "Now it isn’t a thought.\nIt’s how things are." },
  { from: .324, to: .366, text: "All of that\nwas on a screen." },
  { from: .378, to: .41, text: "And someone\nwas watching it." },
  { from: .42, to: .454, text: "It feels like me." },
  { from: .474, to: .495, text: "Attention is a light.\nThe worry is under it." },
  { from: .502, to: .526, text: "Move the light.\nThe window was here all along." },
  { from: .533, to: .556, text: "So was the tea.\nThe message still waits." },
  { from: .566, to: .602, feeling: "from inside" },
  { from: .61, to: .654, feeling: "noticed" },
  { from: .664, to: .679, text: "Now look for\nthe one who notices." },
  { from: .684, to: .698, text: "A sentence." },
  { from: .7025, to: .7165, text: "A picture of me." },
  { from: .7215, to: .735, text: "A tightness." },
  { from: .74, to: .752, text: "A place it seems to look from." },
  { from: .756, to: .782, text: "Each one is noticed, too." },
  { from: .79, to: .822, text: "Is anyone left behind them?\n“Nothing clear” is a full answer." },
  { from: .832, to: .876, text: "The watcher was\npart of the picture." },
  { from: .896, to: .926, text: "The same room.\nThe message still waits." },
  { from: .936, to: 2, text: "Thoughts pass. Life goes on." },
] as const;
const captionFade = .006;
export function captionAt(p: number) {
  const index = captions.findIndex(({ from, to }) => p >= from && p <= to);
  if (index < 0) return null;
  const { from, to } = captions[index];
  return { index, opacity: clamp01(Math.min(p - from, to - p) / captionFade) };
}
