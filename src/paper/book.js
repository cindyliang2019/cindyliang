// Shows one newspaper page at a time and turns pages in 3D.
// Buttons, arrow keys and contents links all turn pages. The page can also
// be turned by hand: hover the right edge and the corner lifts, then drag it
// (or swipe on a phone). Let go past halfway, or with a flick, and it turns;
// otherwise it falls back.

import { flip, createLeaf, animateLeaf } from './flip.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const EDGE = 0.15; // share of the page width that works as a grab handle
const PEEK = 0.08; // how far the corner lifts when hovered
const easeOut = (t) => 1 - (1 - t) ** 3;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function createBook(root, pages) {
  const stack = root.querySelector('[data-book]');
  const prev = root.querySelector('[data-prev]');
  const next = root.querySelector('[data-next]');
  const indicator = root.querySelector('[data-indicator]');
  let current = 0;
  let busy = false;

  stack.append(...pages);

  // A dog-eared corner on every page but the last: a cue that it turns.
  // It lives inside the page, so it rides along with the page as it flips.
  for (const page of pages.slice(0, -1)) {
    const ear = document.createElement('div');
    ear.className = 'dog-ear';
    ear.setAttribute('aria-hidden', 'true');
    page.append(ear);
  }

  const show = (index) => pages.forEach((p, i) => (p.hidden = i !== index));
  const bodyOf = (i) => pages[i].querySelector('.page-body');

  function setVisible(index) {
    current = index;
    show(current);
    prev.disabled = current === 0;
    next.disabled = current === pages.length - 1;
    indicator.textContent = `Page ${current + 1} of ${pages.length}`;
  }

  async function go(index) {
    index = clamp(index, 0, pages.length - 1);
    if (index === current || busy) return;
    bodyOf(index).scrollTop = 0;

    if (reducedMotion.matches) {
      setVisible(index);
      return;
    }

    busy = true;
    if (index > current) {
      // Lift the current page and turn it over, revealing the new one.
      const leaving = pages[current];
      const scrollTop = bodyOf(current).scrollTop;
      setVisible(index);
      await flip(stack, leaving, { from: 0, to: 1, scrollTop });
    } else {
      // Bring the earlier page back over from the left.
      await flip(stack, pages[index], { from: 1, to: 0 });
      setVisible(index);
    }
    busy = false;
  }

  prev.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));

  stack.addEventListener('click', (e) => {
    const target = e.target.closest('[data-goto]');
    if (target) go(Number(target.dataset.goto) - 1);
    else if (e.target.closest('.dog-ear')) go(current + 1); // a tap on the corner
  });

  // ---- Turning by hand ----
  // g is the page in hand: dir 1 turns forward, -1 brings the previous page back.
  let g = null;
  let press = null; // a pointer that is down but hasn't moved far enough to count as a drag
  let swallowClick = false;

  function zone(e) {
    const r = stack.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width;
    if (fx > 1 - EDGE && current < pages.length - 1) return 1;
    if (fx < EDGE && current > 0) return -1;
    return 0;
  }

  function pickUp(dir) {
    busy = true;
    const index = dir > 0 ? current : current - 1;
    bodyOf(dir > 0 ? current + 1 : index).scrollTop = 0;
    const leaf = createLeaf(stack, pages[index], bodyOf(index).scrollTop);
    if (dir > 0) show(current + 1); // the next page shows under the lifted corner
    const p = dir > 0 ? 0 : 1;
    leaf.render(p);
    g = { dir, leaf, p, target: p, dragging: false, settling: false, last: performance.now() };
    stack.classList.add('is-turning');
    requestAnimationFrame(follow);
  }

  // Ease the leaf toward where the hand is.
  function follow(now) {
    if (!g || g.settling) return;
    const dt = Math.min(0.05, (now - g.last) / 1000);
    g.last = now;
    g.p += (g.target - g.p) * (1 - Math.exp(-dt * (g.dragging ? 22 : 12)));
    g.leaf.render(g.p);
    requestAnimationFrame(follow);
  }

  // Let go: finish the turn or drop the page back.
  async function release(complete) {
    const s = g;
    s.settling = true;
    stack.classList.remove('is-grabbing');
    const end = complete === (s.dir > 0) ? 1 : 0;
    await animateLeaf(s.leaf, s.p, end, 220 + 600 * Math.abs(end - s.p), easeOut);
    s.leaf.remove();
    if (complete) setVisible(current + s.dir);
    else show(current);
    g = null;
    busy = false;
    stack.classList.remove('is-turning');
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
        const near = clamp((e.clientX - r.left) / r.width - (1 - EDGE), 0, EDGE) / EDGE;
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
      if (current + dir < 0 || current + dir >= pages.length) return void (press = null);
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

    // Keep the page's free edge moving with the hand: a full page width of
    // travel carries it from the right side to the spine.
    const w = stack.clientWidth;
    const p = Math.acos(clamp(press.cos0 + (2 * (e.clientX - press.x0)) / w, -1, 1)) / Math.PI;
    g.target = p;

    // Track flick speed (progress per second).
    const dt = Math.max(1, e.timeStamp - press.lastT) / 1000;
    const v = (-(e.clientX - press.lastX) / w) / dt;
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

  // Arrow keys turn pages while the newspaper is on screen.
  let onScreen = false;
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
  }, { threshold: 0.5 }).observe(stack);
  document.addEventListener('keydown', (e) => {
    if (!onScreen || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') go(current + 1);
    if (e.key === 'ArrowLeft') go(current - 1);
  });

  setVisible(0);
  return { go };
}
