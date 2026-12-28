export type DayPart = "dawn" | "day" | "dusk" | "night";

export function dayPart(hour = new Date().getHours()): DayPart {
  if (hour >= 5 && hour < 10) return "dawn";
  if (hour >= 10 && hour < 17) return "day";
  if (hour >= 17 && hour < 21) return "dusk";
  return "night";
}

export const greetings: Record<DayPart, { hello: string; offer: string; room: string }> = {
  dawn: { hello: "Good morning.", offer: "Before the day starts asking things of you, a slow sunrise.", room: "dawn" },
  day: { hello: "Hello, you.", offer: "In the middle of everything, a small place to land.", room: "breathe" },
  dusk: { hello: "Good evening.", offer: "The day can start putting itself down now.", room: "pond" },
  night: { hello: "Still up?", offer: "Somewhere quiet, for a mind that hasn’t gone to sleep yet.", room: "hum" },
};

// One tiny, doable invitation per day. Same for everyone on the same date.
const invitations = [
  { text: "Notice one sound you hadn’t noticed yet. Just for ten seconds.", room: "hum" },
  { text: "Let your shoulders drop a centimetre. See if they wanted to.", room: "breathe" },
  { text: "Name one feeling that is here, without fixing it.", room: "feelings" },
  { text: "Find something blue near you. Look at it a little longer than usual.", room: "pond" },
  { text: "Before your next message, let one breath finish first.", room: "gap" },
  { text: "Feel where your body touches the chair, the floor, the bed.", room: "depth" },
  { text: "Catch one thought as it arrives. Say “thinking” and let it pass.", room: "witness" },
  { text: "Do one small thing slowly: a sip, a step, a word.", room: "walk" },
  { text: "Notice what you’re holding onto today. Then notice your hands.", room: "release" },
  { text: "Look out of a window. Let your eyes rest on the farthest thing.", room: "dawn" },
  { text: "Make one mark, anywhere, with no goal at all.", room: "ink" },
  { text: "Think of someone who makes you feel welcome. Let it land.", room: "company" },
  { text: "Notice a story your mind tells about today. Is it the only one?", room: "layers" },
  { text: "Unclench your jaw. Then check again in a minute.", room: "soften" },
];

export function todaysInvitation(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0).getTime();
  const dayOfYear = Math.floor((date.getTime() - start) / 86_400_000);
  return invitations[(dayOfYear + date.getFullYear()) % invitations.length];
}

export function sinceText(previous: string, now = new Date()) {
  const [y, m, d] = previous.split("-").map(Number);
  const days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - new Date(y, m - 1, d).getTime()) / 86_400_000);
  if (days <= 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 14) return "last week";
  return "a little while ago";
}
