export type ChapterId = "gate" | "name" | "mountain" | "vessel" | "river" | "settle" | "block" | "boat";

export type Beat = { at: number; title?: string; text: string };

export type ChapterContent = {
  id: ChapterId;
  glyph: string;
  sound: string;
  label: string;
  ground: string;
  ink: string;
  tone: "light" | "dark";
  side: "left" | "right" | "center";
  length: number;
  beats: Beat[];
  carry?: string;
};

export const chapters: ChapterContent[] = [
  {
    id: "gate", glyph: "門", sound: "mén, gate", label: "The old man at the gate",
    ground: "#c9dad0", ink: "#16302d", tone: "light", side: "left", length: 620,
    beats: [
      { at: 0, title: "Follow the water", text: "Taoism, learned by watching a river. Scroll slowly." },
      { at: 0.14, title: "An old man kept the books.", text: "The story says he looked after the royal archives in China, about 2,500 years ago. People called him Lao Tzu. It means “Old Master.”" },
      { at: 0.34, title: "He watched the kingdom fall apart.", text: "More laws, more pride, more war. Everyone pushed harder, and everything got worse. So he climbed on a water buffalo and left." },
      { at: 0.55, title: "At the last gate, a guard stopped him.", text: "“Before you disappear, write down what you know.” The guard’s name was Yin Xi." },
      { at: 0.73, title: "He wrote about 5,000 characters.", text: "They became the Tao Te Ching: 81 short chapters on how life moves, and how to move with it." },
      { at: 0.89, title: "Then he rode into the mist.", text: "Is it true? Nobody knows. Many scholars think several people wrote the book. The oldest copies we have, on bamboo, are from around 300 BCE." },
    ],
  },
  {
    id: "name", glyph: "道", sound: "dào, the Way", label: "The Way",
    ground: "#f0f1ea", ink: "#17211f", tone: "light", side: "right", length: 420,
    beats: [
      { at: 0, title: "Tao means “way.”", text: "A path. Also the way things go: how rivers find the sea, how seasons turn, how a cut heals." },
      { at: 0.36, title: "The name is not the thing.", text: "The book opens with a warning: the Way you can put into words is not the whole Way. Change the word. The water stays the same." },
      { at: 0.7, title: "You already know it.", text: "You have been inside it: absorbed in cooking, walking, laughing. Nobody was forcing anything." },
    ],
    carry: "Look at one thing near you for a full breath. Leave it unnamed.",
  },
  {
    id: "mountain", glyph: "陰陽", sound: "yīn yáng", label: "Two sides, one mountain",
    ground: "#12324f", ink: "#e8f0ea", tone: "dark", side: "left", length: 480,
    beats: [
      { at: 0, title: "One mountain. Two sides.", text: "Yin first meant the shaded side of a hill. Yang meant the sunny side." },
      { at: 0.28, title: "Now wait a few hours.", text: "The sun moves. The bright side goes dark and the dark side warms. Neither side was the good one." },
      { at: 0.56, title: "Each one makes the other.", text: "No shade without light. No rest without effort. No “easy” until something was hard." },
      { at: 0.8, title: "Seen from above, it turns.", text: "The dot in each half is a seed. At its fullest, each side has already begun to become the other." },
    ],
    carry: "Name one hard thing today. What has it already started to turn into?",
  },
  {
    id: "vessel", glyph: "器", sound: "qì, vessel", label: "The useful nothing",
    ground: "#dda866", ink: "#3a1c10", tone: "light", side: "right", length: 440,
    beats: [
      { at: 0, title: "A potter shapes the clay.", text: "The walls get all the attention. They are what you can see, buy, and break." },
      { at: 0.36, title: "But you use the empty part.", text: "The hollow holds the tea. A door is a hole in a wall. A room is the space between." },
      { at: 0.7, title: "You need space, too.", text: "A packed day can’t hold anything new. Neither can a full mind." },
    ],
    carry: "Find one gap today. Don’t fill it.",
  },
  {
    id: "river", glyph: "無為", sound: "wú wéi", label: "Wu wei",
    ground: "#174f49", ink: "#e6f2e6", tone: "dark", side: "left", length: 760,
    beats: [
      { at: 0, title: "Wu wei", text: "Say “woo way.” It means “not forcing.” It is the heart of this whole place." },
      { at: 0.15, title: "First, force it.", text: "Drag the leaf upstream. Feel how much it takes to go nowhere." },
      { at: 0.36, title: "Now let go.", text: "Same river. Same rocks. The leaf goes around them, and you did nothing extra." },
      { at: 0.55, title: "It isn’t laziness.", text: "Water never stops working. It carves canyons. It just doesn’t argue with the rock. Wu wei is action without the extra fight." },
      { at: 0.74, title: "The cook who never sharpened his knife.", text: "In another Taoist book, the Zhuangzi, a cook uses one blade for nineteen years. He never hacks. He finds the spaces already there." },
      { at: 0.9, title: "You’ve done this.", text: "You can’t force sleep. You lie down, and it comes. Most good things have a part you do and a part you allow." },
    ],
    carry: "Notice where you’re gripping right now: jaw, shoulders, hands. Keep going, with ten percent less.",
  },
  {
    id: "settle", glyph: "靜", sound: "jìng, stillness", label: "Let the mud settle",
    ground: "#8d7a58", ink: "#fbf6e6", tone: "dark", side: "right", length: 400,
    beats: [
      { at: 0, title: "Stir the water.", text: "This is a busy mind. Try to clear it with your hand." },
      { at: 0.36, title: "Now leave it alone.", text: "Take your hand away. The mud sinks on its own. Stillness did what effort could not." },
      { at: 0.72, title: "Clear enough to see.", text: "The book asks: who can wait until the mud settles, and the right action appears by itself?" },
    ],
    carry: "Before your next reply, take three breaths. Then see if you’d still send it.",
  },
  {
    id: "block", glyph: "樸", sound: "pǔ, uncarved wood", label: "The uncarved block",
    ground: "#b23c27", ink: "#fff1df", tone: "dark", side: "left", length: 440,
    beats: [
      { at: 0, title: "You arrived without labels.", text: "Then they piled up. Some were given to you. Some you wrote yourself. Peel a few away." },
      { at: 0.4, title: "Underneath, plain wood.", text: "Taoists call this pu, the uncarved block. Nothing is missing from it. It can still become anything." },
      { at: 0.7, title: "Three things worth keeping.", text: "Lao Tzu named three treasures: be kind, live simply, and don’t rush to be first." },
    ],
    carry: "Do one small thing today without telling anyone.",
  },
  {
    id: "boat", glyph: "舟", sound: "zhōu, boat", label: "Take it with you",
    ground: "#e9b79a", ink: "#23283c", tone: "light", side: "left", length: 420,
    beats: [
      { at: 0, title: "What are you pushing on?", text: "Pick one. We’ll fold it into a boat." },
      { at: 0.62, title: "Let the river take a turn.", text: "You still steer. You just don’t have to be the water." },
    ],
  },
];

