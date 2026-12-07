// Loads content.json and renders it twice: as the newspaper and as plain text.
import { supports3D, createStage, renderFlat } from './intro/stage.js';
import { el, paragraphs, linkList, commentaryTitle } from './dom.js';
import { buildPages } from './paper/pages.js';
import { createBook } from './paper/book.js';
import { tilt } from './paper/tilt.js';
import { paintSpreads, decoratePages } from './paper/art.js';

async function renderIntro() {
  const section = document.getElementById('intro');
  const stage = section.querySelector('[data-stage]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !supports3D()) {
    renderFlat(stage);
    return;
  }
  section.classList.add('is-3d');
  try {
    await createStage(section, stage);
  } catch (err) {
    console.error('3D intro failed, showing the flat picture', err);
    section.classList.remove('is-3d');
    renderFlat(stage);
  }
}

function renderPlain(data) {
  const plain = document.getElementById('plain');
  plain.append(
    el('h1', { textContent: `${data.name}: Journalism Portfolio` }),
    el('p', { textContent: `${data.publication}, ${data.term}` }),
    linkList(data),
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
    const paper = document.getElementById('paper');
    const pages = buildPages(data);
    createBook(paper, pages);
    paintSpreads(pages).catch((err) => console.error('Could not paint spread art', err));
    decoratePages(pages).catch((err) => console.error('Could not paint page decorations', err));
    tilt(paper, paper.querySelector('[data-book]'), paper.querySelector('[data-shadow]'));
    renderPlain(data);
  } catch (err) {
    console.error('Could not load content.json', err);
    document.querySelector('[data-book]').textContent = 'Could not load content.';
  }
}

init();
