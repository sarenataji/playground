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

| Chapter | Phase | Visual or interaction | What it introduces |
| --- | --- | --- | --- |
| 1. The movie | `inside` | A living 3D room with phone, window, and cup hotspots | An ordinary moment can feel like everything |
| 2. The story | `story` | Scroll adds an interpretation and an identity statement while light and color drain from the room; “Set the story aside” restores the light and leaves only the message | The difference between what happened and what was added |
| 3. The soundtrack | `sensation` | A filled body with a hot, beating chest; the room pulses with it | Thought and sensation color the moment together |
| 4. A little distance | `pullback` | Continuous camera retreat out of the dim room and through the TV head | The experience remains while the frame widens |
| 5. The viewer | `orbit` | A seated TV-headed figure in neutral light; the mood stays on its screen | The useful first step of observing |
| 6. Attention edits | `attention` | Return toward the live room; message, window, and cup each change its light | Attention changes foreground and atmosphere |
| 7. Make the shift | `observer` | A feeling fills the screen and surrounds the head; “I am aware of…” moves the same feeling beside the figure | Noticing without removing the feeling |
| 8. Notice the watcher | `inquiry` | The screen shows the viewer; a sentence, a picture, tightness, and a sense of place can be lifted out, and the figure thins with each | The felt observer can also be noticed |
| 9. An open frame | `unframe` | The figure disperses, the frame loses its edge, and the room grows to fill the view | No additional watcher needs to be illustrated |
| 10. Life continues | `rest` | The opening room, now with nobody behind the glass; thoughts drift through it; write back, look outside, or hold the cup | Experience and participation continue |

The section after the scroll journey illustrates the three shifts and provides an interactive check-in. It reinforces noticing rather than trying to blank the mind or maintain a perfectly calm watcher.

### One continuous world

Every idea is an event in the same 3D world. Do not return chapters 7–10 to abstract backgrounds with text. On desktop the figure sits right of the copy through a camera view offset; on narrow screens it sits above the copy.

The room's mood is a color grade on the picture, not weather. The external facts never change: the phone still shows the unanswered message. The studio around the figure stays neutral so the mood reads as part of the movie.

In chapter 8 the screen shows the figure from behind, with its own screen hidden. This is one level only and must not become an endless chain. “Nothing clear” is a full answer.

The last detail chosen in chapter 6 (message, window, cup) tints the particles in chapter 9 (terracotta, sage, gold) and selects the closing line in chapter 10. Chapter 10 repeats the composition of chapter 1 on purpose. Writing back does not produce a reply.

Current examples use a single continuous afternoon. Further situations or visual variations are welcome if each clarifies the concept and preserves the full progression. Ten chapters is the current structure, not a permanent limit.

## Implementation map

- `src/pages/Witness.tsx`: chapter content, scroll state, navigation, attention controls, feeling practice, watcher exploration, and final reflection.
- `src/pages/witnessExperience.ts`: chapter boundaries, local progress, and the mapping from expanded story progress to the existing continuous camera path.
- `src/pages/witnessField.ts`: the picture grade (mood, pulse, feeling, self-view, soft edge), feeling cloud, figure dissolve, and text sprites.
- `src/pages/WitnessScene.tsx`: two Three.js scenes. The living room renders into a texture on the figure's CRT head. Includes room animation, attention effects, projected hotspots, camera reveal/orbit, and the final room return.
- `src/pages/witness.css`: layout, mobile adaptations, story cards, body illustration, exercises, and motion preferences.
- `tests/witness.test.mjs`: chapter traversal and continuity/bounds of the camera mapping.

The journey currently uses 1800svh on desktop and 1900svh on mobile. Scroll works in both directions; chapter navigation and previous/next controls provide alternatives. Preserve keyboard access, pause behavior, and reduced-motion support. A paused experience must still show newly entered chapter text. If WebGL fails, keep the explanatory chapters and exercises usable.

## Validation

Run:

```sh
npm run build
node --test tests/witness.test.mjs
```

Visually check desktop and short mobile viewports, particularly the story stack, practice card, inquiry panel, footer clearance, and opening/ending transitions. Check setting the story aside, attention history, all four feelings in both states, each watcher part and “Nothing clear,” path persistence through the ending, writing back, backward navigation, and pause behavior. The 2026-12-28 version was inspected at 1440×900, 1280×800, 390×844, and 375×667, with chapter navigation in both directions and reduced motion in chapter 7. These checks are not a substitute for testing future changes.

## Background supplied by the user

The user connects the concept with Sam Harris's inquiry into the apparent observer, Alan Watts's warning about adopting a higher witnessing identity, Ram Dass's warm and nonjudgmental witnessing, and Douglas Harding's first-person perspective experiments. These are overlapping influences, not identical teachings.

The user also supplied research about decentering, attention and perceptual appearance, and flexible self-related processing. Treat those as background for the artistic inquiry. Do not present the visual metaphor as scientific proof of a complete theory of consciousness. If adding research claims or citations to the product, read and verify the primary sources first.

The creative brief takes priority: help someone investigate their own experience, step by step, through visuals they can understand.
