// Full-bleed paintings that span a two-page spread.
//
// Each painting is drawn once, rasterized to a compressed image, and split at
// the spine: the left page shows its left half, the right page its right half.
// On phones (one page at a time) each page still shows its own half.

import { pondSpread, PW, PH } from '../art/pond.js';

// Which spreads get a painting, by page number (left page, right page).
const SPREAD_ART = [{ pages: [8, 9], paint: pondSpread, tone: 'light' }];

async function rasterize(svg) {
  const img = new Image();
  img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  await img.decode();
  URL.revokeObjectURL(img.src);
  const small = Math.min(screen.width, screen.height) < 700;
  const canvas = document.createElement('canvas');
  canvas.width = small ? 1600 : 2600;
  canvas.height = Math.round((canvas.width * PH) / PW);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/webp', 0.86));
  return URL.createObjectURL(blob);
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
