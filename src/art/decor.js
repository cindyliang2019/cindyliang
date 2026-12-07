// Small watercolor pieces that decorate single pages: bread, garden borders,
// and the Westie with the robin. One motif per page keeps it calm.
// Original art, drawn in code. Each function returns { svg, w, h }.

import { rng } from './kit.js';

const f = (n) => Math.round(n * 10) / 10;
let uid = 0;
const id = (name) => `${name}${uid++}`;

const FILTERS = `
<filter id="dwc" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves="3" seed="6" result="warp"/>
  <feDisplacementMap in="SourceGraphic" in2="warp" scale="7" xChannelSelector="R" yChannelSelector="G" result="shape"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="13" result="blot"/>
  <feColorMatrix in="blot" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.5 1.12" result="blotA"/>
  <feComposite in="shape" in2="blotA" operator="in" result="pigment"/>
  <feMorphology in="shape" operator="erode" radius="1.6" result="inner"/>
  <feComposite in="shape" in2="inner" operator="out" result="rim"/>
  <feColorMatrix in="rim" type="matrix" values="0.7 0 0 0 0  0 0.65 0 0 0  0 0 0.6 0 0  0 0 0 0.5 0" result="rimDark"/>
  <feMerge><feMergeNode in="pigment"/><feMergeNode in="rimDark"/></feMerge>
</filter>
<filter id="dsoft" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="3" result="warp"/>
  <feDisplacementMap in="SourceGraphic" in2="warp" scale="9" xChannelSelector="R" yChannelSelector="G" result="shape"/>
  <feGaussianBlur in="shape" stdDeviation="2.2"/>
</filter>
<filter id="dblur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="10"/></filter>`;

