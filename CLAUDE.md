# Cindy Liang — Journalism Portfolio (The Campanile, Fall 2026)

Due **Dec 17, 2026, 1:40 p.m.** Custom code allowed. Vite + vanilla JS + GSAP.

## Experience
1. **Scroll-driven storybook intro:** hillside neighborhood with clouds → top-down koi lake with lily pads → yellow hot air balloon carrying a Westie (sage gingham bandana) and a robin (flat cap), basket full of newspapers and bread → papers drop → follow one down onto a porch → zoom in → crossfade into the newspaper.
2. **White 3D flippable newspaper** that holds all content: white paper, black type, condensed bold headlines, serif body, cast shadows, paper grain, 3D page turns, cursor tilt with spring physics. Small watercolor flowers and bread in the margins, like a nature magazine: tasteful, not busy.

## Art direction
Soft gouache/watercolor, paper grain, saturated blue sky, lush greens, cream, orange accent. The Westie and the robin react to the cursor (head tilt, tail wag). `inspo/` holds reference images only: they set the mood. Never copy them into the site; all art must be original.

## Content
All copy lives in `public/content.json`, labeled Fall 2026:
- 9 JEA category commentaries, ~100 words each (at least 5 required, **including Editing and Leadership & Team Building**)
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
7. [~] Scroll story: a Three.js stage (`src/intro/stage.js`) moves a camera through painted depth layers as you scroll. Hillside scene done; add more scenes to the same stage.
8. [ ] Swap in real art layers one scene at a time, with parallax. (Hillside scene already drawn: `src/art/hillside.js`.)
9. [ ] Animate the balloon, the paper drop, the follow-and-zoom into the porch, then crossfade into the newspaper.
10. [ ] Dog and robin reactions, margin flowers and bread, optimize images, test on mobile.

Art is drawn in code as SVG with watercolor filters (`src/art/kit.js`). Spreads can carry a full-bleed painting split at the spine (`src/paper/art.js` lists them; pages 8–9 use the koi pond from `src/art/pond.js`), with light type over dark art. Single pages get one small motif each from `src/art/decor.js` (bread, painterly garden borders, the Westie with the robin), listed in `PAGE_DECOR` in `src/paper/art.js`; text keeps clear of them. Each scene is split into depth layers that the Three.js intro places as cards in 3D space; reduced motion or no WebGL falls back to the flat stacked layers.
The newspaper is a vertical magazine (US letter pages). Screens at least 660px wide and 560px tall show open two-page spreads (cover alone, then 2–3, 4–5…); phones show one page. Pages turn by drag/swipe too, with a dog-eared corner that unfolds as the page lifts.
Three.js loads from jsDelivr via an import map in `index.html` until Node is installed; then `npm install` and remove the map.

References: different.ai (layered illustration, camera pushes through depth on scroll) and Creative Intelligence 2026 on Awwwards (each chapter opens a world you fly into).

## Rules
- Always keep a **Skip intro** button.
- Always keep a **plain-text view** of all content.
- Mobile support and `prefers-reduced-motion` support.
- Compress images.
- Commit to git after each working change.
- Change one thing at a time; keep it simple.
