// Builds the newspaper's pages from content.json.
// Order: front page (masthead + contents), reflection (one or two pages),
// one page per JEA category, leadership reflection, back page (about + links).

import { el, paragraphs, firstWords, linkList, commentaryTitle, figures } from '../dom.js';

function folio(data, number) {
  return el('header', { className: 'folio' }, [
    el('span', { textContent: data.name }),
    el('span', { textContent: data.term }),
    el('span', { textContent: `Page ${number}` }),
  ]);
}

function page(data, number, label, body) {
  return el(
    'section',
    { className: 'page', 'data-page': number, 'aria-label': `Page ${number}: ${label}` },
    [folio(data, number), el('div', { className: 'page-body' }, body)],
  );
}

function article(data, { kicker, headline, deck, body, photos }) {
  return el('article', { className: 'article' }, [
    el('p', { className: 'kicker', textContent: kicker }),
    el('h2', { className: 'headline', textContent: headline }),
    deck ? el('p', { className: 'deck', textContent: deck }) : null,
    el('div', { className: 'columns' }, [
      ...figures((photos || []).filter((p) => p.inset)),
      ...paragraphs(body),
      ...figures((photos || []).filter((p) => p.beside)),
    ]),
    ...figures((photos || []).filter((p) => !p.inset && !p.beside)),
  ]);
}

export function buildPages(data) {
  // Inside pages first, so the front page's contents can list them.
  const inside = [
    {
      label: data.reflection.title,
      kicker: data.term,
      body: data.reflection.body,
      photos: data.reflection.photos,
    },
    // A long reflection can run onto a second page.
    ...(data.reflection.continued
      ? [{
          label: data.reflection.title,
          kicker: `${data.term} · Continued`,
          body: data.reflection.continued.body,
          photos: data.reflection.continued.photos,
          continued: true,
        }]
      : []),
    ...data.commentaries.map((c) => ({
      label: c.category,
      headline: commentaryTitle(c),
      kicker: c.continued ? `${data.term} · Continued` : data.term,
      body: c.body,
      photos: c.photos,
      continued: c.continued,
    })),
    // Last, so the two-page sections keep their spreads and it faces About the Author.
    {
      label: data.leadershipReflection.title,
      kicker: data.term,
      body: data.leadershipReflection.body,
    },
  ];

  const pages = [];
  const contents = [];

  inside.forEach((item, i) => {
    const number = i + 2;
    // A section that runs onto a second page is listed once, as "6–7".
    const prev = contents[contents.length - 1];
    if (item.continued && prev) prev.number = `${prev.number}–${number}`;
    else contents.push({ number, label: item.label });
    pages.push(
      page(data, number, item.label, [
        article(data, {
          kicker: item.kicker,
          headline: item.headline || item.label,
          body: item.body,
          photos: item.photos,
        }),
      ]),
    );
  });

  const backNumber = inside.length + 2;
  contents.push({ number: backNumber, label: 'About the Author' });
  pages.push(
    page(data, backNumber, 'About the Author', [
      el('article', { className: 'article about' }, [
        el('p', { className: 'kicker', textContent: data.term }),
        el('h2', { className: 'headline', textContent: 'About the Author' }),
        el('div', { className: 'about-body' }, [
          data.portrait
            ? el('img', { className: 'portrait', src: data.portrait.src, alt: data.portrait.alt || '', decoding: 'async' })
            : null,
          el('p', {
            textContent: `${data.name} is a journalist with ${data.publication}. This portfolio collects work from ${data.term}.`,
          }),
          linkList(data),
        ]),
      ]),
    ]),
  );

  const teaser = firstWords(data.reflection.body, 45);
  const front = page(data, 1, 'Front page', [
    el('div', { className: 'masthead' }, [
      el('p', { className: 'masthead-meta', textContent: `${data.publication} · ${data.term} Edition` }),
      el('h1', { className: 'masthead-title', textContent: data.name }),
      el('p', { className: 'masthead-sub', textContent: 'Journalism Portfolio' }),
    ]),
    el('div', { className: 'front-grid' }, [
      el('nav', { className: 'contents', 'aria-label': 'Contents' }, [
        el('h2', { className: 'section-label', textContent: 'In this edition' }),
        el(
          'ol',
          {},
          contents.map(({ number, label }) =>
            el('li', {}, el('button', { type: 'button', 'data-goto': parseInt(number, 10) }, [
              el('span', { className: 'toc-label', textContent: label }),
              el('span', { className: 'toc-dots', 'aria-hidden': 'true' }),
              el('span', { className: 'toc-page', textContent: number }),
            ])),
          ),
        ),
      ]),
      el('aside', { className: 'front-lead' }, [
        el('p', { className: 'kicker', textContent: `Reflection · ${data.term}` }),
        el('h2', { className: 'headline', textContent: data.reflection.title }),
        el('p', { className: teaser ? '' : 'draft', textContent: teaser || '[Draft: the reflection opens here.]' }),
        el('button', { type: 'button', className: 'continued', 'data-goto': 2, textContent: 'Continued on page 2 →' }),
      ]),
    ]),
  ]);

  return [front, ...pages];
}
