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
4. [ ] 3D page turns with a curved lift and shading while it turns.
5. [ ] Cursor tilt with spring physics, soft cast shadows, paper grain.
6. [x] Plain-text view and a Skip intro button that jumps straight to the newspaper.
7. [ ] Scroll story shell: placeholder rectangles per scene + GSAP ScrollTrigger, to test the flow before art.
8. [ ] Swap in real art layers one scene at a time, with parallax. (Hillside scene already drawn: `src/art/hillside.js`.)
9. [ ] Animate the balloon, the paper drop, the follow-and-zoom into the porch, then crossfade into the newspaper.
10. [ ] Dog and robin reactions, margin flowers and bread, optimize images, test on mobile.

Art is drawn in code as SVG with watercolor filters (`src/art/kit.js`) and shown as `<img>` layers.

## Rules
- Always keep a **Skip intro** button.
- Always keep a **plain-text view** of all content.
- Mobile support and `prefers-reduced-motion` support.
- Compress images.
- Commit to git after each working change.
- Change one thing at a time; keep it simple.
