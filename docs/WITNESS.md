# Witness: concept and continuation guide

This is the durable brief for the `/witness` room. Read it before changing the experience. It records the user's intended concept and the current implementation so future chats can continue without reconstructing the conversation.

## The intended discovery

The full progression is:

> Being absorbed in experience → noticing experience → noticing that the feeling of being its observer is also part of experience.

The viewer's seat is an intermediate discovery. The later inquiry is essential. Do not simplify the ending into an eternally separate, safe, calm observer watching life from outside. Conversely, do not skip the seat: beginners need to experience the first shift before the deeper question makes sense.

The user wants to show the concept as they see it, through an extended, scroll-driven visual experience. Someone with little familiarity with awareness should be able to follow it by the end. Each chapter should add a concrete visual change or interaction and a small amount of plain-language explanation. More scroll space should support new discoveries, rather than merely stretch an animation or add an essay.

## The movie, attention, and the first reveal

The movie includes the entire lived moment: the room, actions, thoughts, emotions, bodily sensations, memories, imagined conversations, and the personal story of who you are. The action is daily life; the dialogue is thought; the soundtrack is emotion.

The recurring example is an unanswered message. The observable situation is “no reply yet.” Then an interpretation appears: “They're disappointed in me.” A bodily response might follow, such as chest tension. Finally, a personal story appears: “I always mess things up.” Absorption means the interpretation starts to feel like the situation itself.

The opening room invites attention to the phone, window, and cup. Lingering on the message brings associations forward. The pullback reveals that the lived room is playing inside the television head of a seated figure. Keep the original scene continuous through the reveal. The message remains unanswered; what changes is the relationship to it and its apparent totality.

Use these working distinctions:

- Awareness: experience is present.
- Attention: particular aspects receive priority.
- Interpretation: meaning is given to those aspects.

Attention “affects the movie” through prominence, associations, and atmosphere. The same room can feel different as attention moves. Looking toward the window offers another detail; it does not guarantee happiness or resolve the message. Avoid suggesting that attention gives complete control over feelings or external events.

The first practical shift is: stop, notice a thought or feeling, and try “I am aware of…” For example, “I am angry” becomes “I am aware of a feeling of anger.” The feeling can remain while there is more room around it.

## The deeper inquiry

After establishing “I can watch this happening,” gently turn toward the felt watcher itself:

> What does this feeling of “me, watching” actually consist of?

It might include an inner sentence, a mental image of oneself, tension around the eyes, or a feeling of being located somewhere. Those can also be noticed. This is an invitation to investigate subjective experience, not a required conclusion or a test of spiritual attainment.

Do not introduce an endless chain of observers behind observers. The visual boundary and the camera's apparently privileged position should eventually soften. The user should be invited to explore whether experience requires another separate watcher to continue.

“Gallery White” expresses openness artistically. It does not mean awareness must be blank, emotionless, or permanently calm. “Effortless” means experience can continue without repeatedly thinking “I am aware”; it is not a biological claim about energy or a promise that practice takes no effort.

The ending returns to participation. Thoughts, feelings, and the sense of self can still appear. The person can care about the relationship, respond to the message, make choices, and live. Do not portray the character as something to dismiss or escape.

## Current visual journey

Scroll alone completes every chapter. One short subtitle line appears at a time. Do not add cards, paragraphs, required buttons, or quizzes back.

