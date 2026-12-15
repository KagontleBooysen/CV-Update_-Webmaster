import './style.css';
import '@fontsource/archivo-black/latin-400.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource/ibm-plex-sans/latin-400.css';
import '@fontsource/ibm-plex-sans/latin-500.css';
import '@fontsource/ibm-plex-sans/latin-600.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import './site.js';
import { createPythonRain } from './python-rain.js';
import * as THREE from 'three';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(window.location.search);
const captureMode = params.has('t');
const host = document.getElementById('webgl');
const heroVisual = document.getElementById('hero-visual');
const hero = document.getElementById('top');

function randomGenerator(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function buildScene() {
  await Promise.all([
    document.fonts.load('400 250px "Archivo Black"'),
    document.fonts.load('400 11px "IBM Plex Mono"'),
  ]);
  const rand = randomGenerator(20261214);
  const pythonRain = createPythonRain(document.getElementById('python-code-rain'), reducedMotion);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 60);
  camera.position.set(0, 0, 9.2);
  const sculpture = new THREE.Group();
  scene.add(sculpture);

  const mask = document.createElement('canvas');
  mask.width = 640;
  mask.height = 360;
  const maskContext = mask.getContext('2d', { willReadFrequently: true });
  maskContext.clearRect(0, 0, mask.width, mask.height);
  maskContext.fillStyle = '#ffffff';
  maskContext.textAlign = 'center';
  maskContext.textBaseline = 'middle';
  maskContext.font = '400 250px "Archivo Black"';
  maskContext.fillText('KB', mask.width / 2, mask.height / 2 + 8);
  const pixels = maskContext.getImageData(0, 0, mask.width, mask.height).data;

  const positions = [];
  const sizes = [];
  const phases = [];
  const kinds = [];
  const stride = 2;
  for (let y = 0; y < mask.height; y += stride) {
    for (let x = 0; x < mask.width; x += stride) {
      if (pixels[(y * mask.width + x) * 4 + 3] < 100 || rand() < 0.08) continue;
      const nx = x / mask.width - 0.5;
      const ny = y / mask.height - 0.5;
      positions.push(
        nx * 7.2 + (rand() - 0.5) * 0.018,
        -ny * 4.05 + (rand() - 0.5) * 0.018,
        (rand() - 0.5) * 1.15 + Math.sin(nx * 5.2) * 0.18 + Math.cos(ny * 4.1) * 0.12,
      );
      sizes.push(1.3 + rand() * 1.65);
      phases.push(rand() * Math.PI * 2);
      kinds.push(0.65 + rand() * 0.35);
    }
  }
  const monogramPoints = positions.length / 3;

  for (let i = 0; i < 1000; i += 1) {
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const radius = 4.2 + rand() * 1.7;
    positions.push(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.cos(phi) * 0.7,
      radius * Math.sin(phi) * Math.sin(theta) * 0.6,
    );
    sizes.push(0.65 + rand() * 0.8);
    phases.push(rand() * Math.PI * 2);
    kinds.push(0.08 + rand() * 0.15);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
  geometry.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1));
  geometry.setAttribute('aKind', new THREE.Float32BufferAttribute(kinds, 1));
  geometry.computeBoundingSphere();

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uMotion: { value: reducedMotion ? 0 : 1 },
      uCyan: { value: new THREE.Color('#2cc9ff') },
      uMagenta: { value: new THREE.Color('#d946ef') },
    },
    vertexShader: `
      attribute float aSize;
      attribute float aPhase;
      attribute float aKind;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uMotion;
      uniform vec3 uCyan;
      uniform vec3 uMagenta;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec3 transformed = position;
        transformed.z += (sin(position.x * 1.35 + uTime * 0.6 + aPhase) * 0.12 + cos(position.y * 1.8 + uTime * 0.4 + aPhase) * 0.08) * uMotion;
        transformed.x += sin(position.y * 2.1 + uTime * 0.25 + aPhase) * 0.025 * uMotion;
        vec4 viewPosition = modelViewMatrix * vec4(transformed, 1.0);
        float colorMix = clamp((position.x + 3.6) / 7.2 + sin(aPhase + uTime * 0.15) * 0.08 * uMotion, 0.0, 1.0);
        vColor = mix(uCyan, uMagenta, colorMix);
        vAlpha = 0.18 + aKind * 0.65;
        gl_PointSize = aSize * uPixelRatio * (12.0 / max(1.0, -viewPosition.z));
        gl_Position = projectionMatrix * viewPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float distanceToCenter = length(gl_PointCoord - vec2(0.5));
        float alpha = smoothstep(0.5, 0.08, distanceToCenter) * vAlpha;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(vColor, alpha);
      }
    `,
  });
  const cloud = new THREE.Points(geometry, material);
  sculpture.add(cloud);

  function addOrbit(radius, rotation, color, opacity) {
    const points = [];
    for (let i = 0; i < 192; i += 1) {
      const angle = (i / 192) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.38, Math.sin(angle) * radius * 0.24));
    }
    const ring = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    ring.rotation.set(rotation[0], rotation[1], rotation[2]);
    sculpture.add(ring);
    return ring;
  }
  const rings = [
    addOrbit(4.25, [0.55, 0.15, -0.18], 0x2cc9ff, 0.18),
    addOrbit(4.65, [-0.42, 0.55, 0.28], 0xd946ef, 0.11),
  ];

  let pointer = { x: 0, y: 0 };
  let scrollProgress = 0;
  let baseX = 2.2;
  let baseY = 0;
  let inView = true;
  let paused = captureMode || reducedMotion;

  function updateScroll() {
    scrollProgress = Math.min(1, Math.max(0, window.scrollY / Math.max(1, hero.offsetHeight)));
  }
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  if (!reducedMotion) {
    window.addEventListener('pointermove', (event) => {
      pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = -(event.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => { pointer = { x: 0, y: 0 }; });
  }

  function sample(time) {
    pythonRain.sample(time, pointer.x, scrollProgress);
    material.uniforms.uTime.value = time;
    sculpture.rotation.y = -0.18 + pointer.x * 0.16 + scrollProgress * 0.7 + Math.sin(time * 0.18) * 0.04 * material.uniforms.uMotion.value;
    sculpture.rotation.x = 0.04 + pointer.y * 0.07 + Math.sin(time * 0.22) * 0.025 * material.uniforms.uMotion.value;
    sculpture.position.set(baseX, baseY + scrollProgress * 0.55, 0);
    rings[0].rotation.z = -0.18 + time * 0.025 * material.uniforms.uMotion.value;
    rings[1].rotation.z = 0.28 - time * 0.02 * material.uniforms.uMotion.value;
    camera.position.x += (pointer.x * 0.32 - camera.position.x) * 0.05;
    camera.position.y += (pointer.y * 0.2 - camera.position.y) * 0.05;
    camera.lookAt(pointer.x * 0.06, pointer.y * 0.04, 0);
  }

  function draw() {
    pythonRain.draw();
    renderer.render(scene, camera);
    window.__CV_STATS__ = {
      points: positions.length / 3,
      monogramPoints,
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      pythonStreams: pythonRain.stats.streams,
      pythonLines: pythonRain.stats.linesDrawn,
      pythonLanguage: pythonRain.stats.language,
      fallback: false,
    };
  }

  function resize() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const compact = width <= 800;
    baseX = compact ? 0.8 : Math.min(3.1, 1.1 + camera.aspect * 1.35);
    baseY = compact ? 1.0 : 0;
    const scale = compact ? 0.57 : Math.min(0.8, 0.58 + width / 9000);
    sculpture.scale.setScalar(scale);
    material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
    sample(params.has('t') ? Number(params.get('t')) || 0 : 0);
    draw();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  resize();

  const visibilityObserver = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; }, { threshold: 0 });
  visibilityObserver.observe(hero);

  function animate(time) {
    if (!paused && inView && !document.hidden) {
      sample(time / 1000);
      draw();
    }
  }

  window.__seek = (time) => {
    paused = true;
    renderer.setAnimationLoop(null);
    const value = Number(time);
    sample(Number.isFinite(value) && value >= 0 ? value : 0);
    draw();
  };
  window.__play = () => {
    paused = false;
    if (!reducedMotion) renderer.setAnimationLoop(animate);
  };

  if (!paused) renderer.setAnimationLoop(animate);
  else { sample(params.has('t') ? Number(params.get('t')) || 0 : 0); draw(); }
  heroVisual.classList.add('is-ready');
  window.__SCENE_READY__ = true;
}

buildScene().catch(() => {
  window.__CV_STATS__ = { fallback: true };
  window.__SCENE_READY__ = true;
});
