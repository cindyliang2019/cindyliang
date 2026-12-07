// A 3D page turn with a curved lift.
//
// The turning page ("leaf") is a copy of the page cut into vertical strips.
// Each strip is nested in the one before it and rotates a little more, so
// the leaf bends like paper: the free edge leads, the spine side follows.
// Each strip is shaded by the angle it faces, and the leaf casts a shadow
// on the page underneath.

const STRIPS = 6;
const MAX_BEND = 55; // degrees of extra curl at the middle of the turn
const DEG = Math.PI / 180;

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function div(className) {
  const d = document.createElement('div');
  d.className = className;
  return d;
}

// A copy of `page` shown inside a strip, shifted so the strip shows its slice.
function sliceOf(page, offset, W, H) {
  const copy = page.cloneNode(true);
  copy.hidden = false;
  copy.classList.add('page-copy');
  Object.assign(copy.style, { left: `${offset}px`, width: `${W}px`, height: `${H}px` });
  return copy;
}

// Builds the turning sheet: `page` on its front and, optionally, `back` on its
// reverse (the left page of the next spread). In a spread the sheet sits on
// the right half and turns over the spine. Returns render(p) to pose it
// (0 = flat on the right, 1 = turned over to the left) and remove().
export function createLeaf(stack, page, { scrollTop = 0, back = null, spread = false } = {}) {
  const W = spread ? stack.clientWidth / 2 : stack.clientWidth;
  const H = stack.clientHeight;
  const sw = W / STRIPS;

  const leaf = div('leaf');
  leaf.setAttribute('aria-hidden', 'true');
  leaf.inert = true;
  const under = div('leaf-shadow');
  if (spread) leaf.style.left = under.style.left = `${W}px`;

  const strips = [];
  let parent = leaf;
  for (let k = 0; k < STRIPS; k++) {
    const strip = div('strip');
    Object.assign(strip.style, { left: `${k ? sw : 0}px`, width: `${sw + 1}px`, height: `${H}px` }); // +1px hides seams

    const face = div('strip-face');
    const copy = sliceOf(page, -k * sw, W, H);
    const shade = div('strip-shade');
    face.append(copy, shade);

    // The reverse is mirrored, so strip k shows the back page's slice counted from the right.
    const rear = div('strip-back');
    if (back) rear.append(sliceOf(back, -(STRIPS - 1 - k) * sw, W, H));
    const backShade = div('strip-shade');
    rear.append(backShade);

    strip.append(face, rear);
    parent.append(strip);
    parent = strip;
    strips.push({ strip, shade, backShade, body: copy.querySelector('.page-body') });
  }

  stack.append(under, leaf);
  const ears = leaf.querySelectorAll('.dog-ear');
  for (const s of strips) if (s.body) s.body.scrollTop = scrollTop;
  for (const b of leaf.querySelectorAll('.strip-back .page-body')) b.scrollTop = 0;

  const frontShade = (a) => (1 - Math.cos(a * DEG)) * 0.28;
  const backShadeOf = (a) => (1 + Math.cos(a * DEG)) * 0.28;

  function render(p) {
    // The dog-ear unfolds as the page starts to lift, so the page turns flat.
    const fold = Math.max(0, 1 - p / 0.15);
    for (const ear of ears) ear.style.transform = `scale(${fold})`;
    const base = -180 * p;
    const per = (Math.sin(p * Math.PI) * MAX_BEND) / (STRIPS - 1);
    const totals = strips.map((_, k) => base - per * k);

    let x = 0;
    let edge = 0;
    strips.forEach((s, k) => {
      s.strip.style.transform = `rotateY(${k ? -per : base}deg)`;
      const before = totals[Math.max(0, k - 1)];
      const after = totals[Math.min(STRIPS - 1, k + 1)];
      const mid = totals[k];
      const f0 = (frontShade(before) + frontShade(mid)) / 2;
      const f1 = (frontShade(mid) + frontShade(after)) / 2;
      s.shade.style.background = `linear-gradient(to right, rgb(0 0 0 / ${f0}), rgb(0 0 0 / ${f1}))`;
      const b0 = (backShadeOf(before) + backShadeOf(mid)) / 2;
      const b1 = (backShadeOf(mid) + backShadeOf(after)) / 2;
      s.backShade.style.background = `linear-gradient(to left, rgb(0 0 0 / ${b0}), rgb(0 0 0 / ${b1}))`;
      x += sw * Math.cos(mid * DEG);
      edge = Math.max(edge, x);
    });

    // Shadow the leaf throws onto the page underneath, just past its edge.
    const strength = Math.min(0.35, Math.sin(p * Math.PI) * 1.2);
    under.style.background = `linear-gradient(to right, transparent ${edge - 1}px, rgb(0 0 0 / ${strength}) ${edge}px, transparent ${edge + 140}px)`;
  }

  return {
    render,
    remove() {
      leaf.remove();
      under.remove();
    },
  };
}

// Animates a leaf from progress `from` to `to`.
export function animateLeaf(leaf, from, to, duration = 900, easing = ease) {
  return new Promise((resolve) => {
    const start = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      leaf.render(from + (to - from) * easing(t));
      if (t < 1) requestAnimationFrame(frame);
      else resolve();
    }
    leaf.render(from);
    requestAnimationFrame(frame);
  });
}

// Turns `page` from progress `from` to `to` in one go (buttons, keys, links).
export async function flip(stack, page, { from, to, duration = 900, ...sheet }) {
  const leaf = createLeaf(stack, page, sheet);
  await animateLeaf(leaf, from, to, duration);
  leaf.remove();
}
