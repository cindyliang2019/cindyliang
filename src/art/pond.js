// A koi pond seen from above, painted across a two-page spread (34:22).
//
// Lily pads and lotus crowd the outer rims; the middle stays open water with
// koi drifting through it, so text can sit on top. Original art, drawn in code.

// Seeded random numbers, so the painting comes out the same every time.
function rng(seed) {
  return function () {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const PW = 3400; // spread width
export const PH = 2200; // spread height
const SPINE = PW / 2;

const f = (n) => Math.round(n * 10) / 10;
let uid = 0;
const id = (name) => `${name}${uid++}`;

// ---------- Filters ----------
const FILTERS = `
<filter id="pwc" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.009" numOctaves="4" seed="4" result="warp"/>
  <feDisplacementMap in="SourceGraphic" in2="warp" scale="30" xChannelSelector="R" yChannelSelector="G" result="shape"/>
  <feMorphology in="shape" operator="erode" radius="3" result="inner"/>
  <feComposite in="shape" in2="inner" operator="out" result="rim"/>
  <feColorMatrix in="rim" type="matrix" values="0.6 0 0 0 0  0 0.65 0 0 0  0 0 0.65 0 0  0 0 0 0.6 0" result="rimDark"/>
  <feMerge><feMergeNode in="shape"/><feMergeNode in="rimDark"/></feMerge>
</filter>
<filter id="pblot" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="9" result="warp"/>
  <feDisplacementMap in="SourceGraphic" in2="warp" scale="22" xChannelSelector="R" yChannelSelector="G" result="shape"/>
  <feGaussianBlur in="shape" stdDeviation="6"/>
</filter>
<filter id="pblur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="pfish" x="-20%" y="-40%" width="140%" height="180%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="2" result="warp"/>
  <feDisplacementMap in="SourceGraphic" in2="warp" scale="3" xChannelSelector="R" yChannelSelector="G"/>
</filter>
<filter id="ptex" x="0" y="0" width="${PW}" height="${PH}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.004 0.007" numOctaves="5" seed="31"/>
  <feColorMatrix type="matrix" values="0 0 0 0 0.75  0 0 0 0 0.95  0 0 0 0 0.95  0.7 0 0 0 -0.32"/>
</filter>`;

// ---------- Water ----------
function water(rand) {
  const grad = `
  <radialGradient id="pwater" cx="0.5" cy="0.5" r="0.75">
    <stop offset="0" stop-color="#2f8f96"/>
    <stop offset="0.45" stop-color="#1f6f82"/>
    <stop offset="1" stop-color="#0c3348"/>
  </radialGradient>`;
  let s = `<rect width="${PW}" height="${PH}" fill="url(#pwater)"/>`;
  // Big loose washes of teal, blue and green pigment.
  const tones = ['#3a9ea0', '#165a73', '#2a7f7a', '#0f4560', '#4fb0a6', '#1c6b6e'];
  let washes = '';
  for (let i = 0; i < 90; i++) {
    const x = rand() * PW;
    const y = rand() * PH;
    washes += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(120 + rand() * 320)}" ry="${f(80 + rand() * 200)}" fill="${tones[i % tones.length]}" opacity="${f(0.18 + rand() * 0.25)}" transform="rotate(${f(rand() * 180)} ${f(x)} ${f(y)})"/>`;
  }
  s += `<g filter="url(#pblot)">${washes}</g>`;
  // A soft pool of light in the middle, where the text will sit.
  s += `<ellipse cx="${SPINE}" cy="${PH * 0.5}" rx="${PW * 0.32}" ry="${PH * 0.3}" fill="#5fc0b8" opacity="0.22" filter="url(#pblur)"/>`;
  s += `<rect width="${PW}" height="${PH}" filter="url(#ptex)"/>`;
  // Faint light ripples on the surface.
  let rip = '';
  for (let i = 0; i < 40; i++) {
    const x = 400 + rand() * (PW - 800);
    const y = 300 + rand() * (PH - 600);
    const w = 60 + rand() * 160;
    rip += `<path d="M${f(x)} ${f(y)} q${f(w / 2)} ${f(-8 - rand() * 10)} ${f(w)} 0" stroke="#bfeee6" stroke-width="${f(2 + rand() * 2)}" fill="none" opacity="${f(0.12 + rand() * 0.15)}" stroke-linecap="round"/>`;
  }
  s += `<g filter="url(#pblot)">${rip}</g>`;
  return { defs: grad, body: s };
}

// ---------- Lily pads ----------
const PAD_TONES = [
  ['#1f5e3c', '#3f8f4a', '#9fcf55'],
  ['#245f48', '#3b8a62', '#86c27a'],
  ['#2d6b33', '#5a9e3c', '#c2df62'],
  ['#1b5244', '#2f7a5c', '#73b37a'],
];

function lilyPad(cx, cy, r, rand) {
  const [dark, mid, light] = PAD_TONES[Math.floor(rand() * PAD_TONES.length)];
  const rot = rand() * 360;
  const notch = 7 + rand() * 7; // degrees cut out of the pad
  const a0 = ((rot + notch / 2) * Math.PI) / 180;
  const a1 = ((rot - notch / 2 + 360) * Math.PI) / 180;
  const pt = (a, rr = r) => `${f(cx + Math.cos(a) * rr)} ${f(cy + Math.sin(a) * rr)}`;
  const shape = `M${f(cx)} ${f(cy)} L${pt(a0)} A${f(r)} ${f(r)} 0 1 1 ${pt(a1)} Z`;
  const clip = id('pad');

  let s = '';
  // Shadow on the water.
  s += `<ellipse cx="${f(cx + r * 0.08)}" cy="${f(cy + r * 0.12)}" rx="${f(r * 1.02)}" ry="${f(r * 0.98)}" fill="#062230" opacity="0.4" filter="url(#pblur)"/>`;
  // Pad body with mottled pigment.
  let mottle = '';
  for (let i = 0; i < 16; i++) {
    const a = rand() * Math.PI * 2;
    const d = rand() * r * 0.85;
    const c = [dark, light, mid, light, '#d7ea6a', dark][i % 6];
    mottle += `<ellipse cx="${f(cx + Math.cos(a) * d)}" cy="${f(cy + Math.sin(a) * d)}" rx="${f(r * (0.15 + rand() * 0.3))}" ry="${f(r * (0.12 + rand() * 0.25))}" fill="${c}" opacity="${f(0.3 + rand() * 0.4)}" transform="rotate(${f(rand() * 180)} ${f(cx + Math.cos(a) * d)} ${f(cy + Math.sin(a) * d)})"/>`;
  }
  let veins = '';
  const n = 13 + Math.floor(rand() * 5);
  for (let i = 0; i < n; i++) {
    const a = a0 + ((i + 0.5) / n) * (2 * Math.PI - (notch * Math.PI) / 180);
    veins += `<path d="M${f(cx)} ${f(cy)} L${pt(a, r * 0.94)}" stroke="${light}" stroke-width="${f(Math.max(1.5, r / 110))}" opacity="0.55"/>`;
  }
  s += `<clipPath id="${clip}"><path d="${shape}"/></clipPath>`;
  s += `<g filter="url(#pwc)"><path d="${shape}" fill="${mid}"/></g>`;
  s += `<g clip-path="url(#${clip})"><g filter="url(#pblot)">${mottle}</g>${veins}`;
  // Darker rim toward the edge, light at the heart.
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="none" stroke="${dark}" stroke-width="${f(r * 0.18)}" opacity="0.35" filter="url(#pblot)"/></g>`;
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(Math.max(3, r * 0.035))}" fill="${light}"/>`;
  // A few water droplets.
  if (rand() < 0.5) {
    for (let i = 0; i < 2; i++) {
      const a = rand() * Math.PI * 2;
      const d = r * (0.3 + rand() * 0.5);
      const dr = Math.max(5, r * (0.03 + rand() * 0.03));
      const x = cx + Math.cos(a) * d;
      const y = cy + Math.sin(a) * d;
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(dr)}" fill="#e8fbf2" opacity="0.55"/><circle cx="${f(x - dr * 0.3)}" cy="${f(y - dr * 0.3)}" r="${f(dr * 0.35)}" fill="#fff" opacity="0.9"/>`;
    }
  }
  return s;
}