| Chapter | Phase | What scroll does | What it introduces |
| --- | --- | --- | --- |
| 1. The movie | `inside` | A sunlit room, a sent message, no reply | An ordinary moment can feel like everything |
| 2. The story | `story` | Thoughts gather in the visitor's own view until they cover the room, and color drains | The mind fills a gap |
| 3. The soundtrack | `sensation` | The thoughts throb and heat rises low in the view | A believed thought is felt |
| 4. A little distance | `pullback` | The same room and the same thoughts shrink onto a TV screen, seen from the front | All of it was a picture |
| 5. The viewer | `orbit` | The camera turns around the seated figure | “I can watch this” |
| 6. Attention | `attention` | A light moves from the message to the window to the tea; thoughts fade when it leaves the message | Attention sets what is prominent; the facts stay |
| 7. The shift | `observer` | A feeling fills the screen, then moves beside the figure | Noticing without removing |
| 8. The watcher | `inquiry` | The screen shows the viewer; a sentence, a picture, a tightness, and a place lift out one by one and the figure thins | The felt observer can be noticed |
| 9. An open frame | `unframe` | The figure disperses, the frame loses its edge, and the room grows | No additional watcher is needed |
| 10. Life continues | `rest` | The opening room returns with nobody behind it; thoughts drift through | Experience and participation continue |

Optional extras never block progress: Play scrolls the page as a film of about two minutes and stops on wheel, touch, or scroll keys. The pointer moves thoughts aside, turns the figure, and carries the light. Chapter 7 offers four feelings. Chapter 10 offers write back, look outside, and drink the tea.

### One continuous world

Every idea is an event in the same 3D world. Do not return chapters 7–10 to abstract backgrounds with text.

The room's mood is a color grade on the picture, not weather. The external facts never change: the phone still shows the unanswered message. The studio around the figure stays neutral so the mood reads as part of the movie.

In chapter 8 the screen shows the figure from behind, with its own screen hidden. This is one level only and must not become an endless chain. “Nothing clear” is a full answer.

The figure stays centered above the subtitle. Chapter 10 repeats the composition of chapter 1 on purpose. Writing back does not produce a reply.

Current examples use a single continuous afternoon. Further situations or visual variations are welcome if each clarifies the concept and preserves the full progression. Ten chapters is the current structure, not a permanent limit.

## Implementation map

- `src/pages/Witness.tsx`: scroll state, subtitles, Play, optional choices, chapter dots, and the closing summary.
- `src/pages/witnessExperience.ts`: chapter boundaries, camera mapping, subtitle text and timing, thoughts, and the scroll timing of the light, the feeling, and the watcher parts.
- `src/pages/witnessField.ts`: the picture grade (mood, pulse, feeling, self-view, soft edge), feeling cloud, figure dissolve, and text sprites.
- `src/pages/WitnessScene.tsx`: two Three.js scenes. The living room renders into a texture on the figure's CRT head. Includes room animation, attention effects, thoughts in view, the light, camera reveal/orbit, and the final room return.
- `src/pages/witness.css`: subtitles, controls, mobile adaptations, and motion preferences.
- `tests/witness.test.mjs`: chapter traversal and continuity/bounds of the camera mapping.

The journey uses 1700svh. Scroll works in both directions; chapter dots provide an alternative on wide screens. Preserve keyboard access, pause behavior, and reduced-motion support. A paused experience must still show newly entered chapter text. If WebGL fails, keep the explanatory chapters and exercises usable.

## Validation

Run:

```sh
npm run build
node --test tests/witness.test.mjs
```

Visually check desktop and short mobile viewports: subtitles must clear the figure's feet, the phone, and the thoughts. Check Play and how it stops, pause, the light by scroll and by pointer, all four feelings, the three closing actions, reduced motion, and the page without WebGL. The 2026-12-28 version was inspected at 1280×800, 390×844, and 375×667, including Play, pause, reduced motion, and a lost WebGL context. These checks are not a substitute for testing future changes.

## Background supplied by the user

The user connects the concept with Sam Harris's inquiry into the apparent observer, Alan Watts's warning about adopting a higher witnessing identity, Ram Dass's warm and nonjudgmental witnessing, and Douglas Harding's first-person perspective experiments. These are overlapping influences, not identical teachings.

The user also supplied research about decentering, attention and perceptual appearance, and flexible self-related processing. Treat those as background for the artistic inquiry. Do not present the visual metaphor as scientific proof of a complete theory of consciousness. If adding research claims or citations to the product, read and verify the primary sources first.

The creative brief takes priority: help someone investigate their own experience, step by step, through visuals they can understand.
