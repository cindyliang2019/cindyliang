// Loads content.json and renders it twice: as the newspaper and as plain text.
import { hillside } from './art/hillside.js';
import { svgToImg } from './art/kit.js';

function renderIntro() {
  const scene = document.querySelector('[data-scene="hillside"]');
  const { sky, land } = hillside();
  const skyImg = svgToImg(sky);
  const landImg = svgToImg(
    land,
    'Watercolor illustration of a hillside neighborhood with colorful cottages under a blue summer sky.',
  );
  skyImg.className = 'layer';
  landImg.className = 'layer';
  scene.prepend(skyImg, landImg);
}

const DRAFT = '[Draft: add this text in content.json]';

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  for (const child of [].concat(children)) {
    if (child) node.append(child);
  }
  return node;
}

function paragraphs(body) {
  const text = (body || '').trim();
  if (!text) return [el('p', { className: 'draft', textContent: DRAFT })];
  return text.split(/\n\s*\n/).map((p) => el('p', { textContent: p.trim() }));
}

function links(data) {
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

function commentaryTitle(c) {
  return c.title?.trim() || c.category;
}

function renderPaper(data) {
  document.querySelector('[data-name]').textContent = data.name;
  document.querySelector('[data-meta]').textContent =
    `${data.publication} · ${data.term}`;

  const lead = el('article', { className: 'story lead' }, [
    el('p', { className: 'kicker', textContent: data.term }),
    el('h2', { textContent: data.reflection.title }),
    ...paragraphs(data.reflection.body),
  ]);

  const leadership = el('article', { className: 'story' }, [
    el('p', { className: 'kicker', textContent: data.term }),
    el('h2', { textContent: data.leadershipReflection.title }),
    ...paragraphs(data.leadershipReflection.body),
  ]);

  const sidebar = el('aside', { className: 'story box' }, [
    el('h2', { textContent: 'More about me' }),
    links(data),
  ]);

  const commentaries = el(
    'section',
    { className: 'commentaries', ariaLabel: 'JEA category commentaries' },
    data.commentaries.map((c) =>
      el('article', { className: 'story' }, [
        el('p', { className: 'kicker', textContent: `${c.category} · ${data.term}` }),
        el('h3', { textContent: commentaryTitle(c) }),
        ...paragraphs(c.body),
      ]),
    ),
  );

  document.querySelector('[data-paper]').append(
    el('div', { className: 'front' }, [lead, el('div', { className: 'rail' }, [leadership, sidebar])]),
    commentaries,
  );
}

function renderPlain(data) {
  const plain = document.getElementById('plain');
  plain.append(
    el('h1', { textContent: `${data.name}: Journalism Portfolio` }),
    el('p', { textContent: `${data.publication}, ${data.term}` }),
    links(data),
    el('h2', { textContent: `${data.reflection.title} (${data.term})` }),
    ...paragraphs(data.reflection.body),
    el('h2', { textContent: `${data.leadershipReflection.title} (${data.term})` }),
    ...paragraphs(data.leadershipReflection.body),
    el('h2', { textContent: `JEA Category Commentaries (${data.term})` }),
    ...data.commentaries.flatMap((c) => [
      el('h3', { textContent: `${c.category}: ${commentaryTitle(c)}` }),
      ...paragraphs(c.body),
    ]),
  );
}

function setupPlainToggle() {
  const button = document.getElementById('toggle-plain');
  const set = (on) => {
    document.body.classList.toggle('plain-mode', on);
    document.getElementById('plain').hidden = !on;
    button.setAttribute('aria-pressed', String(on));
    button.textContent = on ? 'Newspaper view' : 'Plain text';
    const url = new URL(location.href);
    on ? url.searchParams.set('plain', '') : url.searchParams.delete('plain');
    history.replaceState(null, '', url);
    window.scrollTo(0, 0);
  };
  button.addEventListener('click', () => set(!document.body.classList.contains('plain-mode')));
  if (new URLSearchParams(location.search).has('plain')) set(true);
}

function setupSkip() {
  document.getElementById('skip-intro').addEventListener('click', (e) => {
    e.preventDefault();
    const paper = document.getElementById('paper');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    paper.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    paper.focus({ preventScroll: true });
  });
}

async function init() {
  renderIntro();
  setupSkip();
  setupPlainToggle();
  try {
    const res = await fetch('/content.json');
    const data = await res.json();
    renderPaper(data);
    renderPlain(data);
  } catch (err) {
    console.error('Could not load content.json', err);
    document.querySelector('[data-paper]').textContent = 'Could not load content.';
  }
}

init();