const doc = (w, h, body, defs = '') => ({
  w,
  h,
  svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>${FILTERS}${defs}</defs>${body}</svg>`,
});

const shadow = (cx, cy, rx, ry, o = 0.18) =>
  `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="#6b4a2a" opacity="${o}" filter="url(#dblur)"/>`;

// ================= Bread =================

function saltRoll(cx, cy, s, rot, rand) {
  const g = id('roll');
  const clip = id('rollc');
  const rx = 150 * s;
  const ry = 92 * s;
  const shape = `M${f(cx - rx)} ${f(cy + ry * 0.1)} C${f(cx - rx)} ${f(cy - ry * 1.05)} ${f(cx + rx * 0.2)} ${f(cy - ry * 1.15)} ${f(cx + rx)} ${f(cy - ry * 0.2)} C${f(cx + rx * 1.08)} ${f(cy + ry * 0.6)} ${f(cx + rx * 0.3)} ${f(cy + ry * 1.05)} ${f(cx - rx * 0.4)} ${f(cy + ry * 0.95)} C${f(cx - rx * 0.9)} ${f(cy + ry * 0.85)} ${f(cx - rx)} ${f(cy + ry * 0.5)} ${f(cx - rx)} ${f(cy + ry * 0.1)}Z`;
  let s2 = `<radialGradient id="${g}" cx="0.45" cy="0.35" r="0.75"><stop offset="0" stop-color="#f7c072"/><stop offset="0.55" stop-color="#ee9a3c"/><stop offset="1" stop-color="#d9772a"/></radialGradient>`;
  s2 += `<clipPath id="${clip}"><path d="${shape}"/></clipPath>`;
  let body = shadow(cx + 10 * s, cy + ry * 0.9, rx * 0.95, ry * 0.3);
  body += `<g transform="rotate(${f(rot)} ${f(cx)} ${f(cy)})">`;
  body += `<g filter="url(#dwc)"><path d="${shape}" fill="url(#${g})"/></g>`;
  // The pale spiral where the dough was rolled.
  let bands = '';
  for (let i = 0; i < 4; i++) {
    const x = cx - rx * 0.62 + i * rx * 0.42;
    bands += `<path d="M${f(x - rx * 0.1)} ${f(cy - ry * 1.1)} C${f(x + rx * 0.12)} ${f(cy - ry * 0.4)} ${f(x + rx * 0.08)} ${f(cy + ry * 0.4)} ${f(x - rx * 0.1)} ${f(cy + ry * 1.1)}" stroke="#fde3b4" stroke-width="${f(11 * s)}" fill="none" opacity="0.85" stroke-linecap="round"/>`;
  }
  body += `<g clip-path="url(#${clip})"><g filter="url(#dsoft)">${bands}</g>`;
  body += `<ellipse cx="${f(cx - rx * 0.1)}" cy="${f(cy - ry * 0.45)}" rx="${f(rx * 0.55)}" ry="${f(ry * 0.25)}" fill="#fff3d6" opacity="0.35" filter="url(#dblur)"/></g>`;
  // Flakes of salt.
  for (let i = 0; i < 14; i++) {
    const x = cx - rx * 0.6 + rand() * rx * 1.2;
    const y = cy - ry * 0.55 + rand() * ry * 0.4;
    const r = (3 + rand() * 4) * s;
    body += `<rect x="${f(x)}" y="${f(y)}" width="${f(r)}" height="${f(r * 0.8)}" rx="${f(r * 0.3)}" fill="#fffdf6" transform="rotate(${f(rand() * 90)} ${f(x)} ${f(y)})"/>`;
  }
  body += '</g>';
  return { defs: s2, body };
}

function boule(cx, cy, r, rand) {
  const g = id('boule');
  const clip = id('boulec');
  let defs = `<radialGradient id="${g}" cx="0.42" cy="0.38" r="0.7"><stop offset="0" stop-color="#f1cf9c"/><stop offset="0.5" stop-color="#d99b5a"/><stop offset="1" stop-color="#a8622c"/></radialGradient>`;
  const shape = `M${f(cx - r)} ${f(cy)} C${f(cx - r)} ${f(cy - r * 0.95)} ${f(cx + r)} ${f(cy - r * 0.95)} ${f(cx + r)} ${f(cy)} C${f(cx + r)} ${f(cy + r * 0.82)} ${f(cx - r)} ${f(cy + r * 0.82)} ${f(cx - r)} ${f(cy)}Z`;
  defs += `<clipPath id="${clip}"><path d="${shape}"/></clipPath>`;
  let body = shadow(cx + 8, cy + r * 0.7, r * 0.95, r * 0.22);
  body += `<g filter="url(#dwc)"><path d="${shape}" fill="url(#${g})"/></g>`;
  // Swirls of crust.
  let swirl = '';
  for (let i = 0; i < 9; i++) {
    const a = rand() * Math.PI * 2;
    const d = r * (0.3 + rand() * 0.5);
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d * 0.8;
    swirl += `<path d="M${f(x - 30)} ${f(y)} q30 ${f(-14 - rand() * 10)} 60 0" stroke="#f6dfb8" stroke-width="7" fill="none" opacity="0.55" stroke-linecap="round" transform="rotate(${f(rand() * 60 - 30)} ${f(x)} ${f(y)})"/>`;
  }
  body += `<g clip-path="url(#${clip})"><g filter="url(#dsoft)">${swirl}</g></g>`;
  // The scored cross, opened up in the oven.
  for (const a of [-38, 42]) {
    body += `<g transform="rotate(${a} ${f(cx)} ${f(cy - r * 0.08)})" filter="url(#dsoft)"><path d="M${f(cx - r * 0.62)} ${f(cy - r * 0.08)} Q${f(cx)} ${f(cy - r * 0.2)} ${f(cx + r * 0.62)} ${f(cy - r * 0.08)}" stroke="#8a4a1e" stroke-width="${f(r * 0.1)}" fill="none" stroke-linecap="round"/><path d="M${f(cx - r * 0.5)} ${f(cy - r * 0.12)} Q${f(cx)} ${f(cy - r * 0.22)} ${f(cx + r * 0.5)} ${f(cy - r * 0.12)}" stroke="#f3cf95" stroke-width="${f(r * 0.03)}" fill="none" stroke-linecap="round" opacity="0.8"/></g>`;
  }
  for (let i = 0; i < 18; i++) {
    const a = rand() * Math.PI * 2;
    const d = rand() * r * 0.7;
    body += `<circle cx="${f(cx + Math.cos(a) * d)}" cy="${f(cy + Math.sin(a) * d * 0.7)}" r="${f(1.5 + rand() * 2.5)}" fill="#fffaf0" opacity="0.7"/>`;
  }
  return { defs, body };
}

function baguette(cx, cy, len, angle, rand) {
  const g = id('bag');
  const w = len * 0.17;
  const defs = `<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4c47a"/><stop offset="0.5" stop-color="#e39a45"/><stop offset="1" stop-color="#b8692c"/></linearGradient>`;
  let body = `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(angle)})">`;
  body += shadow(10, w * 0.7, len * 0.5, w * 0.35);
  body += `<g filter="url(#dwc)"><rect x="${f(-len / 2)}" y="${f(-w / 2)}" width="${f(len)}" height="${f(w)}" rx="${f(w / 2)}" fill="url(#${g})"/></g>`;
  let slashes = '';
  for (let i = 0; i < 5; i++) {
    const x = -len * 0.36 + i * len * 0.18;
    slashes += `<path d="M${f(x - len * 0.05)} ${f(w * 0.22)} Q${f(x)} ${f(-w * 0.05)} ${f(x + len * 0.06)} ${f(-w * 0.3)}" stroke="#a65d24" stroke-width="${f(w * 0.2)}" fill="none" stroke-linecap="round" opacity="0.65"/>`;
    slashes += `<path d="M${f(x - len * 0.04)} ${f(w * 0.16)} Q${f(x)} ${f(-w * 0.04)} ${f(x + len * 0.05)} ${f(-w * 0.24)}" stroke="#fbe2b4" stroke-width="${f(w * 0.1)}" fill="none" stroke-linecap="round"/>`;
  }
  body += `<g filter="url(#dsoft)">${slashes}</g></g>`;
  return { defs, body };
}

function crumbs(cx, cy, spread, n, rand) {
  let s = '';
  for (let i = 0; i < n; i++) {
    s += `<circle cx="${f(cx + (rand() - 0.5) * spread)}" cy="${f(cy + (rand() - 0.5) * spread * 0.4)}" r="${f(2 + rand() * 4)}" fill="${rand() < 0.5 ? '#c98b4a' : '#e2ad6a'}" opacity="0.8"/>`;
  }
  return s;
}

function join(parts) {
  return { defs: parts.map((p) => p.defs || '').join(''), body: parts.map((p) => p.body || p).join('') };
}

export function breadTrio() {
  uid = 0;
  const rand = rng(11);
  const p = join([
    baguette(470, 190, 560, -24, rand),
    boule(230, 300, 170, rand),
    saltRoll(560, 380, 0.95, -8, rand),
    crumbs(380, 470, 240, 10, rand),
  ]);
  return doc(800, 520, p.body, p.defs);
}

export function breadRoll() {
  uid = 0;
  const rand = rng(22);
  const p = join([saltRoll(250, 170, 1.15, -12, rand), crumbs(250, 300, 300, 9, rand)]);
  return doc(500, 340, p.body, p.defs);
}

export function breadPair() {
  uid = 0;
  const rand = rng(33);
  const p = join([baguette(420, 210, 600, 18, rand), boule(600, 330, 150, rand), crumbs(300, 400, 260, 9, rand)]);
  return doc(800, 480, p.body, p.defs);
}

// ================= Garden borders =================
// A lush, painterly strip of foliage and flowers along the foot of a page.

const GREENS = ['#24564c', '#2f6a55', '#457f59', '#64a05c', '#8fbf62', '#bcd97a'];

function leaf(x, y, len, angle, color, opacity = 1) {
  const w = len * 0.42;
  return `<path d="M0 0 Q${f(len * 0.45)} ${f(-w)} ${f(len)} 0 Q${f(len * 0.45)} ${f(w)} 0 0Z" fill="${color}" opacity="${opacity}" transform="translate(${f(x)} ${f(y)}) rotate(${f(angle)})"/>`;
}

function rose(x, y, r, rand) {
  const tones = rand() < 0.5 ? ['#e7737a', '#f39a98', '#fbc2bb', '#c9525f'] : ['#ef8f86', '#f7b0a2', '#fdd3c8', '#d6646a'];
  let s = '';
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + rand();
    s += `<ellipse cx="${f(x + Math.cos(a) * r * 0.45)}" cy="${f(y + Math.sin(a) * r * 0.4)}" rx="${f(r * 0.55)}" ry="${f(r * 0.45)}" fill="${tones[i % 2]}"/>`;
  }
  s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.5)}" fill="${tones[2]}" opacity="0.8"/>`;
  s += `<path d="M${f(x - r * 0.3)} ${f(y)} a${f(r * 0.3)} ${f(r * 0.26)} 0 1 1 ${f(r * 0.45)} ${f(r * 0.1)}" stroke="${tones[3]}" stroke-width="${f(r * 0.12)}" fill="none" stroke-linecap="round" opacity="0.8"/>`;
  return `<g filter="url(#dwc)">${s}</g>`;
}

