// The 3D storybook intro.
//
// Each painted layer becomes a flat card in 3D space at its own depth, sized
// so that from the starting camera the cards line up into the full picture.
// Scrolling moves the camera along a path through the cards: near layers
// rush past, far layers barely move, which gives the painting real depth.

import * as THREE from 'three';
import { W, H } from '../art/kit.js';
import { hillsideLayers, FOCUS, CLOUD } from '../art/hillside.js';

const FOV = 40;
const OVERSCAN = 1.18; // extra size so mouse parallax never shows an edge
const ASPECT = W / H;

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Rasterize an SVG layer to a canvas texture.
async function svgTexture(svg, width, renderer) {
  const img = new Image();
  img.decoding = 'async';
  img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.round(width / ASPECT);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(img.src);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

export function supports3D() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

// Static fallback: the layers stacked as flat images.
export function renderFlat(stage) {
  const layers = hillsideLayers();
  const imgs = layers.map((layer, i) => {
    const img = new Image();
    img.src = URL.createObjectURL(new Blob([layer.svg], { type: 'image/svg+xml' }));
    img.className = 'layer';
    img.alt = i === layers.length - 1
      ? 'Watercolor illustration of a hillside neighborhood with colorful cottages under a blue summer sky.'
      : '';
    return img;
  });
  stage.prepend(...imgs);
}

export async function createStage(section, stage) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor('#2f84c2');
  renderer.domElement.className = 'stage-canvas';
  renderer.domElement.setAttribute('role', 'img');
  renderer.domElement.setAttribute(
    'aria-label',
    'Watercolor illustration of a hillside neighborhood with colorful cottages under a blue summer sky.',
  );

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 200);

  // Smaller textures on small screens.
  const small = Math.min(screen.width, screen.height) < 700;
  const maxTex = Math.min(renderer.capabilities.maxTextureSize, small ? 2048 : 4096);
  const layers = hillsideLayers();
  const textures = await Promise.all(
    layers.map((l) => svgTexture(l.svg, Math.min(maxTex, Math.round(l.res * (small ? 0.67 : 1))), renderer)),
  );

  const cards = layers.map((layer, i) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: textures[i], transparent: true, depthWrite: false }),
    );
    mesh.renderOrder = i; // far to near
    scene.add(mesh);
    return { layer, mesh };
  });

  // Size of the frame (the 1200x900 composition) per unit of depth.
  let unitW = 1;
  let unitH = 1;
  const toWorld = (u, v, depth) =>
    new THREE.Vector3((u / W - 0.5) * unitW * depth, (0.5 - v / H) * unitH * depth, -depth);

  let posCurve;
  let lookCurve;
  const KEYS = [0, 0.42, 0.6, 0.82, 1]; // scroll progress at each camera stop

  function layout() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return; // hidden or mid-resize: keep the last layout
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();

    // Cover the viewport with the 4:3 frame at every depth.
    const fh = 2 * Math.tan((FOV * Math.PI) / 360);
    const fw = fh * camera.aspect;
    unitW = Math.max(fw, fh * ASPECT) * OVERSCAN;
    unitH = unitW / ASPECT;

    for (const { layer, mesh } of cards) {
      const s = layer.extra || 1;
      mesh.scale.set(unitW * layer.depth * s, unitH * layer.depth * s, 1);
      mesh.position.set(0, 0, -layer.depth);
    }

    // Camera path: push in toward a house, then rise over the rooftops into the tall cloud.
    const depthOf = (name) => layers.find((l) => l.name === name).depth;
    const house = toWorld(FOCUS.u, FOCUS.v, depthOf('village'));
    const cloud = toWorld(CLOUD.u, CLOUD.v, depthOf('cloudsFar'));
    const start = new THREE.Vector3(0, 0, 0);
    const above = start.clone().lerp(house, 0.8);
    above.x += (cloud.x - house.x) * 0.15;
    above.y = house.y + 2.4;

    posCurve = new THREE.CatmullRomCurve3([
      start,
      start.clone().lerp(house, 0.55),
      start.clone().lerp(house, 0.66).add(new THREE.Vector3(0, 0.25, 0)),
      above,
      above.clone().lerp(cloud, 0.92),
    ], false, 'centripetal');
    lookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, -40),
      house.clone(),
      house.clone().add(new THREE.Vector3(0, 0.35, 0)),
      cloud.clone().lerp(house, 0.3),
      cloud.clone(),
    ], false, 'centripetal');
  }

  // Map scroll progress to curve position so each stop lands at its key.
  function curveT(p) {
    for (let i = 1; i < KEYS.length; i++) {
      if (p <= KEYS[i]) {
        const f = (p - KEYS[i - 1]) / (KEYS[i] - KEYS[i - 1]);
        return (i - 1 + f) / (KEYS.length - 1);
      }
    }
    return 1;
  }

  // ---- Inputs ----
  let target = 0;
  let progress = 0;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

  function readScroll() {
    const total = section.offsetHeight - innerHeight;
    target = clamp01((scrollY - section.offsetTop) / Math.max(1, total));
  }
  addEventListener('scroll', readScroll, { passive: true });
  addEventListener('resize', () => {
    layout();
    readScroll();
  });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mouse.tx = (e.clientX / innerWidth - 0.5) * 2;
    mouse.ty = (e.clientY / innerHeight - 0.5) * 2;
  });
  stage.addEventListener('pointerleave', () => {
    mouse.tx = 0;
    mouse.ty = 0;
  });

  const title = stage.querySelector('.intro-title');
  const hint = stage.querySelector('.intro-hint');
  const drifters = cards.filter((c) => c.layer.name.startsWith('clouds'));

  // ---- Render loop (only while the intro is on screen) ----
  let visible = true;
  let last = performance.now();
  const look = new THREE.Vector3();

  function frame(now) {
    if (!visible) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    progress += (target - progress) * (1 - Math.exp(-dt * 5));
    mouse.x += (mouse.tx - mouse.x) * (1 - Math.exp(-dt * 3));
    mouse.y += (mouse.ty - mouse.y) * (1 - Math.exp(-dt * 3));

    const t = curveT(clamp01(progress) || 0); // never hand the curve a bad value
    posCurve.getPoint(t, camera.position);
    lookCurve.getPoint(t, look);
    camera.position.x += mouse.x * 0.35;
    camera.position.y -= mouse.y * 0.2;
    camera.lookAt(look);

    for (const c of drifters) {
      c.mesh.position.x = Math.sin(now / 9000 + c.layer.depth) * 0.012 * c.layer.depth;
    }

    title.style.opacity = 1 - smooth(0, 0.1, progress);
    title.style.transform = `translateY(${-progress * 300}px)`;
    hint.style.opacity = 1 - smooth(0, 0.04, progress);

    // Crossfade: the magazine waits right underneath the last frame of the scene.
    const shown = 1 - smooth(0.86, 1, progress);
    stage.style.opacity = shown;
    stage.style.pointerEvents = shown < 0.5 ? 'none' : '';
    stage.style.visibility = shown < 0.01 ? 'hidden' : '';

    if (shown >= 0.01) renderer.render(scene, camera);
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

  layout();
  readScroll();
  progress = target;
  stage.prepend(renderer.domElement);
  requestAnimationFrame(frame);
  requestAnimationFrame(() => renderer.domElement.classList.add('is-ready'));
}
