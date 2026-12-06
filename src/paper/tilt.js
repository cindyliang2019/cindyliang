// Tilts the newspaper toward the cursor using a damped spring, and slides its
// cast shadow to match. Off for touch screens and reduced motion.

const STIFFNESS = 170; // how hard the spring pulls toward the target
const DAMPING = 16; // how quickly the wobble settles
const MAX_X = 5; // degrees of tilt up/down
const MAX_Y = 7; // degrees of tilt left/right

export function tilt(area, book, shadow) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  if (!fine.matches) return;

  const axes = { x: { pos: 0, vel: 0, target: 0 }, y: { pos: 0, vel: 0, target: 0 } };
  let running = false;
  let last = 0;

  function apply() {
    const rx = axes.x.pos;
    const ry = axes.y.pos;
    book.style.transform = rx || ry ? `perspective(4800px) rotateX(${rx}deg) rotateY(${ry}deg)` : '';
    shadow.style.transform = `translate3d(${ry * 2.5}px, ${18 - rx * 2.5}px, 0) scale(${1 - Math.abs(rx) * 0.004})`;
  }

  function frame(now) {
    const dt = Math.min(0.032, (now - last) / 1000);
    last = now;
    let moving = false;
    for (const a of Object.values(axes)) {
      const acc = STIFFNESS * (a.target - a.pos) - DAMPING * a.vel;
      a.vel += acc * dt;
      a.pos += a.vel * dt;
      if (Math.abs(a.vel) > 0.01 || Math.abs(a.target - a.pos) > 0.01) moving = true;
      else {
        a.pos = a.target;
        a.vel = 0;
      }
    }
    apply();
    if (moving) requestAnimationFrame(frame);
    else running = false;
  }

  function wake() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  area.addEventListener('pointermove', (e) => {
    if (reduce.matches || e.pointerType !== 'mouse') return;
    const r = book.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)));
    const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2)));
    axes.x.target = -ny * MAX_X;
    axes.y.target = nx * MAX_Y;
    wake();
  });

  area.addEventListener('pointerleave', () => {
    axes.x.target = 0;
    axes.y.target = 0;
    wake();
  });
}