function blossom(x, y, r, color) {
  let s = '';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 360;
    s += `<ellipse cx="${f(r * 0.55)}" cy="0" rx="${f(r * 0.55)}" ry="${f(r * 0.3)}" fill="${color}" transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"/>`;
  }
  return s + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.22)}" fill="#f6d36b"/>`;
}

function sunflower(x, y, r, rand) {
  let s = '';
  for (let k = 0; k < 2; k++) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 360 + k * 11 + rand() * 6;
      s += `<ellipse cx="${f(r * 0.72)}" cy="0" rx="${f(r * 0.42)}" ry="${f(r * 0.13)}" fill="${k ? '#f6c63a' : '#e7a527'}" transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"/>`;
    }
  }
  s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.42)}" fill="#6b4320"/>`;
  s += `<circle cx="${f(x - r * 0.08)}" cy="${f(y - r * 0.08)}" r="${f(r * 0.24)}" fill="#8c5a2b" opacity="0.7"/>`;
  for (let i = 0; i < 10; i++) {
    const a = rand() * Math.PI * 2;
    const d = rand() * r * 0.36;
    s += `<circle cx="${f(x + Math.cos(a) * d)}" cy="${f(y + Math.sin(a) * d)}" r="${f(r * 0.03)}" fill="#3a2410"/>`;
  }
  return `<g filter="url(#dwc)">${s}</g>`;
}

