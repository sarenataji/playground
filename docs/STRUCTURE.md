# Site structure (2026-10-28)

The site is organised around how the visitor feels, not around the original portfolio scroll.

## Front door and families

- `/` is `src/pages/Welcome.tsx`: a time-of-day greeting, a “How are you, right now?” check-in that suggests three rooms, today’s small invitation, a room for this time of day, the three families, the visitor’s trail, and a link to the long scroll.
- `/playground` is the original long scroll (`OriginalHome.tsx`), preserved as “the long way round”.
- `/rooms` and the Room map overlay group every room into families via `FamilyAtlas`.
- Families and check-in moods live in `src/lib/families.ts`: **Calm** (settle the body), **Play** (get out of your head), **Notice** (look a little closer). Adding a room means adding its theme in `rooms.ts`, its route in `App.tsx`, and its id to one family.
- “Continue” at the bottom of a room stays in the same family and offers one door into the next family (`NextPath.tsx`).

## Companions that travel across rooms

- **Navigation** (`Nav.tsx`): one glass pill on every page except Witness, opening into the three families; contrast adapts to dark rooms and to any element marked `data-nav-tone="dark"`.
- **Breathe** (`BreathOverlay.tsx`): three 4s-in / 6s-out breaths from the nav or the home page. Escape or “Stop here” closes it.
- **Sound** (`src/lib/sound.ts`): optional ambient beds generated with Web Audio (filtered noise + a quiet slow chord), chosen per room, crossfaded on navigation. Off by default; the choice is remembered and resumes on the first gesture.
- **Memory** (`src/lib/memory.ts`): localStorage only — visited rooms trail, last check-in mood, last named feeling, visit days. No streaks or scores. “Forget it” on the home page clears it.
- **Daily invitation and time of day** (`src/lib/daily.ts`): one invitation per date, the same for everyone; greeting and home palette follow dawn/day/dusk/night.
- **Keepsake card** (`src/lib/shareCard.ts`): Feelings can turn the named moment into a 1080×1080 image, shared through the system sheet or downloaded.
- **Transitions** (`go()` in `src/lib/path.ts`): the page fades to paper, and lifts when the destination dispatches `journey:ready`.

## Loading

Only the front door is in the initial bundle; every room (including the long scroll) is lazy-loaded and preloaded on hover/focus. Rive still loads with the Gate; its artwork `public/rive/gate_frost.riv` is missing (see `gate-rive.md`), so the Gate always uses its fallback.

## Hosting

`vercel.json` rewrites every non-API, non-asset path to `index.html`, so rooms open from direct links and refreshes.
