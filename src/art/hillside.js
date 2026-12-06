// Scene 1: a hillside neighborhood under a big summer sky.
//
// Drawn as separate depth layers (far to near) so the 3D intro can place each
// one at its own distance from the camera. Every layer shares the same
// 1200x900 composition, so stacked flat they make the complete picture.

import { W, H, rng, svgDoc, tree, cloud, house, bird, poly, circle, LEAVES } from './kit.js';

// Height of the hill's crest at x.
const ridge = (x) => 520 + ((x - 640) / 620) ** 2 * 105;

// Where the camera goes (composition coordinates):
// first toward a house in the village, then into the tall cloud behind it.
export const FOCUS = { u: 640, v: ridge(640) - 6 };
export const CLOUD = { u: 370, v: 430 };

const HILL_GRAD = `
  <linearGradient id="hillGrad" x1="0" y1="500" x2="0" y2="${H}" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#97c757"/>
    <stop offset="0.5" stop-color="#5a9c42"/>
    <stop offset="1" stop-color="#3e7f37"/>
  </linearGradient>`;

// A band of ground from a wavy top edge down past the bottom of the frame.
function band(top) {
  const pts = [[-20, H + 20]];
  for (let x = -20; x <= W + 20; x += 20) pts.push([x, top(x)]);
  pts.push([W + 20, H + 20]);
  return pts;
}

const PATH = (top) =>
  `<path d="M470 ${H} C560 820 720 760 660 690 C620 640 590 600 610 ${top} L624 ${top} C620 600 660 640 700 690 C770 770 700 840 760 ${H} Z" fill="#efe2c2"/><path d="M500 ${H} C580 830 730 770 672 690" fill="none" stroke="#d9c79e" stroke-width="6" opacity="0.6"/>`;
const PATH_TOP = ridge(615) + 26;

