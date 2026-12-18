# Cindy Liang — Journalism Portfolio (The Campanile, Semester 1 2026)

Due **Dec 17, 2026, 1:40 p.m.** Custom code allowed. Vite + vanilla JS + GSAP.

## Experience
1. **Scroll-driven storybook intro:** hillside neighborhood with clouds → top-down koi lake with lily pads → yellow hot air balloon carrying a Westie (sage gingham bandana) and a robin (flat cap), basket full of newspapers and bread → papers drop → follow one down onto a porch → zoom in → crossfade into the newspaper.
2. **3D flippable newspaper** that holds all content: newsprint pages (#f3eade, a lighter wash of the paper on the porch in the film), black type, condensed bold headlines, serif body, cast shadows, paper grain, 3D page turns, cursor tilt with spring physics. Small watercolor flowers and bread in the margins, like a nature magazine: tasteful, not busy.

## Art direction
Soft gouache/watercolor, paper grain, saturated blue sky, lush greens, cream, orange accent. The Westie and the robin react to the cursor (head tilt, tail wag). `inspo/` holds reference images only: they set the mood. Never copy them into the site; all art must be original.

## Content
All copy lives in `public/content.json`, labeled Sem. 1 2026 (Semester 1):
- 10 JEA category commentaries, ~100 words each (at least 5 required, **including Editing and Leadership & Team Building**)
  - Merged sections that span two pages (a `continued` entry in content.json): Reflection (2–3), Editing, Leadership & Team Building (4–5) and Writing & Reporting (6–7). Leadership Reflection (14–15) sits at the end, before About the Author (16).
- 500-word reflection
- 300–500-word leadership reflection
- Resume link, staff bio link

## Build plan (do in order, one step at a time)
1. [x] Vite + vanilla JS + GSAP, git init. (Node is not installed yet: `npm install` still needed.)
2. [x] `public/content.json` with placeholder entries for everything listed.
3. [x] Newspaper page layouts from content.json: masthead, contents, a page per category.
4. [x] 3D page turns with a curved lift and shading while it turns.
5. [x] Cursor tilt with spring physics, soft cast shadows, paper grain.
6. [x] Plain-text view and a Skip intro button that jumps straight to the newspaper.
7. [x] Scroll story is Cindy's own animated film (`public/intro/film-2560.mp4` for Retina screens, `film-1600.mp4`, `film-960.mp4`, posters; source: `~/Desktop/most. updated film.mp4`). `src/intro/film.js` scrubs it with scroll.
8. [x] On narrow screens the crop slides to follow the balloon.
9. [x] After the landing, the camera zooms into the newspaper on the porch, then crossfades into the magazine.
10. [ ] Dog and robin reactions, margin flowers and bread, optimize images, test on mobile.

Spread art is drawn in code as SVG with watercolor filters. Spreads can carry a full-bleed painting split at the spine (`src/paper/art.js` lists them; pages 8–9 use the koi pond from `src/art/pond.js`), with light type over dark art. Reduced motion shows the film's first frame as a still. The film is encoded with a keyframe every few frames so scrubbing stays smooth; re-encode the same way if it changes.
The newspaper is a vertical magazine (US letter pages). Screens at least 660px wide and 560px tall show open two-page spreads (cover alone, then 2–3, 4–5…); phones show one page. Pages turn by drag/swipe too, with a dog-eared corner that unfolds as the page lifts.

References: different.ai (layered illustration, camera pushes through depth on scroll) and Creative Intelligence 2026 on Awwwards (each chapter opens a world you fly into).

## Rules
- Always keep a **Skip intro** button.
- Always keep a **plain-text view** of all content.
- Mobile support and `prefers-reduced-motion` support.
- Compress images.
- Commit to git after each working change.
- Change one thing at a time; keep it simple.