// ---------- Lotus ----------
function lotus(cx, cy, r, rand) {
  let s = `<ellipse cx="${f(cx + 6)}" cy="${f(cy + 10)}" rx="${f(r)}" ry="${f(r * 0.95)}" fill="#062230" opacity="0.35" filter="url(#pblur)"/>`;
  const rings = [
    { n: 9, len: 1, w: 0.36, fill: '#f6c9d3', tip: '#e98aa3' },
    { n: 8, len: 0.78, w: 0.32, fill: '#f9d9e0', tip: '#ef9db2' },
    { n: 6, len: 0.52, w: 0.28, fill: '#fde8ec', tip: '#f2aec0' },
  ];
  rings.forEach((ring, k) => {
    const off = rand() * 360;
    for (let i = 0; i < ring.n; i++) {
      const a = off + (i * 360) / ring.n;
      const g = id('pet');
      s += `<linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0.2" stop-color="${ring.fill}"/><stop offset="1" stop-color="${ring.tip}"/></linearGradient>`;
      const L = r * ring.len;
      s += `<path d="M0 0 C${f(L * 0.3)} ${f(-L * ring.w)} ${f(L * 0.8)} ${f(-L * ring.w * 0.8)} ${f(L)} 0 C${f(L * 0.8)} ${f(L * ring.w * 0.8)} ${f(L * 0.3)} ${f(L * ring.w)} 0 0Z" fill="url(#${g})" stroke="#d77b93" stroke-width="1.5" stroke-opacity="0.4" transform="translate(${f(cx)} ${f(cy)}) rotate(${f(a + k * 12)})"/>`;
    }
  });
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.2)}" fill="#f2c443"/>`;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    s += `<circle cx="${f(cx + Math.cos(a) * r * 0.1)}" cy="${f(cy + Math.sin(a) * r * 0.1)}" r="${f(r * 0.025)}" fill="#b98a1c"/>`;
  }
  return `<g filter="url(#pfish)">${s}</g>`;
}

