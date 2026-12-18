// Tiny DOM helpers shared by the newspaper and the plain-text view.

export const DRAFT = '[Draft: add this text in content.json]';

export function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith('data-') || key.startsWith('aria-')) node.setAttribute(key, value);
    else node[key] = value;
  }
  for (const child of [].concat(children)) {
    if (child) node.append(child);
  }
  return node;
}

export function paragraphs(body) {
  const text = (body || '').trim();
  if (!text) return [el('p', { className: 'draft', textContent: DRAFT })];
  return text.split(/\n\s*\n/).map((p) => el('p', { textContent: p.trim() }));
}

export function firstWords(body, count) {
  const words = (body || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '';
  return words.slice(0, count).join(' ') + (words.length > count ? '…' : '');
}

export function linkList(data) {
  const items = [
    ['Resume', data.links.resume],
    ['Staff bio', data.links.staffBio],
  ];
  return el(
    'ul',
    { className: 'links' },
    items.map(([label, href]) =>
      el('li', {}, href
        ? el('a', { href, textContent: label, target: '_blank', rel: 'noopener' })
        : el('span', { className: 'draft', textContent: `${label} (link coming soon)` })),
    ),
  );
}

function figure({ src, alt, caption, inset, whole, tall, large, small, beside }) {
  const className = [
    'photo',
    inset && 'photo-inset',
    tall && 'photo-tall',
    whole && 'photo-whole',
    large && 'photo-large',
    small && 'photo-small',
    beside && 'photo-beside',
  ]
    .filter(Boolean)
    .join(' ');
  return el('figure', { className }, [
    el('img', { src, alt: alt || '', loading: 'lazy', decoding: 'async' }),
    caption ? el('figcaption', { textContent: caption }) : null,
  ]);
}

// Photos marked "half" sit side by side, two to a row; "quarter", four to a row.
export function figures(photos = []) {
  const out = [];
  let row = null;
  for (const photo of photos) {
    const perRow = photo.quarter ? 4 : photo.half ? 2 : 0;
    if (!perRow) {
      row = null;
      out.push(figure(photo));
      continue;
    }
    if (!row || row.children.length === perRow || row.dataset.per !== String(perRow)) {
      row = el('div', { className: perRow === 4 ? 'photo-row photo-row-4' : 'photo-row' });
      row.dataset.per = perRow;
      out.push(row);
    }
    row.append(figure(photo));
  }
  return out;
}

export const commentaryTitle = (c) => c.title?.trim() || c.category;