export function garden(seed = 1, { sunflowers = false, roses = true } = {}) {
  uid = 0;
  const W = 1700;
  const H = 600;
  const rand = rng(seed);
  // Height of the foliage at x: soft hills of green.
  const hills = Array.from({ length: 5 }, () => [rand() * W, 120 + rand() * 160, 160 + rand() * 260]);
  const top = (x) => H - Math.max(...hills.map(([hx, h, w]) => h * Math.exp(-(((x - hx) / w) ** 2)))) - 140;

  // A solid wash of deep green underneath, so no paper shows through the bushes.
  const basePts = [];
  for (let x = -20; x <= W + 20; x += 40) basePts.push(`${f(x)},${f(top(x) + 70)}`);
  const base = `<polygon points="-20,${H + 20} ${basePts.join(' ')} ${W + 20},${H + 20}" fill="#2c6151"/>`;
  let back = '';
  for (let i = 0; i < 70; i++) {
    const x = rand() * W;
    const y = top(x) + 40 + rand() * (H - top(x));
    back += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(60 + rand() * 90)}" ry="${f(40 + rand() * 60)}" fill="${GREENS[i % 2]}" opacity="0.8"/>`;
  }

  // Sunflowers stand up out of the bushes.
  let tall = '';
  if (sunflowers) {
    const n = 4;
    for (let i = 0; i < n; i++) {
      const x = 180 + (i / (n - 1)) * (W - 360) + (rand() - 0.5) * 120;
      const y = 70 + rand() * 120;
      const r = 48 + rand() * 18;
      let stem = `<path d="M${f(x)} ${f(y + r * 0.5)} C${f(x - 10)} ${f(y + 160)} ${f(x + 14)} ${f(y + 260)} ${f(x)} ${H}" stroke="#4f8a45" stroke-width="9" fill="none"/>`;
      for (let k = 0; k < 3; k++) {
        const ly = y + 120 + k * 90;
        stem += leaf(x, ly, 80 + rand() * 30, k % 2 ? -150 : -30, GREENS[3 + (k % 2)]);
      }
      tall += `<g filter="url(#dsoft)">${stem}</g>` + sunflower(x, y, r, rand);
    }
  }

  // Layers of leaves, darker behind, lighter in front.
  let leaves = '';
  const items = [];
  for (let i = 0; i < 360; i++) {
    const x = rand() * W;
    const t = top(x);
    const y = t + rand() * (H - t + 20);
    const depth = (y - t) / (H - t + 20);
    items.push({ y, s: leaf(x, y, 34 + rand() * 50, -90 + (rand() - 0.5) * 150, GREENS[Math.min(5, Math.floor((1 - depth) * 4 + rand() * 2.5))], 0.9) });
  }
  items.sort((a, b) => a.y - b.y);
  leaves = items.map((i) => i.s).join('');

  let flowers = '';
  if (roses) {
    for (let i = 0; i < 9; i++) {
      const x = 80 + rand() * (W - 160);
      const y = top(x) + 50 + rand() * 160;
      flowers += rose(x, y, 30 + rand() * 16, rand);
    }
  }
  let small = '';
  for (let i = 0; i < 26; i++) {
    const x = rand() * W;
    const y = top(x) + 20 + rand() * 220;
    small += blossom(x, y, 7 + rand() * 6, rand() < 0.6 ? '#ef7a3c' : '#f3a35c');
  }
  for (let i = 0; i < 40; i++) {
    const x = rand() * W;
    const y = top(x) + rand() * 200;
    small += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2.5 + rand() * 3)}" fill="#fbfbf4" opacity="0.9"/>`;
  }
  // A few tall grass blades.
  let grass = '';
  for (let i = 0; i < 14; i++) {
    const x = rand() * W;
    const h = 120 + rand() * 160;
    grass += `<path d="M${f(x)} ${H} q${f((rand() - 0.5) * 60)} ${f(-h * 0.6)} ${f((rand() - 0.5) * 80)} ${f(-h)}" stroke="${rand() < 0.5 ? '#9cbf5e' : '#c8b46a'}" stroke-width="4" fill="none" opacity="0.8" stroke-linecap="round"/>`;
  }

  // Fade the top edge softly into the paper.
  const fade = id('gfade');
  const mask = id('gmask');
  const defs = `<linearGradient id="${fade}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.18" stop-color="#fff" stop-opacity="1"/></linearGradient><mask id="${mask}"><rect width="${W}" height="${H}" fill="url(#${fade})"/></mask>`;
  const body = `<g mask="url(#${mask})">${tall}<g filter="url(#dsoft)">${base}</g><g filter="url(#dblur)" opacity="0.6">${back}</g><g filter="url(#dsoft)">${back}</g><g filter="url(#dsoft)">${grass}</g><g filter="url(#dwc)">${leaves}</g>${flowers}<g filter="url(#dsoft)">${small}</g></g>`;
  return doc(W, H, body, defs);
}

