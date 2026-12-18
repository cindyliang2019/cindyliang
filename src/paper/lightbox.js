// Click (or press Enter on) a photo in the magazine to see it full size.
//
// Uses a native <dialog>, so Esc closes it, focus stays inside while it's
// open and returns to the photo afterward. Clicking outside the photo closes it.

export const ENLARGEABLE = '.photo img, .portrait';

export function enableLightbox(root) {
  const dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.innerHTML = `
    <button class="lightbox-close btn" type="button" aria-label="Close photo">Close ✕</button>
    <figure>
      <img alt="">
      <figcaption></figcaption>
    </figure>`;
  document.body.append(dialog);
  const big = dialog.querySelector('img');
  const caption = dialog.querySelector('figcaption');

  for (const img of root.querySelectorAll(ENLARGEABLE)) {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', `Enlarge photo${img.alt ? `: ${img.alt}` : ''}`);
  }

  function open(img) {
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    const text = img.closest('figure')?.querySelector('figcaption')?.textContent || '';
    caption.textContent = text;
    caption.hidden = !text;
    dialog.showModal();
  }

  root.addEventListener('click', (e) => {
    const img = e.target.closest(ENLARGEABLE);
    if (img) open(img);
  });
  root.addEventListener('keydown', (e) => {
    const img = e.target.closest?.(ENLARGEABLE);
    if (img && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      open(img);
    }
  });

  dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());
  // A click on the dark backdrop (the dialog itself, not its photo) closes it.
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => big.removeAttribute('src'));
}
