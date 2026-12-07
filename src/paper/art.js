// Full-bleed paintings that span a two-page spread.
//
// Each painting is drawn once, rasterized to a compressed image, and split at
// the spine: the left page shows its left half, the right page its right half.
// On phones (one page at a time) each page still shows its own half.

import { pondSpread, PW, PH } from '../art/pond.js';
import { breadTrio, breadRoll, breadPair, garden, palsHat, palsPaper } from '../art/decor.js';

// Which spreads get a painting, by page number (left page, right page).
const SPREAD_ART = [{ pages: [8, 9], paint: pondSpread, tone: 'dark' }];

// Single-page decorations, one motif per page, by page number.
//   band:   a strip along the foot of the page (garden borders)
//   corner: a spot illustration in a bottom corner; `width` is a share of the page width
const PAGE_DECOR = {
  2: { paint: breadTrio, place: 'corner', side: 'right', width: 0.46 },
  3: { paint: () => garden(3, { roses: true }), place: 'band' },
  4: { paint: palsHat, place: 'corner', side: 'right', width: 0.3 },
  5: { paint: () => garden(7, { sunflowers: true, roses: false }), place: 'band' },
  6: { paint: breadRoll, place: 'corner', side: 'right', width: 0.34 },
  7: { paint: () => garden(12, { roses: true }), place: 'band' },
  10: { paint: palsPaper, place: 'corner', side: 'right', width: 0.36 },
  11: { paint: () => garden(21, { sunflowers: true, roses: true }), place: 'band' },
  12: { paint: breadPair, place: 'corner', side: 'right', width: 0.46 },
  13: { paint: palsHat, place: 'corner', side: 'right', width: 0.3 },
};

async function rasterize(svg, w = PW, h = PH, width = Math.min(screen.width, screen.height) < 700 ? 1600 : 2600) {
  const img = new Image();
  img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  await img.decode();
  URL.revokeObjectURL(img.src);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.round((width * h) / w);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/webp', 0.86));
  return URL.createObjectURL(blob);
}

// Draw each decoration once (the same piece can sit on several pages).
const cache = new Map();
function decorImage(paint) {
  if (!cache.has(paint)) {
    const { svg, w, h } = paint();
    cache.set(paint, rasterize(svg, w, h, Math.min(1400, w)).then((url) => ({ url, ratio: h / w })));
  }
  return cache.get(paint);
}

export async function decoratePages(pages) {
  await Promise.all(
    Object.entries(PAGE_DECOR).map(async ([number, d]) => {
      const page = pages[number - 1];
      if (!page) return;
      const { url, ratio } = await decorImage(d.paint);
      const art = document.createElement('div');
      art.className = `page-decor decor-${d.place}`;
      art.setAttribute('aria-hidden', 'true');
      art.style.backgroundImage = `url(${url})`;
      const width = d.place === 'band' ? 1 : d.width;
      art.style.width = `${width * 100}%`;
      art.style.aspectRatio = String(1 / ratio);
      if (d.place === 'corner') art.style[d.side] = '4%';
      page.prepend(art);
      // Leave room below the text so the words never run over the picture.
      page.style.setProperty('--decor-room', `${width * ratio * 100 * (d.place === 'band' ? 0.82 : 0.92)}cqi`);
      page.classList.add('has-decor');
    }),
  );
}

export async function paintSpreads(pages) {
  for (const { pages: [l, r], paint, tone } of SPREAD_ART) {
    const left = pages[l - 1];
    const right = pages[r - 1];
    if (!left || !right) continue;
    const url = await rasterize(paint());
    [left, right].forEach((page, i) => {
      const art = document.createElement('div');
      art.className = 'page-art';
      art.setAttribute('aria-hidden', 'true');
      art.style.backgroundImage = `url(${url})`;
      art.style.backgroundPosition = i ? 'right center' : 'left center';
      page.prepend(art);
      page.classList.add('has-art', `art-${tone}`, i ? 'art-right' : 'art-left');
    });
  }
}