// ================= The Westie and the robin =================

function gingham() {
  const p = id('ging');
  return {
    id: p,
    defs: `<pattern id="${p}" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><rect width="22" height="22" fill="#e3efe6"/><rect width="11" height="22" fill="#9cc2ab" opacity="0.55"/><rect width="22" height="11" fill="#9cc2ab" opacity="0.55"/></pattern>`,
  };
}

// A fluffy outline: an oval edged with soft, rounded scallops of fur.
function fluff(cx, cy, rx, ry, rand, tufts = 22, bump = 0.13) {
  const pts = [];
  for (let i = 0; i < tufts; i++) {
    const a = (i / tufts) * Math.PI * 2 + (rand() - 0.5) * 0.08;
    const k = 1 + (rand() - 0.5) * 0.05;
    pts.push([a, k]);
  }
  const at = (a, k) => [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  let [x0, y0] = at(...pts[0]);
  let d = `M${f(x0)} ${f(y0)}`;
  for (let i = 1; i <= tufts; i++) {
    const [a, k] = pts[i % tufts];
    const [pa] = pts[i - 1];
    const mid = (pa + (i === tufts ? a + Math.PI * 2 : a)) / 2;
    const [qx, qy] = at(mid, k + bump * (0.7 + rand() * 0.6));
    const [x, y] = at(a, k);
    d += ` Q${f(qx)} ${f(qy)} ${f(x)} ${f(y)}`;
  }
  return d + 'Z';
}

function furStrokes(cx, cy, rx, ry, n, rand, color = '#a9a49c') {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2;
    const d = 0.55 + rand() * 0.42;
    const x = cx + Math.cos(a) * rx * d;
    const y = cy + Math.sin(a) * ry * d;
    const l = 10 + rand() * 18;
    s += `<path d="M${f(x)} ${f(y)} l${f(Math.cos(a) * l)} ${f(Math.sin(a) * l + 4)}" stroke="${color}" stroke-width="${f(2 + rand() * 2.5)}" opacity="${f(0.35 + rand() * 0.3)}" stroke-linecap="round"/>`;
  }
  return s;
}

