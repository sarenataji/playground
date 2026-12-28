# The Way (`/tao`): concept and continuation guide

A beginner learns Taoism by following one river. Water is the *Tao Te Ching*’s own image for the Way.

| Chapter | Medium | Idea |
| --- | --- | --- |
| gate | Paper theatre | Who Lao Tzu was, and how the book began |
| name | Wet ink | The name is not the thing |
| mountain | Sculpted 3D island | Yin and yang are two sides of one hill |
| vessel | Clay on a wheel | The empty part is the useful part |
| river | Living water | Wu wei: action without extra force |
| settle | Silt in a bowl | Stillness does what effort cannot |
| block | Wood and pasted paper | Pu, and the three treasures |
| boat | Folded paper | The visitor’s own situation |

Rules to keep:

- The visitor does each idea by hand before the text explains it.
- Every chapter ends with one small thing to try in real life.
- Wu wei is not passivity. Keep the line “action without the extra fight.”
- Separate legend from evidence. Lao Tzu’s life is uncertain. Do not present retellings as quotations.

Files: copy and thresholds in `src/pages/tao/content.ts`; scroll shell in `stage.tsx`; pigments and paper in `paper.ts`; one scene per chapter in `scenes/`. Scenes mount one viewport before they are needed and release their WebGL context after.

## What joins the chapters

- `Traveller.tsx`: one leaf travels the whole page. `route` holds its resting points for each chapter. Scenes publish live positions in `spots.ts` (the pine bough, the brush tip, the bowl, the boat). In the river chapter the 3D leaf takes over, and `leafHeld` decides which leaf shows.
- `Passages.tsx`: hand-offs drawn while two chapters share the screen. Ink runs down to the mountain, the yin-yang disc becomes the potter’s wheel, water from the pot becomes the river, and the river pours into the bowl.
- `passage` in `SceneProps`: -1 before a chapter arrives, 0 while it holds the screen, 1 when it has left.
- `still.ts` and `scenes/*Life.ts`: `stillFor()` gives the seconds since the last input. Each scene adds life at about 2.5, 5 and 10 seconds of stillness.
- `gateLife.ts`: the pop-up opening and the living valley.

Reduced motion removes the leaf, the hand-offs, the opening and the stillness life. Every chapter must stay complete without them.

## The words

- Headings use Kaisei Tokumin, a brush-cut serif. Reading text uses Gowun Batang. Chinese characters and their sounds use LXGW WenKai TC. `tao.css` sets them through `--display`, `--ui` and `--brush`, so scene labels follow. The font requests list the exact characters they load. Add new characters there.
- One thought shows at a time, straight on the scene, with no card behind it. Words arrive in reading order, like ink that settles.
- “Try it” is its own moment in the last half of the final beat. Scenes do not receive it as a `step`.
