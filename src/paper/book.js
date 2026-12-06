// Shows one newspaper page at a time, with buttons, arrow keys and contents links.

export function createBook(root, pages) {
  const stack = root.querySelector('[data-book]');
  const prev = root.querySelector('[data-prev]');
  const next = root.querySelector('[data-next]');
  const indicator = root.querySelector('[data-indicator]');
  let current = 0;

  stack.append(...pages);

  function show(index) {
    current = Math.max(0, Math.min(pages.length - 1, index));
    pages.forEach((p, i) => {
      p.hidden = i !== current;
    });
    pages[current].querySelector('.page-body').scrollTop = 0;
    prev.disabled = current === 0;
    next.disabled = current === pages.length - 1;
    indicator.textContent = `Page ${current + 1} of ${pages.length}`;
  }

  prev.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));

  stack.addEventListener('click', (e) => {
    const target = e.target.closest('[data-goto]');
    if (target) show(Number(target.dataset.goto) - 1);
  });

  // Arrow keys turn pages while the newspaper is on screen.
  let onScreen = false;
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
  }, { threshold: 0.5 }).observe(stack);
  document.addEventListener('keydown', (e) => {
    if (!onScreen || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'ArrowLeft') show(current - 1);
  });

  show(0);
  return { show };
}
