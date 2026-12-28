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
