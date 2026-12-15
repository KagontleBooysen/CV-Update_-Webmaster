import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const header = document.getElementById('site-header');
const menuButton = document.getElementById('menu-button');
const navigation = document.getElementById('primary-nav');

function setMenu(open) {
  navigation.classList.toggle('is-open', open);
  header.classList.toggle('menu-active', open);
  document.body.classList.toggle('menu-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? 'Close' : 'Menu';
}

menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
navigation.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener('pointerdown', (event) => {
  if (menuButton.getAttribute('aria-expanded') === 'true' && !header.contains(event.target)) setMenu(false);
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 800) setMenu(false);
});
window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 24), { passive: true });
header.classList.toggle('scrolled', window.scrollY > 24);

if (!reducedMotion) {
  const entrance = gsap.timeline({ defaults: { ease: 'power4.inOut' } });
  entrance
    .from('.hero-kicker', { opacity: 0, y: 16, duration: 0.45 })
    .from('.title-one > span', { yPercent: 115, duration: 0.9 }, '<')
    .from('.title-two > span', { yPercent: -115, duration: 0.9 }, '<')
    .from('.title-connector > span', { opacity: 0, x: -24, duration: 0.45, ease: 'power3.out' }, '-=0.35')
    .from('.hero-intro', { opacity: 0, y: 24, duration: 0.5, ease: 'power3.out' }, '-=0.2')
    .from('.hero-foot > div', { opacity: 0, y: 16, stagger: 0.05, duration: 0.4, ease: 'power3.out' }, '-=0.3');

  gsap.to('.hero-copy', {
    opacity: 0,
    y: -48,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: '72% top', scrub: true },
  });
  gsap.to('.hero-foot', {
    opacity: 0,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: '35% top', scrub: true },
  });

  document.querySelectorAll('.section-heading, .about-copy, .experience-heading, .projects-heading, .skills-heading, .contact h2').forEach((element) => {
    gsap.from(element, {
      opacity: 0.35,
      y: 36,
      duration: 0.7,
      ease: 'power3.out',
      scrollTrigger: { trigger: element, start: 'top 88%', once: true },
    });
  });
  document.querySelectorAll('.timeline-item, .skill-row').forEach((element) => {
    gsap.from(element, {
      opacity: 0.3,
      y: 28,
      duration: 0.55,
      ease: 'power3.out',
      scrollTrigger: { trigger: element, start: 'top 92%', once: true },
    });
  });

  const media = gsap.matchMedia();
  media.add('(min-width: 801px)', () => {
    document.querySelectorAll('.project-row').forEach((row, index) => {
      const drift = Math.sin((index + 1) * 2.17) * 20;
      gsap.fromTo(row, { x: drift }, {
        x: 0,
        ease: 'none',
        scrollTrigger: { trigger: row, start: 'top bottom', end: 'center center', scrub: 0.7 },
      });
    });
  });
}

function seededRandom(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cyan = '#2cc9ff';
const magenta = '#d946ef';
const paper = '#f3f3f3';
const charcoal = '#2a2722';

function baseDrawing(canvas, seed) {
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return null;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(bounds.width * ratio);
  const pixelHeight = Math.round(bounds.height * ratio);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const w = bounds.width;
  const h = bounds.height;
  ctx.fillStyle = charcoal;
  ctx.fillRect(0, 0, w, h);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(243,243,243,0.07)';
  const unit = Math.max(28, w / 16);
  for (let x = unit; x < w; x += unit) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = unit; y < h; y += unit) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  return { ctx, w, h, rand: seededRandom(seed) };
}