// Light and shadow brushed across the ground between y0 and the bottom.
function groundWash(rand, count, minY) {
  let s = '';
  for (let i = 0; i < count; i++) {
    const x = rand() * W;
    const y = Math.max(minY(x), ridge(x) + 30) + rand() * 160;
    const c = ['#b6dc6a', '#3f8236', '#6eae47', '#2f6d34'][i % 4];
    s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(40 + rand() * 90).toFixed(1)}" ry="${(8 + rand() * 14).toFixed(1)}" fill="${c}" opacity="${(0.25 + rand() * 0.3).toFixed(2)}" transform="rotate(${(-8 + rand() * 16).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  return `<g filter="url(#soft)">${s}</g>`;
}

function clipped(id, pts, content) {
  return {
    defs: `<clipPath id="${id}">${poly(pts, '#000')}</clipPath>`,
    body: `<g clip-path="url(#${id})">${content}</g>`,
  };
}

function sky() {
  const grad = `
    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1a67a6"/>
      <stop offset="0.55" stop-color="#2f84c2"/>
      <stop offset="0.68" stop-color="#7fbbe0"/>
    </linearGradient>`;
  let s = `<rect width="${W}" height="${H}" fill="url(#skyGrad)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#wash)"/>`;
  s += bird(820, 200, 1.1) + bird(870, 230, 0.8) + bird(760, 250, 0.7) + bird(300, 160, 0.6);
  return svgDoc(s, grad);
}

function cloudsFar() {
  const rand = rng(7);
  let s = cloud(370, 600, 520, 330, rand);
  s += cloud(760, 560, 360, 190, rand);
  s += cloud(1000, 520, 280, 110, rand);
  s += cloud(1130, 560, 220, 70, rand);
  s += cloud(80, 560, 200, 60, rand);
  return svgDoc(s);
}

function farHills() {
  const pts = band((x) => 548 + 18 * Math.sin(x / 190 + 1));
  return svgDoc(`<g filter="url(#wc)">${poly(pts, '#7aa98e')}</g>`);
}

function village() {
  const rand = rng(42);
  let s = `<g filter="url(#wc)">${poly(band(ridge), 'url(#hillGrad)')}</g>`;
  s += groundWash(rand, 40, () => 0);
  for (let x = 300; x <= 1000; x += 58 + rand() * 14) {
    if (rand() < 0.2) s += tree(x, ridge(x) - 30, 22, rand, LEAVES.cool);
    else s += house(x, ridge(x) - 14, 0.62, rand);
  }
  for (let x = 250; x <= 1050; x += 74 + rand() * 18) {
    s += house(x, ridge(x) + 16, 0.85, rand);
  }
  const p = clipped('villageClip', band(ridge), `<g filter="url(#wc)">${PATH(PATH_TOP)}</g>`);
  s += p.body;
  for (let x = 210; x <= 1080; x += 30 + rand() * 12) {
    s += tree(x, ridge(x) + 30, 14 + rand() * 8, rand, LEAVES.bright);
  }
  return svgDoc(s, HILL_GRAD + p.defs);
}

const slopeTop = (x) => Math.max(ridge(x) + 62, 600) + 8 * Math.sin(x / 80);

function slope() {
  const rand = rng(77);
  const pts = band(slopeTop);
  let s = `<g filter="url(#wc)">${poly(pts, 'url(#hillGrad)')}</g>`;
  s += clipped('slopeWash', pts, groundWash(rand, 70, slopeTop)).body;
  const p = clipped('slopeClip', pts, `<g filter="url(#wc)">${PATH(PATH_TOP)}</g>`);
  s += p.body;
  const shrubs = [[400, 640], [460, 700], [350, 740], [820, 630], [880, 700], [790, 760], [520, 625], [740, 620]];
  for (const [x, y] of shrubs) s += tree(x, y, 18 + rand() * 14, rand, rand() < 0.5 ? LEAVES.deep : LEAVES.bright);
  for (let i = 0; i < 6; i++) s += tree(60 + i * 55 + rand() * 30, 660 + rand() * 60, 50 + rand() * 30, rand, LEAVES.deep);
  for (let i = 0; i < 5; i++) s += tree(900 + i * 60 + rand() * 30, 670 + rand() * 60, 50 + rand() * 30, rand, LEAVES.cool);
  const washDefs = `<clipPath id="slopeWash">${poly(pts, '#000')}</clipPath>`;
  return svgDoc(s, HILL_GRAD + washDefs + p.defs);
}

const meadowTop = (x) => 790 + 10 * Math.sin(x / 70);

function meadow() {
  const rand = rng(99);
  const pts = band(meadowTop);
  const grad = `
    <linearGradient id="meadowGrad" x1="0" y1="780" x2="0" y2="${H}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#5fa443"/>
      <stop offset="1" stop-color="#3b7b35"/>
    </linearGradient>`;
  let s = `<g filter="url(#wc)">${poly(pts, 'url(#meadowGrad)')}</g>`;
  const p = clipped('meadowClip', pts, `<g filter="url(#wc)">${PATH(PATH_TOP)}</g>`);
  s += p.body;
  let grass = '';
  for (let i = 0; i < 220; i++) {
    const x = rand() * W;
    const y = meadowTop(x) - 6 + rand() * (H - meadowTop(x) + 10);
    const c = rand() < 0.5 ? '#a8d45b' : '#4f9440';
    grass += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(8 + rand() * 14).toFixed(1)}" ry="${(1.5 + rand() * 2.5).toFixed(1)}" fill="${c}" transform="rotate(${(-20 + rand() * 40).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  s += `<g filter="url(#soft)" opacity="0.85">${grass}</g>`;
  let flowers = '';
  const colors = ['#ec7f37', '#f3c640', '#fff6e2', '#ec7f37'];
  for (let i = 0; i < 70; i++) {
    const x = 120 + rand() * 960;
    const y = meadowTop(x) + 8 + rand() * 90;
    flowers += circle(x, y, 2.5 + rand() * 3.5, colors[i % colors.length]);
  }
  s += `<g filter="url(#wc)">${flowers}</g>`;
  return svgDoc(s, grad + p.defs);
}

function frameTrees() {
  const rand = rng(5);
  return svgDoc(tree(30, 800, 150, rand, LEAVES.deep) + tree(1190, 790, 140, rand, LEAVES.cool));
}

// depth: distance from the camera's starting point (bigger = farther).
// res:   texture width in pixels on a large screen.
// extra: extra size (the sky is enlarged so tilting up never shows its edge).
export function hillsideLayers() {
  return [
    { name: 'sky', svg: sky(), depth: 70, res: 1024, extra: 2.6 },
    { name: 'cloudsFar', svg: cloudsFar(), depth: 46, res: 1600 },
    { name: 'farHills', svg: farHills(), depth: 34, res: 1200 },
    { name: 'village', svg: village(), depth: 24, res: 3072 },
    { name: 'slope', svg: slope(), depth: 16, res: 2048 },
    { name: 'meadow', svg: meadow(), depth: 9, res: 2048 },
    { name: 'frameTrees', svg: frameTrees(), depth: 6, res: 2048 },
  ];
}