function westie(ox, oy, rand) {
  const g = gingham();
  let defs = g.defs;
  let s = shadow(ox, oy + 448, 220, 30, 0.22);
  const WHITE = '#fdfbf6';
  // Tail tuft peeking out at the side.
  s += `<g filter="url(#dwc)"><path d="M${f(ox + 160)} ${f(oy + 380)} q40 -60 22 -130 q-30 40 -50 110z" fill="${WHITE}"/></g>`;
  // Body, sitting: a soft pear shape.
  const body = `M${f(ox - 100)} ${f(oy + 30)} C${f(ox - 200)} ${f(oy + 120)} ${f(ox - 218)} ${f(oy + 330)} ${f(ox - 172)} ${f(oy + 418)} Q${f(ox)} ${f(oy + 458)} ${f(ox + 172)} ${f(oy + 418)} C${f(ox + 218)} ${f(oy + 330)} ${f(ox + 200)} ${f(oy + 120)} ${f(ox + 100)} ${f(oy + 30)}Z`;
  s += `<g filter="url(#dwc)"><path d="${body}" fill="${WHITE}"/></g>`;
  // Grey washes give the white fur its roundness.
  s += `<g filter="url(#dblur)" opacity="0.5"><ellipse cx="${f(ox - 160)}" cy="${f(oy + 290)}" rx="44" ry="120" fill="#c9c3ba"/><ellipse cx="${f(ox + 160)}" cy="${f(oy + 290)}" rx="44" ry="120" fill="#c9c3ba"/><ellipse cx="${f(ox)}" cy="${f(oy + 60)}" rx="110" ry="26" fill="#c9c3ba"/></g>`;
  s += `<g filter="url(#dsoft)">${furStrokes(ox, oy + 250, 185, 200, 34, rand)}</g>`;
  // Short front legs with round paws.
  for (const side of [-1, 1]) {
    const lx = ox + side * 54;
    s += `<g filter="url(#dsoft)"><path d="M${f(lx - 38)} ${f(oy + 250)} C${f(lx - 42)} ${f(oy + 340)} ${f(lx - 46)} ${f(oy + 400)} ${f(lx - 42)} ${f(oy + 426)} Q${f(lx)} ${f(oy + 462)} ${f(lx + 42)} ${f(oy + 426)} C${f(lx + 46)} ${f(oy + 400)} ${f(lx + 42)} ${f(oy + 340)} ${f(lx + 38)} ${f(oy + 250)}Z" fill="${WHITE}"/></g>`;
    s += `<path d="M${f(lx - 12)} ${f(oy + 448)} q2 -10 0 -16 M${f(lx + 12)} ${f(oy + 448)} q-2 -10 0 -16" stroke="#a9a49c" stroke-width="3" fill="none" opacity="0.55" stroke-linecap="round"/>`;
  }
  s += `<path d="M${f(ox)} ${f(oy + 300)} Q${f(ox + 3)} ${f(oy + 380)} ${f(ox)} ${f(oy + 440)}" stroke="#bdb7ad" stroke-width="5" fill="none" opacity="0.5" filter="url(#dsoft)"/>`;
  // Ears.
  for (const side of [-1, 1]) {
    const ex = ox + side * 88;
    s += `<g filter="url(#dwc)"><path d="M${f(ex - 46)} ${f(oy - 150)} L${f(ex + side * 16)} ${f(oy - 285)} L${f(ex + 46)} ${f(oy - 150)}Z" fill="${WHITE}"/></g>`;
    s += `<path d="M${f(ex - 22)} ${f(oy - 165)} L${f(ex + side * 12)} ${f(oy - 250)} L${f(ex + 22)} ${f(oy - 165)}Z" fill="#f3c6c8" opacity="0.8" filter="url(#dsoft)"/>`;
  }
  // Head: a big round puff of fur.
  const head = fluff(ox, oy - 90, 145, 130, rand, 22, 0.12);
  s += `<g filter="url(#dwc)"><path d="${head}" fill="${WHITE}"/></g>`;
  s += `<g filter="url(#dblur)" opacity="0.4"><ellipse cx="${f(ox)}" cy="${f(oy - 10)}" rx="120" ry="40" fill="#cfc9bf"/></g>`;
  s += `<g filter="url(#dsoft)">${furStrokes(ox, oy - 90, 145, 130, 26, rand)}</g>`;
  // Face.
  s += `<g filter="url(#dwc)"><ellipse cx="${f(ox)}" cy="${f(oy - 30)}" rx="78" ry="56" fill="#fffefa"/></g>`;
  s += `<g filter="url(#dsoft)" opacity="0.6">${furStrokes(ox, oy - 25, 78, 56, 14, rand, '#b8b2a8')}</g>`;
  for (const side of [-1, 1]) {
    s += `<circle cx="${f(ox + side * 52)}" cy="${f(oy - 100)}" r="12" fill="#2a2522"/><circle cx="${f(ox + side * 52 - 4)}" cy="${f(oy - 104)}" r="3.5" fill="#fff"/>`;
    s += `<ellipse cx="${f(ox + side * 80)}" cy="${f(oy - 60)}" rx="18" ry="11" fill="#f6b6b0" opacity="0.4" filter="url(#dblur)"/>`;
  }
  s += `<path d="M${f(ox - 22)} ${f(oy - 58)} Q${f(ox)} ${f(oy - 66)} ${f(ox + 22)} ${f(oy - 58)} Q${f(ox + 18)} ${f(oy - 32)} ${f(ox)} ${f(oy - 28)} Q${f(ox - 18)} ${f(oy - 32)} ${f(ox - 22)} ${f(oy - 58)}Z" fill="#2a2522"/>`;
  s += `<ellipse cx="${f(ox - 7)}" cy="${f(oy - 54)}" rx="6" ry="3.5" fill="#fff" opacity="0.6"/>`;
  s += `<path d="M${f(ox)} ${f(oy - 28)} l0 14 M${f(ox - 16)} ${f(oy - 8)} Q${f(ox)} ${f(oy + 2)} ${f(ox + 16)} ${f(oy - 8)}" stroke="#5a524c" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.7"/>`;
  // Sage gingham bandana, knotted at the side.
  const band = `M${f(ox - 132)} ${f(oy + 40)} Q${f(ox)} ${f(oy + 70)} ${f(ox + 132)} ${f(oy + 30)} L${f(ox + 20)} ${f(oy + 190)} Q${f(ox - 10)} ${f(oy + 200)} ${f(ox - 30)} ${f(oy + 180)}Z`;
  s += `<g filter="url(#dwc)"><path d="${band}" fill="url(#${g.id})"/></g>`;
  s += `<path d="M${f(ox - 132)} ${f(oy + 40)} Q${f(ox)} ${f(oy + 70)} ${f(ox + 132)} ${f(oy + 30)}" stroke="#7fa98f" stroke-width="5" fill="none" opacity="0.6" filter="url(#dsoft)"/>`;
  s += `<g filter="url(#dwc)"><path d="M${f(ox + 128)} ${f(oy + 30)} q40 -30 62 -6 q-30 6 -50 26z M${f(ox + 128)} ${f(oy + 34)} q46 6 56 34 q-32 -6 -54 -24z" fill="url(#${g.id})"/><circle cx="${f(ox + 130)}" cy="${f(oy + 33)}" r="12" fill="#a9cbb5"/></g>`;
  return { defs, body: s };
}