export const chapterById = Object.fromEntries(chapters.map((c) => [c.id, c])) as Record<ChapterId, ChapterContent>;

export const waterNames = ["water", "水", "agua", "H₂O", "maji", "पानी"];

export const paperLabels = ["the reliable one", "behind", "too much", "good at coping", "not enough", "always busy", "what they think"];

export const treasures = [
  { glyph: "慈", name: "Kindness", note: "Care makes you brave." },
  { glyph: "儉", name: "Simplicity", note: "Need less, share more." },
  { glyph: "讓", name: "Not first", note: "Let others go ahead." },
];

export type Situation = { id: string; label: string; push: string; soften: string; next: string };

export const situations: Situation[] = [
  { id: "sleep", label: "Falling asleep", push: "Trying to make sleep happen.", soften: "Let the bed hold all your weight.", next: "Just rest. Resting counts." },
  { id: "decision", label: "A decision", push: "Demanding an answer today.", soften: "Say “I don’t know yet” out loud.", next: "Take the smallest step you can undo." },
  { id: "person", label: "Another person", push: "Trying to change them.", soften: "Drop your side of the rope.", next: "Ask one question. Then only listen." },
  { id: "work", label: "Stuck work", push: "Hitting the same wall harder.", soften: "Look away for five minutes.", next: "Start where it’s already easy." },
  { id: "self", label: "Myself", push: "Treating yourself as a problem.", soften: "Unclench your hands.", next: "Do what you’d suggest to a friend." },
];

export const reminders = [
  { when: "It won’t budge", then: "Go around it, like water.", glyph: "水" },
  { when: "It all feels bad", then: "Wait for the sun to move.", glyph: "陰陽" },
  { when: "The day is full", then: "Leave one gap empty.", glyph: "器" },
  { when: "Your mind is loud", then: "Let the mud settle.", glyph: "靜" },
  { when: "You feel like not enough", then: "Remember the plain wood.", glyph: "樸" },
];
