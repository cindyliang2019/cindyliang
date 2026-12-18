// Shows the magazine and turns its pages in 3D.
//
// On wide screens it lies open as two-page spreads, like a real magazine:
// the cover on its own, then pages 2–3, 4–5 and so on. On phones and narrow
// screens it shows one page at a time.
//
// Buttons, arrow keys and contents links all turn pages. Pages can also be
// turned by hand: hover the right edge and the corner lifts, then drag it
// (or swipe on a phone). Let go past halfway, or with a flick, and it turns;
// otherwise it falls back.

import { flip, createLeaf, animateLeaf } from './flip.js';
import { ENLARGEABLE } from './lightbox.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
// Spreads wherever two readable pages fit side by side (not phones, not phones turned sideways).
const wide = matchMedia('(min-width: 660px) and (min-height: 560px)');

const EDGE = 0.15; // share of a page's width that works as a grab handle
const PEEK = 0.08; // how far the corner lifts when hovered
const easeOut = (t) => 1 - (1 - t) ** 3;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function createBook(root, pages) {
  const stack = root.querySelector('[data-book]');
  const prev = root.querySelector('[data-prev]');
  const next = root.querySelector('[data-next]');
  const indicator = root.querySelector('[data-indicator]');
  const n = pages.length;
  let current = 0; // index of the first page on screen
  let busy = false;
  let spread = false;
  let modeDirty = false;

  stack.append(...pages);

  // A dog-eared corner on every page but the last: a cue that it turns.
  // It lives inside the page, so it rides along with the page as it flips.
  // (In a spread only right-hand pages show it.)
  for (const page of pages.slice(0, -1)) {
    const ear = document.createElement('div');
    ear.className = 'dog-ear';
    ear.setAttribute('aria-hidden', 'true');
    page.append(ear);
  }

  // ---- Openings ----
  // An "opening" is what's on screen at once: one page, or a two-page spread.
  // Spread 0 is the cover alone on the right; spread s shows pages 2s-1 and 2s.
  const openingOf = (i) => (spread ? Math.ceil(i / 2) : i);
  const firstOf = (o) => (spread && o > 0 ? 2 * o - 1 : o);
  const leftOf = (o) => (spread && o > 0 ? 2 * o - 1 : null);
  const rightOf = (o) => (spread ? (2 * o < n ? 2 * o : null) : o);
  const lastOpening = () => openingOf(n - 1);
  const shown = (o) => [leftOf(o), rightOf(o)].filter((i) => i !== null);

  const bodyOf = (i) => pages[i].querySelector('.page-body');
  function show(indices) {
    pages.forEach((p, i) => (p.hidden = !indices.includes(i)));
  }

  function setVisible(index) {
    const o = openingOf(index);
    current = firstOf(o);
    show(shown(o));
    prev.disabled = o === 0;
    next.disabled = o === lastOpening();
    const nums = shown(o).map((i) => i + 1);
    indicator.textContent = nums.length > 1
      ? `Pages ${nums[0]}–${nums[1]} of ${n}`
      : `Page ${nums[0]} of ${n}`;
    root.classList.toggle('on-cover', spread && o === 0);
    // A last page with no facing page sits alone on the left.
    root.classList.toggle('on-back', spread && nums.length === 1 && o > 0);
  }

  function applyMode() {
    modeDirty = false;
    spread = wide.matches;
    root.classList.toggle('is-spread', spread);
    pages.forEach((p, i) => {
      p.classList.toggle('is-left', spread && i % 2 === 1);
      p.classList.toggle('is-right', spread && i % 2 === 0);
    });
    setVisible(current);
  }

  function idle() {
    busy = false;
    if (modeDirty) applyMode();
  }

  wide.addEventListener('change', () => (busy ? (modeDirty = true) : applyMode()));

  // The sheet that turns between two openings, and what lies under it.
  function sheet(from, to) {
    const fwd = to > from;
    const [a, b] = fwd ? [from, to] : [to, from];
    const front = rightOf(a);
    const back = leftOf(b);
    for (const i of [rightOf(to), leftOf(to)]) if (i !== null) bodyOf(i).scrollTop = 0;
    return {
      fwd,
      front,
      under: [leftOf(a), rightOf(b)].filter((i) => i !== null),
      opts: { scrollTop: fwd ? bodyOf(front).scrollTop : 0, back: back === null ? null : pages[back], spread },
    };
  }

  async function go(index) {
    dropPeek(); // a corner lifted by hovering shouldn't block a click or key
    index = clamp(index, 0, n - 1);
    const from = openingOf(current);
    const to = openingOf(index);
    if (from === to || busy) return;

    if (reducedMotion.matches) {
      for (const i of shown(to)) bodyOf(i).scrollTop = 0;
      setVisible(index);
      return;
    }

    busy = true;
    const s = sheet(from, to);
    show(s.under);
    await flip(stack, pages[s.front], { from: s.fwd ? 0 : 1, to: s.fwd ? 1 : 0, ...s.opts });
    setVisible(index);
    idle();
  }

  const step = (d) => go(firstOf(clamp(openingOf(current) + d, 0, lastOpening())));
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));

  stack.addEventListener('click', (e) => {
    const target = e.target.closest('[data-goto]');
    if (target) go(Number(target.dataset.goto) - 1);
    else if (e.target.closest('.dog-ear')) step(1); // a tap on the corner
  });

  // ---- Turning by hand ----
  // g is the sheet in hand: dir 1 turns forward, -1 brings the previous page back.
  let g = null;
  let press = null; // a pointer that is down but hasn't moved far enough to count as a drag
  let swallowClick = false;

  const pageWidth = () => (spread ? stack.clientWidth / 2 : stack.clientWidth);

  // Which way a grab at this point would turn: the outer edges are handles.
  function zone(e) {
    if (e.target.closest?.(ENLARGEABLE)) return 0; // a photo opens full size instead
    const r = stack.getBoundingClientRect();
    const edge = spread ? EDGE / 2 : EDGE;
    const fx = (e.clientX - r.left) / r.width;
    const o = openingOf(current);
    if (fx > 1 - edge && o < lastOpening()) return 1;
    if (fx < edge && o > 0) return -1;
    return 0;
  }

  function pickUp(dir) {
    busy = true;
    const from = openingOf(current);
    const s = sheet(from, from + dir);
    const leaf = createLeaf(stack, pages[s.front], s.opts);
    show(s.under);
    const p = dir > 0 ? 0 : 1;
    leaf.render(p);
    g = { dir, leaf, p, target: p, dragging: false, settling: false, last: performance.now() };
    stack.classList.add('is-turning');
    requestAnimationFrame(follow);
  }

  // Ease the sheet toward where the hand is.
  function follow(now) {
    if (!g || g.settling) return;
    const dt = Math.min(0.05, (now - g.last) / 1000);
    g.last = now;
    g.p += (g.target - g.p) * (1 - Math.exp(-dt * (g.dragging ? 22 : 12)));
    g.leaf.render(g.p);
    requestAnimationFrame(follow);
  }

  // Put a hover-lifted corner straight back down, without animating.
  function dropPeek() {
    if (!g || g.dragging || (g.settling && !g.peek)) return;
    g.aborted = true;
    g.leaf.remove();
    g = null;
    show(shown(openingOf(current)));
    stack.classList.remove('is-turning');
    idle();
  }

  // Let go: finish the turn or drop the sheet back.
  async function release(complete) {
    const s = g;
    s.settling = true;
    s.peek = !s.dragging && !complete; // just a hover lift falling back
    stack.classList.remove('is-grabbing');
    const end = complete === (s.dir > 0) ? 1 : 0;
    await animateLeaf(s.leaf, s.p, end, 220 + 600 * Math.abs(end - s.p), easeOut);
    if (s.aborted) return;
    s.leaf.remove();
    setVisible(complete ? firstOf(openingOf(current) + s.dir) : current);
    g = null;
    stack.classList.remove('is-turning');
    idle();
  }

  stack.addEventListener('pointermove', (e) => {
    if (reducedMotion.matches) return;

    // Hovering with a mouse: lift the corner near the right edge.
    if (!press && e.pointerType === 'mouse' && !e.buttons) {
      const z = zone(e);
      stack.classList.toggle('can-grab', !!z);
      if (g && !g.dragging && !g.settling && z !== 1) release(false);
      else if (!g && !busy && z === 1) pickUp(1);
      if (g && !g.dragging && !g.settling) {
        const r = stack.getBoundingClientRect();
        const edge = (spread ? EDGE / 2 : EDGE) * r.width;
        const near = clamp(e.clientX - (r.right - edge), 0, edge) / edge;
        g.target = PEEK * (0.4 + 0.6 * near);
      }
      return;
    }

    if (!press || e.pointerId !== press.id) return;
    const dx = e.clientX - press.x0;
    const dy = e.clientY - press.y0;

    if (!press.started) {
      if (Math.hypot(dx, dy) < 8) return;
      // Mostly vertical: it's a scroll, not a page turn.
      if (Math.abs(dy) > Math.abs(dx)) return void (press = null);
      const dir = press.dir || (dx < 0 ? 1 : -1);
      const o = openingOf(current) + dir;
      if (o < 0 || o > lastOpening()) return void (press = null);
      if (g && (g.settling || g.dir !== dir)) return void (press = null);
      if (!g && busy) return void (press = null);
      if (!g) pickUp(dir);
      press.started = true;
      press.x0 = e.clientX;
      press.cos0 = Math.cos(g.p * Math.PI);
      press.lastX = e.clientX;
      press.lastT = e.timeStamp;
      press.vel = 0;
      g.dragging = true;
      try {
        stack.setPointerCapture(e.pointerId); // keep following the drag off the page
      } catch {}
      stack.classList.add('is-grabbing');
      getSelection()?.removeAllRanges();
    }

    // Keep the sheet's free edge moving with the hand. In a spread the edge
    // really follows the hand across both pages; a single page needs only one
    // page width of travel to reach the spine.
    const w = pageWidth();
    const gain = spread ? 1 : 2;
    const p = Math.acos(clamp(press.cos0 + (gain * (e.clientX - press.x0)) / w, -1, 1)) / Math.PI;
    g.target = p;

    // Track flick speed (progress per second).
    const dt = Math.max(1, e.timeStamp - press.lastT) / 1000;
    const v = (-(e.clientX - press.lastX) / (w * (spread ? 2 : 1))) / dt;
    press.vel += (v - press.vel) * 0.5;
    press.lastX = e.clientX;
    press.lastT = e.timeStamp;
  });

  stack.addEventListener('pointerdown', (e) => {
    swallowClick = false;
    if (reducedMotion.matches || e.button !== 0 || (g && g.settling)) return;
    // Mouse and pen grab at the edges; a finger can swipe anywhere on the page.
    const dir = e.pointerType === 'touch' ? 0 : zone(e);
    if (e.pointerType !== 'touch' && !dir) return;
    press = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dir, started: false };
  });

  function up(e, cancelled) {
    if (!press || e.pointerId !== press.id) return;
    const p = press;
    press = null;
    if (p.started && g && !g.settling) {
      swallowClick = true;
      const still = e.timeStamp - p.lastT > 120; // held still before letting go: no flick
      const flick = still ? 0 : clamp(p.vel * 0.15, -0.35, 0.35);
      const ahead = g.target + flick;
      release(!cancelled && (g.dir > 0 ? ahead > 0.5 : ahead < 0.5));
    } else if (!p.started && !cancelled && g && !g.settling && g.dir > 0) {
      // A click on the lifted corner turns the page.
      swallowClick = true;
      release(true);
    }
  }
  addEventListener('pointerup', (e) => up(e, false)); // window: the press may end off the page
  addEventListener('pointercancel', (e) => up(e, true));
  stack.addEventListener('pointerleave', (e) => {
    stack.classList.remove('can-grab');
    if (!press && e.pointerType === 'mouse' && g && !g.dragging && !g.settling) release(false);
  });
  // Don't let the end of a drag click a link underneath it.
  stack.addEventListener('click', (e) => {
    if (!swallowClick) return;
    swallowClick = false;
    e.stopImmediatePropagation();
    e.preventDefault();
  }, true);

  // Arrow keys turn pages while the magazine is on screen.
  let onScreen = false;
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
  }, { threshold: 0.5 }).observe(stack);
  document.addEventListener('keydown', (e) => {
    if (!onScreen || e.altKey || e.ctrlKey || e.metaKey) return;
    if (document.querySelector('dialog[open]')) return; // a photo is open full size
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });

  applyMode();
  return { go };
}