// ---------- Koi ----------
const KOI = {
  kohaku: { body: '#fbf6ee', spots: ['#e2421f', '#ee5a24'], fin: '#fff3e8' },
  showa: { body: '#f8f1e7', spots: ['#e2421f', '#1b1d22', '#e2421f'], fin: '#fbeee2' },
  ogon: { body: '#f0a828', spots: ['#f7c84a'], fin: '#f6c35a' },
  orange: { body: '#ef6a1f', spots: ['#f59a3c'], fin: '#f2843a' },
  tancho: { body: '#fbf7f0', spots: [], fin: '#fff6ee', crown: '#e33a1e' },
};

// A closed, smooth curve through the points (Catmull-Rom as Bezier curves).
function smoothPath(pts) {
  const n = pts.length;
  const P = (i) => pts[(i + n) % n];
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}

// A koi from above. (x, y) is the head, `angle` the heading in degrees,
// `bend` curls the body (negative bends the other way).
function koi(x, y, len, angle, bend, kind, rand) {
  const c = KOI[kind];
  const W = len * 0.33; // plump, rounded body
  const N = 22;
  const spine = (t) => ({ x: -t * len, y: bend * t * t * len });
  // Round nose, widest just behind the head, easing into the tail.
  const width = (t) => {
    const half = W / 2;
    if (t < 0.24) return half * Math.sqrt(Math.max(0, 1 - ((0.24 - t) / 0.24) ** 2));
    return half * Math.max(0.14, 1 - 0.86 * ((t - 0.24) / 0.58) ** 1.7);
  };
  const left = [];
  const right = [];
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * 0.82;
    const p = spine(t);
    left.push([p.x, p.y - width(t)]);
    right.push([p.x, p.y + width(t)]);
  }
  const head = spine(0);
  const outline = smoothPath([...left, ...right.slice().reverse()]);

  const tb = spine(0.8);
  const te = spine(1.04);
  const tw = W * 0.62;
  // Two soft, rounded tail lobes.
  const lobe = (side) => `M${f(tb.x)} ${f(tb.y + side * W * 0.05)} C${f(tb.x - len * 0.08)} ${f(tb.y + side * tw * 0.5)} ${f(te.x - len * 0.02)} ${f(te.y + side * tw * 1.15)} ${f(te.x - len * 0.09)} ${f(te.y + side * tw * 0.75)} C${f(te.x - len * 0.13)} ${f(te.y + side * tw * 0.35)} ${f(te.x - len * 0.04)} ${f(te.y + side * tw * 0.05)} ${f(tb.x - len * 0.02)} ${f(tb.y)}Z`;
  const tail = lobe(-1) + ' ' + lobe(1);
  const pf = spine(0.24);
  // Rounded paddle-shaped pectoral fins.
  const fin = (side) => `M${f(pf.x)} ${f(pf.y + side * W * 0.38)} C${f(pf.x - len * 0.02)} ${f(pf.y + side * W * 1.05)} ${f(pf.x - len * 0.2)} ${f(pf.y + side * W * 1.1)} ${f(pf.x - len * 0.17)} ${f(pf.y + side * W * 0.62)} C${f(pf.x - len * 0.14)} ${f(pf.y + side * W * 0.42)} ${f(pf.x - len * 0.06)} ${f(pf.y + side * W * 0.36)} ${f(pf.x)} ${f(pf.y + side * W * 0.38)}Z`;
  const df = spine(0.45);

  const clip = id('koi');
  let spots = '';
  for (let i = 0; i < c.spots.length * 2 + (c.spots.length ? 1 : 0); i++) {
    const t = 0.05 + rand() * 0.7;
    const p = spine(t);
    spots += `<ellipse cx="${f(p.x)}" cy="${f(p.y + (rand() - 0.5) * W * 0.5)}" rx="${f(len * (0.07 + rand() * 0.1))}" ry="${f(W * (0.25 + rand() * 0.25))}" fill="${c.spots[i % c.spots.length]}" opacity="0.95"/>`;
  }
  if (c.crown) spots += `<circle cx="${f(-len * 0.08)}" cy="${f(head.y)}" r="${f(W * 0.22)}" fill="${c.crown}"/>`;

  let s = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(angle)})">`;
  // Shadow on the pond floor, offset and soft.
  s += `<g transform="translate(${f(len * 0.06)} ${f(len * 0.09)})" opacity="0.35" filter="url(#pblur)"><path d="${outline}" fill="#041a26"/><path d="${tail}" fill="#041a26"/></g>`;
  s += `<g filter="url(#pfish)">`;
  const tg = id('tail');
  s += `<linearGradient id="${tg}" gradientUnits="userSpaceOnUse" x1="${f(tb.x)}" y1="0" x2="${f(te.x - len * 0.08)}" y2="0"><stop offset="0" stop-color="${c.spots[0] && kind !== 'ogon' ? c.spots[0] : c.fin}" stop-opacity="0.95"/><stop offset="0.35" stop-color="${c.fin}" stop-opacity="0.95"/><stop offset="1" stop-color="${c.fin}" stop-opacity="0.55"/></linearGradient>`;
  s += `<path d="${tail}" fill="url(#${tg})"/>`;
  s += `<path d="${fin(-1)}" fill="${c.fin}" opacity="0.85"/><path d="${fin(1)}" fill="${c.fin}" opacity="0.85"/>`;
  s += `<clipPath id="${clip}"><path d="${outline}"/></clipPath>`;
  s += `<path d="${outline}" fill="${c.body}"/>`;
  s += `<g clip-path="url(#${clip})"><g filter="url(#pblot)" opacity="0.95">${spots}</g>`;
  // Shading along the flanks, light along the back.
  s += `<path d="M${f(head.x)} ${f(head.y)} ${left.map(([px, py]) => `L${f(px)} ${f(py)}`).join(' ')}" stroke="#7a4a30" stroke-width="${f(W * 0.18)}" fill="none" opacity="0.12"/>`;
  s += `<path d="M${f(head.x)} ${f(head.y)} L${f(df.x)} ${f(df.y)} L${f(spine(0.75).x)} ${f(spine(0.75).y)}" stroke="#fff" stroke-width="${f(W * 0.08)}" opacity="0.3" fill="none" stroke-linecap="round"/></g>`;
  s += `<circle cx="${f(-len * 0.08)}" cy="${f(head.y - W * 0.26)}" r="${f(Math.max(2, W * 0.055))}" fill="#1a1a1a"/><circle cx="${f(-len * 0.08)}" cy="${f(head.y + W * 0.26)}" r="${f(Math.max(2, W * 0.055))}" fill="#1a1a1a"/>`;
  s += `</g></g>`;
  // Ripple rings where it just broke the surface.
  if (rand() < 0.35) {
    s += `<g opacity="0.25" fill="none" stroke="#d8fff4" stroke-width="3"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(len * 0.25)}" ry="${f(len * 0.17)}"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(len * 0.4)}" ry="${f(len * 0.28)}" opacity="0.6"/></g>`;
  }
  return s;
}

