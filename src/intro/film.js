// The storybook intro: a short film, played by scrolling.
//
// Scrolling down plays it forward and scrolling up plays it back. When the
// balloon has landed on the porch, the camera keeps pushing in toward the
// rolled-up newspaper on the step, and the film fades into the magazine,
// which waits right underneath.

const DESCRIPTION =
  'Animated watercolor film: a yellow hot air balloon carrying a Westie in a gingham bandana and a little yellow bird ' +
  'drifts over a koi lake and a hillside village, then lands on a porch beside a rolled-up newspaper.';

const DURATION = 24.06; // seconds; replaced by the real length once the video loads
const FILM_END = 0.84; // share of the scroll spent playing the film; the rest zooms into the paper
const PAPER = { x: 0.388, y: 0.773 }; // the rolled newspaper on the step, in the last frame (share of width/height)
const PAPER_W = 0.16; // the newspaper's width, as a share of the frame
const FILL = 0.9; // the zoom ends with the newspaper this wide on screen
const MAX_ZOOM = 6;

// On narrow screens the film is cropped; keep the balloon in view by sliding
// the crop along with it (film time share -> horizontal position).
const FOLLOW = [
  [0, 0.68],
  [0.25, 0.62],
  [0.55, 0.5],
  [0.82, 0.45],
  [1, PAPER.x],
];

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
function follow(t) {
  for (let i = 1; i < FOLLOW.length; i++) {
    const [t0, x0] = FOLLOW[i - 1];
    const [t1, x1] = FOLLOW[i];
    if (t <= t1) return x0 + (x1 - x0) * smooth(t0, t1, t);
  }
  return PAPER.x;
}

const small = () => Math.min(screen.width, screen.height) < 700 || innerWidth < 900;
// Sharp screens (Retina) get the full-size film; the 1600 one would look soft there.
const size = () => (small() ? 960 : devicePixelRatio >= 1.5 ? 2560 : 1600);

// Reduced motion (or no video support): the film's first frame as a still.
export function renderStill(stage) {
  const img = new Image();
  img.className = 'stage-still';
  img.src = `/intro/poster-${size()}.jpg`;
  img.alt = DESCRIPTION;
  stage.prepend(img);
}

export function supportsFilm() {
  return !!document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028"');
}

export function createFilm(section, stage) {
  const video = document.createElement('video');
  Object.assign(video, { muted: true, playsInline: true, preload: 'auto', disablePictureInPicture: true });
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('aria-hidden', 'true');
  video.poster = `/intro/poster-${size()}.jpg`;
  video.src = `/intro/film-${size()}.mp4`;
  video.className = 'stage-video';
  stage.setAttribute('role', 'img');
  stage.setAttribute('aria-label', DESCRIPTION);
  stage.prepend(video);

  let duration = DURATION;
  video.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(video.duration)) duration = video.duration;
  });

  // iPhones won't show seeked frames until the video has played once.
  // Start and stop it on the first touch or scroll.
  let unlocked = false;
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    video.play().then(() => video.pause()).catch(() => {});
  }
  addEventListener('touchstart', unlock, { once: true, passive: true });
  addEventListener('scroll', unlock, { once: true, passive: true });

  // ---- Scroll ----
  let target = 0;
  let progress = 0;
  function readScroll() {
    const total = section.offsetHeight - innerHeight;
    target = clamp01((scrollY - section.offsetTop) / Math.max(1, total));
  }
  addEventListener('scroll', readScroll, { passive: true });
  addEventListener('resize', readScroll);

  const title = stage.querySelector('.intro-title');
  const hint = stage.querySelector('.intro-hint');

  // ---- Frame loop (only while the intro is on screen) ----
  let visible = true;
  let last = performance.now();

  function frame(now) {
    if (!visible) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    progress += (target - progress) * (1 - Math.exp(-dt * 6));
    if (Math.abs(target - progress) < 0.0004) progress = target;

    // Play the film to the scroll position.
    const filmT = clamp01(progress / FILM_END);
    const time = Math.min(duration - 0.05, filmT * duration);
    if (!video.seeking && video.readyState >= 1 && Math.abs(video.currentTime - time) > 1 / 60) {
      video.currentTime = time;
    }

    // Where the newspaper is on screen, given how the film is cropped.
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const fit = Math.max(w / 16, h / 9);
    const vw = 16 * fit;
    const vh = 9 * fit;
    const posX = follow(filmT);
    video.style.objectPosition = `${(posX * 100).toFixed(2)}% 50%`;
    const left = (w - vw) * posX; // how object-position places the film
    const px = left + PAPER.x * vw;
    const py = (h - vh) / 2 + PAPER.y * vh;

    // After the landing, push in on the paper and bring it to the middle.
    const z = smooth(FILM_END, 1, progress);
    const zoom = Math.max(1, Math.min(MAX_ZOOM, (FILL * w) / (PAPER_W * vw)));
    const scale = 1 + (zoom - 1) * z * z;
    video.style.transformOrigin = `${px.toFixed(1)}px ${py.toFixed(1)}px`;
    // Slide toward the middle, but never so far that an edge of the film shows.
    const tx = Math.max((w - px) * (1 - scale), Math.min(px * (scale - 1), (w / 2 - px) * z));
    const ty = Math.max((h - py) * (1 - scale), Math.min(py * (scale - 1), (h / 2 - py) * z));
    video.style.transform = z ? `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${scale.toFixed(3)})` : '';

    title.style.opacity = 1 - smooth(0, 0.06, progress);
    title.style.transform = `translateY(${-progress * 300}px)`;
    hint.style.opacity = 1 - smooth(0, 0.03, progress);

    // Crossfade: the magazine is right underneath the last frame.
    const shown = 1 - smooth(0.92, 1, progress);
    stage.style.opacity = shown;
    stage.style.pointerEvents = shown < 0.5 ? 'none' : '';
    stage.style.visibility = shown < 0.01 ? 'hidden' : '';

    requestAnimationFrame(frame);
  }

  new IntersectionObserver(([entry]) => {
    const was = visible;
    visible = entry.isIntersecting;
    if (visible && !was) {
      last = performance.now();
      requestAnimationFrame(frame);
    }
  }).observe(section);

  readScroll();
  progress = target;
  requestAnimationFrame(frame);
}
