// Loads content.json and renders it twice: as the newspaper and as plain text.
import { supportsFilm, createFilm, renderStill } from './intro/film.js';
import { el, paragraphs, linkList, commentaryTitle, figures } from './dom.js';
import { buildPages } from './paper/pages.js';
import { createBook } from './paper/book.js';
import { enableLightbox } from './paper/lightbox.js';
import { tilt } from './paper/tilt.js';
import { paintSpreads } from './paper/art.js';

function renderIntro() {
  const section = document.getElementById('intro');
  const stage = section.querySelector('[data-stage]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !supportsFilm()) {
    renderStill(stage);
    return;
  }
  section.classList.add('is-film');
  createFilm(section, stage);
}

function renderPlain(data) {
  const plain = document.getElementById('plain');
  plain.append(
    el('h1', { textContent: `${data.name}: Journalism Portfolio` }),
    el('p', { textContent: `${data.publication}, ${data.term}` }),
    data.portrait ? el('img', { className: 'portrait', src: data.portrait.src, alt: data.portrait.alt || '' }) : '',
    linkList(data),
    el('h2', { textContent: `${data.reflection.title} (${data.term})` }),
    ...paragraphs(data.reflection.body),
    ...figures(data.reflection.photos),
    ...(data.reflection.continued
      ? [...paragraphs(data.reflection.continued.body), ...figures(data.reflection.continued.photos)]
      : []),
    el('h2', { textContent: `${data.leadershipReflection.title} (${data.term})` }),
    ...paragraphs(data.leadershipReflection.body),
    ...figures(data.leadershipReflection.photos),
    ...(data.leadershipReflection.continued
      ? [...paragraphs(data.leadershipReflection.continued.body), ...figures(data.leadershipReflection.continued.photos)]
      : []),
    el('h2', { textContent: `JEA Category Commentaries (${data.term})` }),
    ...data.commentaries.flatMap((c) => [
      c.continued ? null : el('h3', { textContent: `${c.category}: ${commentaryTitle(c)}` }),
      ...paragraphs(c.body),
      ...figures(c.photos),
    ].filter(Boolean)),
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
    const paper = document.getElementById('paper');
    const pages = buildPages(data);
    createBook(paper, pages);
    enableLightbox(paper);
    paintSpreads(pages).catch((err) => console.error('Could not paint spread art', err));
    tilt(paper, paper.querySelector('[data-book]'), paper.querySelector('[data-shadow]'));
    renderPlain(data);
  } catch (err) {
    console.error('Could not load content.json', err);
    document.querySelector('[data-book]').textContent = 'Could not load content.';
  }
}

init();