function drawCough(canvas, time = 0) {
  const state = baseDrawing(canvas, 19);
  if (!state) return;
  const { ctx, w, h, rand } = state;
  const mid = h * 0.44;
  [['#2cc9ff', 1, 0], ['#d946ef', 0.52, 1.7]].forEach(([color, strength, phase]) => {
    ctx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const envelope = 0.25 + 0.75 * Math.sin((x / w) * Math.PI) ** 2;
      const y = mid + (Math.sin(x * 0.045 + phase + time * 1.8) * h * 0.17 + Math.sin(x * 0.137 + phase + time * 2.2) * h * 0.055) * envelope * strength;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });
  const bars = Math.floor(w / 7);
  for (let i = 0; i < bars; i += 1) {
    const x = (i + 0.5) * (w / bars);
    const height = (0.08 + rand() * 0.16 + (Math.sin(time * 3 + i * 0.42) + 1) * 0.025) * h;
    const gradient = ctx.createLinearGradient(0, h * 0.88 - height, 0, h * 0.88);
    gradient.addColorStop(0, rand() > 0.82 ? magenta : cyan);
    gradient.addColorStop(1, 'rgba(44,201,255,0.03)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x, h * 0.88 - height, Math.max(1, w / bars - 3), height);
  }
  ctx.strokeStyle = 'rgba(243,243,243,0.45)';
  ctx.beginPath(); ctx.moveTo(w * 0.08, h * 0.15); ctx.lineTo(w * 0.08, h * 0.88); ctx.lineTo(w * 0.92, h * 0.88); ctx.stroke();
}

function drawFairness(canvas, time = 0) {
  const state = baseDrawing(canvas, 37);
  if (!state) return;
  const { ctx, w, h, rand } = state;
  const pad = w * 0.09;
  const chartY = h * 0.25;
  const chartW = w - pad * 2;
  const chartH = h * 0.52;
  ctx.font = '10px "IBM Plex Mono"';
  ctx.fillStyle = paper;
  ctx.fillText('PATIENT SUBGROUP AUDIT', pad, h * 0.11);
  ctx.fillStyle = cyan;
  ctx.fillRect(pad, h * 0.16, 12, 3);
  ctx.fillStyle = 'rgba(243,243,243,0.65)';
  ctx.fillText('RESNET-50', pad + 20, h * 0.16 + 4);
  ctx.fillStyle = magenta;
  ctx.fillRect(pad + 112, h * 0.16, 12, 3);
  ctx.fillStyle = 'rgba(243,243,243,0.65)';
  ctx.fillText('SWIN V2', pad + 132, h * 0.16 + 4);
  ctx.fillStyle = 'rgba(44,201,255,0.055)';
  ctx.fillRect(pad, chartY + chartH * 0.32, chartW, chartH * 0.16);
  ctx.strokeStyle = 'rgba(243,243,243,0.28)';
  ctx.beginPath(); ctx.moveTo(pad, chartY); ctx.lineTo(pad, chartY + chartH); ctx.lineTo(pad + chartW, chartY + chartH); ctx.stroke();
  const groupWidth = chartW / 4;
  for (let i = 0; i < 4; i += 1) {
    const centre = pad + groupWidth * (i + 0.5);
    const first = chartH * (0.46 + rand() * 0.3 + Math.sin(time * 1.2 + i) * 0.018);
    const second = chartH * (0.43 + rand() * 0.32 + Math.cos(time * 1.1 + i) * 0.018);
    const barWidth = Math.min(28, groupWidth * 0.18);
    const gradientA = ctx.createLinearGradient(0, chartY + chartH - first, 0, chartY + chartH);
    gradientA.addColorStop(0, cyan); gradientA.addColorStop(1, 'rgba(44,201,255,0.08)');
    const gradientB = ctx.createLinearGradient(0, chartY + chartH - second, 0, chartY + chartH);
    gradientB.addColorStop(0, magenta); gradientB.addColorStop(1, 'rgba(217,70,239,0.08)');
    ctx.fillStyle = gradientA;
    ctx.fillRect(centre - barWidth - 4, chartY + chartH - first, barWidth, first);
    ctx.fillStyle = gradientB;
    ctx.fillRect(centre + 4, chartY + chartH - second, barWidth, second);
    ctx.fillStyle = 'rgba(243,243,243,0.58)';
    ctx.textAlign = 'center';
    ctx.fillText(`GROUP ${String.fromCharCode(65 + i)}`, centre, chartY + chartH + 24);
  }
  ctx.textAlign = 'start';
  const scanX = pad + ((time * 0.09) % 1) * chartW;
  ctx.strokeStyle = 'rgba(143,255,225,0.65)';
  ctx.shadowColor = '#8fffe1'; ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.moveTo(scanX, chartY); ctx.lineTo(scanX, chartY + chartH); ctx.stroke();
  ctx.shadowBlur = 0;
}

function drawNlp(canvas, time = 0) {
  const state = baseDrawing(canvas, 53);
  if (!state) return;
  const { ctx, w, h, rand } = state;
  const pad = w * 0.09;
  const plotY = h * 0.25;
  const plotW = w - pad * 2;
  const plotH = h * 0.51;
  ctx.font = '10px "IBM Plex Mono"';
  ctx.fillStyle = paper;
  ctx.fillText('VADER / HUMAN AGREEMENT', pad, h * 0.1);
  ctx.fillStyle = cyan;
  ctx.font = '12px "IBM Plex Mono"';
  ctx.fillText('r = 0.0043   p = 0.8927', pad, h * 0.17);
  ctx.strokeStyle = 'rgba(243,243,243,0.28)';
  ctx.strokeRect(pad, plotY, plotW, plotH);
  const points = [];
  for (let i = 0; i < 84; i += 1) {
    const x = pad + rand() * plotW;
    const y = plotY + rand() * plotH;
    points.push({ x, y });
    ctx.fillStyle = i % 7 === 0 ? 'rgba(217,70,239,0.58)' : 'rgba(243,243,243,0.32)';
    ctx.beginPath(); ctx.arc(x, y, 1.5 + rand() * 1.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = cyan;
  ctx.lineWidth = 2;
  ctx.shadowColor = cyan; ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(pad, plotY + plotH * 0.51);
  ctx.lineTo(pad + plotW, plotY + plotH * 0.49);
  ctx.stroke();
  ctx.shadowBlur = 0;
  const scanX = pad + ((time * 0.075) % 1) * plotW;
  ctx.strokeStyle = 'rgba(143,255,225,0.5)';
  ctx.beginPath(); ctx.moveTo(scanX, plotY); ctx.lineTo(scanX, plotY + plotH); ctx.stroke();
  const focus = points[Math.floor((time * 3) % points.length)];
  ctx.strokeStyle = magenta;
  ctx.beginPath(); ctx.arc(focus.x, focus.y, 7 + Math.sin(time * 3) * 2, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(243,243,243,0.55)';
  ctx.font = '9px "IBM Plex Mono"';
  ctx.fillText('1,000 HUMAN-ANNOTATED SENTENCES', pad, h * 0.87);
}

const PYTHON_LABS = {
  fairness: {
    file: 'mammography_fairness.py',
    code: `import torch\n\ndef subgroup_scores(model, loader):\n    model.eval()\n    results = {}\n    with torch.no_grad():\n        for x, y, groups in loader:\n            pred = model(x).sigmoid().cpu()\n            for group in groups.unique():\n                mask = groups == group\n                item = (pred[mask], y[mask])\n                key = str(group)\n                slot = results.get(key, [])\n                slot.append(item)\n                results[key] = slot\n    return results\n\n# Export for MEVAL and MEDFAIR audits`,
  },
  nlp: {
    file: 'vader_validity.py',
    code: `from scipy.stats import pearsonr\nfrom vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer\n\nanalyser = SentimentIntensityAnalyzer()\n\ndef validity(sentences, human_scores):\n    vader_scores = [\n        analyser.polarity_scores(text)["compound"]\n        for text in sentences\n    ]\n    r, p = pearsonr(vader_scores, human_scores)\n    return {"correlation": r, "p_value": p}`,
  },
  cough: {
    file: 'impilo_analysis.py',
    code: `import librosa\nimport numpy as np\n\ndef analyse(path, model):\n    audio, rate = librosa.load(path, sr=16000)\n    mfcc = librosa.feature.mfcc(y=audio, sr=rate)\n    chroma = librosa.feature.chroma_stft(y=audio, sr=rate)\n    mel = librosa.feature.melspectrogram(y=audio, sr=rate)\n    features = np.concatenate([mfcc, chroma, mel])\n    return model.predict(features[None])[0]`,
  },
};

const codePanels = [];
document.querySelectorAll('.project-visual').forEach((visual) => {
  const canvas = visual.querySelector('canvas[data-visual]');
  const lab = PYTHON_LABS[canvas.dataset.visual];
  visual.insertAdjacentHTML('beforeend', `<div class="python-panel" aria-hidden="true"><div class="python-panel-top"><span>${lab.file}</span><span>Python · live output</span></div><pre><code></code></pre><div class="python-panel-status"><span class="python-status-dot"></span><span>Typing Python</span></div></div>`);
  codePanels.push({
    code: lab.code,
    element: visual.querySelector('code'),
    status: visual.querySelector('.python-panel-status span:last-child'),
  });
});

function escapeHtml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function highlightPython(value) {
  return escapeHtml(value).replace(/(#.*$)|\b(import|from|as|class|def|return|for|async|await|with|if|else|elif|in|is|not|and|or|assert|True|False|None)\b|\b(\d+(?:\.\d+)?)\b/gm, (match, comment, keyword, number) => {
    if (comment) return `<span class="python-comment">${comment}</span>`;
    if (keyword) return `<span class="python-keyword">${keyword}</span>`;
    return `<span class="python-number">${number}</span>`;
  });
}

function renderCodePanels(time) {
  codePanels.forEach((panel, index) => {
    const progress = reducedMotion ? panel.code.length : Math.floor((time * 24 + index * 83) % (panel.code.length + 140));
    const count = Math.min(panel.code.length, progress);
    const visibleLines = panel.code.slice(0, count).split('\n').slice(-(window.innerWidth <= 800 ? 5 : 8)).join('\n');
    panel.element.innerHTML = `${highlightPython(visibleLines)}<span class="python-caret"></span>`;
    panel.status.textContent = count < panel.code.length ? 'Typing Python' : 'Live visual output';
  });
}

const drawers = { fairness: drawFairness, nlp: drawNlp, cough: drawCough };
const visibleVisuals = new Set();
let visualTime = 0;
let lastVisualPaint = 0;
let visualsPlaying = false;
let visualFrame = 0;

function drawProjectVisuals(time = visualTime) {
  visualTime = time;
  document.querySelectorAll('canvas[data-visual]').forEach((canvas) => drawers[canvas.dataset.visual](canvas, time));
  renderCodePanels(time);
  window.__PROJECT_STATS__ = {
    pythonPanels: codePanels.length,
    visibleOutputs: visibleVisuals.size,
    animated: !reducedMotion,
    time,
  };
}

function animateProjectVisuals(now) {
  if (!visualsPlaying) return;
  if (now - lastVisualPaint >= 1000 / 30) {
    lastVisualPaint = now;
    drawProjectVisuals(now / 1000);
  }
  visualFrame = requestAnimationFrame(animateProjectVisuals);
}

function updateVisualPlayback() {
  const shouldPlay = !reducedMotion && visibleVisuals.size > 0 && !document.hidden;
  if (shouldPlay && !visualsPlaying) {
    visualsPlaying = true;
    visualFrame = requestAnimationFrame(animateProjectVisuals);
  } else if (!shouldPlay && visualsPlaying) {
    visualsPlaying = false;
    cancelAnimationFrame(visualFrame);
  }
}

drawProjectVisuals(0);
const visualObserver = new ResizeObserver(() => drawProjectVisuals(visualTime));
const visualVisibilityObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) visibleVisuals.add(entry.target);
    else visibleVisuals.delete(entry.target);
  });
  updateVisualPlayback();
}, { rootMargin: '160px 0px' });

document.querySelectorAll('.project-visual').forEach((visual) => {
  visualObserver.observe(visual);
  visualVisibilityObserver.observe(visual);
});
document.addEventListener('visibilitychange', updateVisualPlayback);