function robin(cx, cy, r, rand, { tilt = 0, paper = false } = {}) {
  const tweed = id('tweed');
  const defs = `<pattern id="${tweed}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#7c6a58"/><path d="M0 8L8 0" stroke="#6a5847" stroke-width="2"/><circle cx="2" cy="2" r="1" fill="#958370"/></pattern>`;
  let s = `<g transform="rotate(${f(tilt)} ${f(cx)} ${f(cy + r)})">`;
  // Tail and little feet.
  s += `<path d="M${f(cx - r * 0.25)} ${f(cy + r * 0.8)} L${f(cx - r * 0.35)} ${f(cy + r * 1.45)} L${f(cx + r * 0.35)} ${f(cy + r * 1.45)} L${f(cx + r * 0.25)} ${f(cy + r * 0.8)}Z" fill="#8a6a52" filter="url(#dwc)"/>`;
  s += `<path d="M${f(cx - r * 0.25)} ${f(cy + r * 0.95)} l-4 18 m4 -18 l6 18 M${f(cx + r * 0.25)} ${f(cy + r * 0.95)} l-6 18 m6 -18 l4 18" stroke="#8a5a3a" stroke-width="4" stroke-linecap="round"/>`;
  // A round little body: brown back, orange breast, cream belly.
  s += `<g filter="url(#dwc)"><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r * 0.92)}" ry="${f(r)}" fill="#9a785c"/></g>`;
  s += `<g filter="url(#dsoft)"><ellipse cx="${f(cx)}" cy="${f(cy + r * 0.22)}" rx="${f(r * 0.7)}" ry="${f(r * 0.62)}" fill="#ef7f45"/><ellipse cx="${f(cx)}" cy="${f(cy + r * 0.72)}" rx="${f(r * 0.48)}" ry="${f(r * 0.26)}" fill="#fbefdc"/></g>`;
  // Wings tucked at the sides.
  for (const side of [-1, 1]) {
    s += `<path d="M${f(cx + side * r * 0.82)} ${f(cy - r * 0.1)} q${f(side * r * 0.22)} ${f(r * 0.5)} ${f(-side * r * 0.05)} ${f(r * 0.85)} q${f(-side * r * 0.2)} ${f(-r * 0.4)} ${f(side * r * 0.05)} ${f(-r * 0.85)}z" fill="#7d5f48" filter="url(#dwc)"/>`;
  }
  // Face.
  for (const side of [-1, 1]) {
    s += `<circle cx="${f(cx + side * r * 0.32)}" cy="${f(cy - r * 0.18)}" r="${f(r * 0.09)}" fill="#231c18"/><circle cx="${f(cx + side * r * 0.32 - r * 0.03)}" cy="${f(cy - r * 0.21)}" r="${f(r * 0.03)}" fill="#fff"/>`;
    s += `<ellipse cx="${f(cx + side * r * 0.55)}" cy="${f(cy + r * 0.05)}" rx="${f(r * 0.17)}" ry="${f(r * 0.11)}" fill="#f19a8c" opacity="0.6" filter="url(#dblur)"/>`;
  }
  s += `<path d="M${f(cx - r * 0.13)} ${f(cy - r * 0.02)} L${f(cx + r * 0.13)} ${f(cy - r * 0.02)} L${f(cx)} ${f(cy + r * 0.18)}Z" fill="#e8a33a" stroke="#b9762a" stroke-width="2" stroke-linejoin="round"/>`;
  // The flat cap, brim to the front.
  s += `<g filter="url(#dwc)"><path d="M${f(cx - r * 0.78)} ${f(cy - r * 0.55)} C${f(cx - r * 0.8)} ${f(cy - r * 1.25)} ${f(cx + r * 0.8)} ${f(cy - r * 1.3)} ${f(cx + r * 0.82)} ${f(cy - r * 0.6)} Q${f(cx)} ${f(cy - r * 0.72)} ${f(cx - r * 0.78)} ${f(cy - r * 0.55)}Z" fill="url(#${tweed})"/></g>`;
  s += `<path d="M${f(cx - r * 0.7)} ${f(cy - r * 0.56)} Q${f(cx)} ${f(cy - r * 0.38)} ${f(cx + r * 0.78)} ${f(cy - r * 0.6)} Q${f(cx)} ${f(cy - r * 0.66)} ${f(cx - r * 0.7)} ${f(cy - r * 0.56)}Z" fill="#5d4d3e"/>`;
  s += `<circle cx="${f(cx)}" cy="${f(cy - r * 1.06)}" r="${f(r * 0.06)}" fill="#5d4d3e"/>`;
  if (paper) {
    // A rolled-up newspaper tucked under one wing.
    s += `<g transform="rotate(-28 ${f(cx + r * 0.9)} ${f(cy + r * 0.3)})" filter="url(#dwc)"><rect x="${f(cx + r * 0.4)}" y="${f(cy + r * 0.12)}" width="${f(r * 1.2)}" height="${f(r * 0.34)}" rx="${f(r * 0.1)}" fill="#f4f1ea"/><path d="M${f(cx + r * 0.55)} ${f(cy + r * 0.2)} h${f(r * 0.9)} M${f(cx + r * 0.55)} ${f(cy + r * 0.3)} h${f(r * 0.7)}" stroke="#8d8a83" stroke-width="2"/></g>`;
  }
  s += '</g>';
  return { defs, body: s };
}

// The Westie with the robin sitting on its head.
export function palsHat() {
  uid = 0;
  const rand = rng(44);
  const p = join([westie(330, 420, rand), robin(330, 112, 76, rand, { tilt: -4 })]);
  return doc(660, 920, p.body, p.defs);
}

// The Westie with the robin beside it, holding the paper.
export function palsPaper() {
  uid = 0;
  const rand = rng(55);
  const p = join([westie(300, 400, rand), shadow(590, 852, 70, 11, 0.2), robin(590, 735, 76, rand, { tilt: 6, paper: true })]);
  return doc(720, 900, p.body, p.defs);
}