// ---------- Composition ----------
// Pads and lotus hug the outer rims; the center stays open for text.
const PADS = [
  // top edge
  [120, 80, 330], [560, -40, 300], [980, 120, 210], [1400, -60, 230], [2050, -80, 250], [2450, 90, 220], [2880, -30, 310], [3330, 140, 320],
  // outer left edge
  [-40, 560, 300], [210, 930, 200], [-60, 1300, 320], [180, 1650, 230],
  // outer right edge
  [3440, 600, 310], [3200, 960, 190], [3460, 1320, 300], [3230, 1700, 210],
  // bottom edge
  [80, 2140, 340], [560, 2230, 280], [1030, 2120, 200], [1500, 2260, 240], [1950, 2250, 230], [2400, 2120, 210], [2850, 2230, 290], [3330, 2120, 330],
  // little pads drifting a bit inward
  [560, 420, 110], [470, 1840, 120], [2900, 420, 120], [2960, 1830, 100], [1180, 300, 80], [2260, 1950, 85],
];
const LOTUS = [[420, 230, 110], [300, 1450, 95], [3040, 260, 100], [3140, 1520, 115], [1250, 2010, 80], [2200, 170, 85]];
// x, y, length, heading, bend, kind
// Fish keep to the lower water and the channel down the spine, where text is
// least likely to sit, so headlines stay clear.
const FISH = [
  [1700, 520, 250, 95, 0.1, 'kohaku'],
  [1660, 1180, 190, -85, -0.12, 'ogon'],
  [960, 1560, 290, -170, 0.12, 'kohaku'],
  [1280, 1790, 210, 20, -0.12, 'orange'],
  [2250, 1620, 310, 168, 0.1, 'showa'],
  [2650, 1400, 190, -35, -0.16, 'tancho'],
  [2060, 1900, 180, 12, 0.14, 'kohaku'],
  [700, 1300, 160, 75, -0.15, 'orange'],
  [2950, 1180, 165, 115, 0.12, 'ogon'],
  [1540, 2000, 160, -15, 0.1, 'kohaku'],
];

export function pondSpread() {
  uid = 0;
  const rand = rng(2026);
  const w = water(rand);
  let body = w.body;
  for (const [x, y, len, a, bend, kind] of FISH) body += koi(x, y, len, a, bend, kind, rand);
  for (const [x, y, r] of PADS) body += lilyPad(x, y, r, rand);
  for (const [x, y, r] of LOTUS) body += lotus(x, y, r, rand);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW} ${PH}" width="${PW}" height="${PH}"><defs>${FILTERS}${w.defs}</defs>${body}</svg>`;
}
