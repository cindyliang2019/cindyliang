// Scene 1: a hillside neighborhood under a big summer sky.
// Returns two layers (sky, land) so they can move separately later.

import { W, H, rng, svgDoc, tree, cloud, house, bird, poly, circle, LEAVES } from './kit.js';

// Height of the hill's crest at x.
const ridge = (x) => 520 + ((x - 640) / 620) ** 2 * 105;

function sky() {
  const rand = rng(7);
  const grad = `
    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1a67a6"/>
      <stop offset="0.55" stop-color="#2f84c2"/>
      <stop offset="0.68" stop-color="#7fbbe0"/>
    </linearGradient>`;
  let s = `<rect width="${W}" height="${H}" fill="url(#skyGrad)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#wash)"/>`;
  s += cloud(370, 600, 520, 330, rand);
  s += cloud(760, 560, 360, 190, rand);
  s += cloud(1000, 520, 280, 110, rand);
  s += cloud(1130, 560, 220, 70, rand);
  s += cloud(80, 560, 200, 60, rand);
  s += bird(820, 200, 1.1) + bird(870, 230, 0.8) + bird(760, 250, 0.7) + bird(300, 160, 0.6);
  return svgDoc(s, grad);
}

function land() {
  const rand = rng(42);
  const grad = `
    <linearGradient id="hillGrad" x1="0" y1="500" x2="0" y2="${H}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#97c757"/>
      <stop offset="0.5" stop-color="#5a9c42"/>
      <stop offset="1" stop-color="#3e7f37"/>
    </linearGradient>`;
  let s = '';

  // Far hills
  const far = [[-20, H]];
  for (let x = -20; x <= W + 20; x += 30) far.push([x, 548 + 18 * Math.sin(x / 190 + 1)]);
  far.push([W + 20, H]);
  s += `<g filter="url(#wc)">${poly(far, '#7aa98e')}</g>`;

  // Main hill
  const hill = [[-20, H + 20]];
  for (let x = -20; x <= W + 20; x += 30) hill.push([x, ridge(x)]);
  hill.push([W + 20, H + 20]);
  s += `<g filter="url(#wc)">${poly(hill, 'url(#hillGrad)')}</g>`;

  // Brushy light and shadow across the slope
  let wash = '';
  for (let i = 0; i < 90; i++) {
    const x = rand() * W;
    const y = ridge(x) + 30 + rand() * (H - ridge(x));
    const c = ['#b6dc6a', '#3f8236', '#6eae47', '#2f6d34'][i % 4];
    wash += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(40 + rand() * 90).toFixed(1)}" ry="${(8 + rand() * 14).toFixed(1)}" fill="${c}" opacity="${(0.25 + rand() * 0.3).toFixed(2)}" transform="rotate(${(-8 + rand() * 16).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  s += `<g filter="url(#soft)">${wash}</g>`;

  // Back row of houses, with a few trees between them
  for (let x = 300; x <= 1000; x += 58 + rand() * 14) {
    if (rand() < 0.2) s += tree(x, ridge(x) - 30, 22, rand, LEAVES.cool);
    else s += house(x, ridge(x) - 14, 0.62, rand);
  }
  // Front row of houses
  for (let x = 250; x <= 1050; x += 74 + rand() * 18) {
    s += house(x, ridge(x) + 16, 0.85, rand);
  }
  // Hedges along the crest, hiding the house bases
  for (let x = 210; x <= 1080; x += 30 + rand() * 12) {
    s += tree(x, ridge(x) + 30, 14 + rand() * 8, rand, LEAVES.bright);
  }

  // A sandy footpath winding up the hill
  const top = ridge(615) + 26;
  s += `<g filter="url(#wc)"><path d="M470 ${H} C560 820 720 760 660 690 C620 640 590 600 610 ${top} L624 ${top} C620 600 660 640 700 690 C770 770 700 840 760 ${H} Z" fill="#efe2c2"/><path d="M500 ${H} C580 830 730 770 672 690" fill="none" stroke="#d9c79e" stroke-width="6" opacity="0.6"/></g>`;

  // Trees on the slopes
  for (let i = 0; i < 6; i++) s += tree(60 + i * 55 + rand() * 30, 650 + rand() * 60, 50 + rand() * 30, rand, LEAVES.deep);
  for (let i = 0; i < 5; i++) s += tree(900 + i * 60 + rand() * 30, 660 + rand() * 60, 50 + rand() * 30, rand, LEAVES.cool);

  // Shrubs dotted near the middle of the slope
  const shrubs = [[400, 640], [460, 700], [350, 740], [820, 630], [880, 700], [790, 760], [520, 610], [740, 600]];
  for (const [x, y] of shrubs) s += tree(x, y, 18 + rand() * 14, rand, rand() < 0.5 ? LEAVES.deep : LEAVES.bright);

  // Meadow dabs in the foreground
  let grass = '';
  for (let i = 0; i < 260; i++) {
    const x = rand() * W;
    const y = 770 + rand() * 140;
    const c = rand() < 0.5 ? '#a8d45b' : '#4f9440';
    grass += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(8 + rand() * 14).toFixed(1)}" ry="${(1.5 + rand() * 2.5).toFixed(1)}" fill="${c}" transform="rotate(${(-20 + rand() * 40).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  s += `<g filter="url(#soft)" opacity="0.85">${grass}</g>`;

  // Big framing trees
  s += tree(30, 800, 150, rand, LEAVES.deep);
  s += tree(1190, 790, 140, rand, LEAVES.cool);

  // Wildflowers: orange, yellow and cream dots
  let flowers = '';
  const colors = ['#ec7f37', '#f3c640', '#fff6e2', '#ec7f37'];
  for (let i = 0; i < 70; i++) {
    const x = 160 + rand() * 900;
    const y = 800 + rand() * 95;
    flowers += circle(x, y, 2.5 + rand() * 3.5, colors[i % colors.length]);
  }
  s += `<g filter="url(#wc)">${flowers}</g>`;

  return svgDoc(s, grad);
}

export function hillside() {
  return { sky: sky(), land: land() };
}
