// Shared watercolor drawing kit: SVG filters and small shape helpers.
// Scenes are drawn as SVG strings, then shown as <img> so the browser
// rasterizes the (expensive) filters once instead of on every frame.

export const W = 1200;
export const H = 900;

// Seeded random so every scene draws the same way each load.
export function rng(seed) {
  return function () {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n) => Math.round(n * 10) / 10;

export const circle = (cx, cy, r, fill, extra = '') =>
  `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${fill}" ${extra}/>`;

export const poly = (pts, fill, extra = '') =>
  `<polygon points="${pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ')}" fill="${fill}" ${extra}/>`;

// Filters:
//  wc    - wobbly edges, blotchy pigment, darker pooled rim (classic watercolor)
//  soft  - wobbly and slightly blurred, no rim (grass, hill texture)
//  cloud - soft, billowy edges with no dark rim
//  wash  - faint mottling laid over big flat areas like the sky
export const defs = `
<filter id="wc" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="3" result="warp"/>
  <feDisplacementMap in="SourceGraphic" in2="warp" scale="9" xChannelSelector="R" yChannelSelector="G" result="shape"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="8" result="blot"/>
  <feColorMatrix in="blot" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.6 1.15" result="blotA"/>
  <feComposite in="shape" in2="blotA" operator="in" result="pigment"/>
  <feMorphology in="shape" operator="erode" radius="2.5" result="inner"/>
  <feComposite in="shape" in2="inner" operator="out" result="rim"/>
  <feColorMatrix in="rim" type="matrix" values="0.72 0 0 0 0  0 0.72 0 0 0  0 0 0.75 0 0  0 0 0 0.55 0" result="rimDark"/>
  <feMerge><feMergeNode in="pigment"/><feMergeNode in="rimDark"/></feMerge>
</filter>
<filter id="soft" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="5" result="warp"/>
  <feDisplacementMap in="SourceGraphic" in2="warp" scale="14" xChannelSelector="R" yChannelSelector="G" result="shape"/>
  <feGaussianBlur in="shape" stdDeviation="0.8"/>
</filter>
<filter id="cloud" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="4" seed="11" result="warp"/>
  <feDisplacementMap in="SourceGraphic" in2="warp" scale="24" xChannelSelector="R" yChannelSelector="G" result="shape"/>
  <feGaussianBlur in="shape" stdDeviation="1.4"/>
</filter>
<filter id="wash" x="0" y="0" width="${W}" height="${H}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves="4" seed="21"/>
  <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.9 0 0 0 -0.38"/>
</filter>`;

export function svgDoc(body, extraDefs = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs>${defs}${extraDefs}</defs>${body}</svg>`;
}

export function svgToImg(svg, alt = '') {
  const img = new Image();
  img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  img.alt = alt;
  img.decoding = 'async';
  return img;
}

// ---------- Shapes ----------

export const LEAVES = {
  deep: ['#2c6533', '#4a933c', '#97c94e'],
  cool: ['#2b5d48', '#3d8858', '#7db66a'],
  bright: ['#3f7f35', '#6fae3f', '#b8dc5c'],
};

// A round, leafy tree crown built from dabs of dark, mid and light green.
export function tree(cx, cy, r, rand, leaves = LEAVES.deep, trunk = false) {
  const [dark, mid, light] = leaves;
  let s = '';
  if (trunk) {
    s += `<rect x="${r1(cx - r * 0.07)}" y="${r1(cy)}" width="${r1(r * 0.14)}" height="${r1(r * 0.9)}" fill="#5b4632"/>`;
  }
  for (let i = 0; i < 7; i++) {
    const a = rand() * Math.PI * 2;
    const d = rand() * r * 0.45;
    s += circle(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, r * (0.5 + rand() * 0.3), dark);
  }
  for (let i = 0; i < 6; i++) {
    const a = rand() * Math.PI * 2;
    const d = rand() * r * 0.35;
    s += circle(cx - r * 0.15 + Math.cos(a) * d, cy - r * 0.2 + Math.sin(a) * d, r * (0.35 + rand() * 0.2), mid);
  }
  for (let i = 0; i < 4; i++) {
    s += circle(cx - r * 0.3 + rand() * r * 0.3, cy - r * 0.4 + rand() * r * 0.3, r * (0.14 + rand() * 0.12), light);
  }
  return `<g filter="url(#wc)">${s}</g>`;
}

// A cumulus cloud: flat-ish base, billowing tower, blue-grey shadow underneath.
export function cloud(cx, baseY, w, h, rand) {
  const puffs = [];
  for (let i = 0; i < 8; i++) {
    const r = w * (0.08 + rand() * 0.05);
    puffs.push([cx - w / 2 + (i + 0.5) * (w / 8), baseY - r * 0.5, r]);
  }
  const levels = 5;
  for (let l = 1; l <= levels; l++) {
    const t = l / levels;
    const span = w * (0.5 * (1 - t) + 0.12);
    for (let j = 0; j < 3; j++) {
      const r = w * 0.12 * (1 - t * 0.45) * (0.8 + rand() * 0.4);
      puffs.push([cx + (rand() - 0.5) * span, baseY - t * h, r]);
    }
  }
  let shadow = `<ellipse cx="${r1(cx)}" cy="${r1(baseY)}" rx="${r1(w * 0.5)}" ry="${r1(w * 0.05)}" fill="#a9c1da"/>`;
  let body = '';
  let light = '';
  for (const [x, y, r] of puffs) {
    shadow += circle(x + r * 0.08, y + r * 0.2, r, '#b7cce2');
    body += circle(x, y - r * 0.04, r * 0.92, '#fbfaf4');
    if (y < baseY - h * 0.25) light += circle(x - r * 0.22, y - r * 0.28, r * 0.5, '#ffffff');
  }
  return `<g filter="url(#cloud)">${shadow}${body}${light}</g>`;
}

const ROOFS = ['#e07a3f', '#d2603a', '#4f8f8a', '#6c7fa0', '#c4553a', '#e8a052', '#5d8f6a'];
const WALLS = ['#f6eedb', '#efe2c6', '#f4f1e8', '#e8d7b5', '#f1e6d0'];

// A small cottage with a hipped roof, sitting on (x, baseY).
export function house(x, baseY, s, rand) {
  const w = (52 + rand() * 22) * s;
  const h = (28 + rand() * 12) * s;
  const rh = (20 + rand() * 9) * s;
  const o = 6 * s;
  const top = baseY - h;
  const roof = ROOFS[Math.floor(rand() * ROOFS.length)];
  const wall = WALLS[Math.floor(rand() * WALLS.length)];
  let g = `<rect x="${r1(x - w / 2)}" y="${r1(top)}" width="${r1(w)}" height="${r1(h)}" fill="${wall}"/>`;
  g += `<rect x="${r1(x + w * 0.15)}" y="${r1(top)}" width="${r1(w * 0.35)}" height="${r1(h)}" fill="#7a6a55" opacity="0.18"/>`;
  const wins = w > 60 * s ? 3 : 2;
  for (let i = 0; i < wins; i++) {
    const wx = x - w / 2 + ((i + 0.5) * w) / wins - 3.5 * s;
    g += `<rect x="${r1(wx)}" y="${r1(top + h * 0.3)}" width="${r1(7 * s)}" height="${r1(9 * s)}" fill="#3d5466"/>`;
  }
  const ridgeL = x - w * 0.22;
  const ridgeR = x + w * 0.22;
  g += poly([[x - w / 2 - o, top + 2 * s], [ridgeL, top - rh], [ridgeR, top - rh], [x + w / 2 + o, top + 2 * s]], roof);
  g += poly([[x + w * 0.05, top + 2 * s], [ridgeR, top - rh], [x + w / 2 + o, top + 2 * s]], '#3b2a1e', 'opacity="0.16"');
  return `<g filter="url(#wc)">${g}</g>`;
}

// A swallow in flight: two curved strokes.
export function bird(x, y, s) {
  return `<path d="M${r1(x - 12 * s)} ${r1(y)} Q${r1(x - 5 * s)} ${r1(y - 7 * s)} ${r1(x)} ${r1(y)} Q${r1(x + 5 * s)} ${r1(y - 7 * s)} ${r1(x + 12 * s)} ${r1(y)}" fill="none" stroke="#1d3b55" stroke-width="${r1(2.6 * s)}" stroke-linecap="round"/>`;
}
