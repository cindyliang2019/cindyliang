// Shows one newspaper page at a time and turns pages in 3D.
// Buttons, arrow keys and contents links all turn pages.

import { flip } from './flip.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

export function createBook(root, pages) {
  const stack = root.querySelector('[data-book]');
  const prev = root.querySelector('[data-prev]');
  const next = root.querySelector('[data-next]');
  const indicator = root.querySelector('[data-indicator]');
  let current = 0;
  let busy = false;

  stack.append(...pages);

  function setVisible(index) {
    current = index;
    pages.forEach((p, i) => {
      p.hidden = i !== current;
    });
    prev.disabled = current === 0;
    next.disabled = current === pages.length - 1;
    indicator.textContent = `Page ${current + 1} of ${pages.length}`;
  }

  async function go(index) {
    index = Math.max(0, Math.min(pages.length - 1, index));
    if (index === current || busy) return;
    pages[index].querySelector('.page-body').scrollTop = 0;

    if (reducedMotion.matches) {
      setVisible(index);
      return;
    }

    busy = true;
    if (index > current) {
      // Lift the current page and turn it over, revealing the new one.
      const leaving = pages[current];
      const scrollTop = leaving.querySelector('.page-body').scrollTop;
      setVisible(index);
      await flip(stack, leaving, { from: 0, to: 1, scrollTop });
    } else {
      // Bring the earlier page back over from the left.
      await flip(stack, pages[index], { from: 1, to: 0 });
      setVisible(index);
    }
    busy = false;
  }

  prev.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));

  stack.addEventListener('click', (e) => {
    const target = e.target.closest('[data-goto]');
    if (target) go(Number(target.dataset.goto) - 1);
  });

  // Arrow keys turn pages while the newspaper is on screen.
  let onScreen = false;
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
  }, { threshold: 0.5 }).observe(stack);
  document.addEventListener('keydown', (e) => {
    if (!onScreen || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') go(current + 1);
    if (e.key === 'ArrowLeft') go(current - 1);
  });

  setVisible(0);
  return { go };
}
