const PYTHON_PROGRAMS = [
  [
    'import numpy as np',
    'import pandas as pd',
    'from scipy import stats',
    '',
    'class SurveyModel:',
    '    def __init__(self):',
    '        self.models = []',
    '        self.scores = {}',
    '',
    '    def fit(self, X, y):',
    '        for model in self.models:',
    '            model.fit(X, y)',
    '        return self',
  ],
  [
    'def validate(y_true, y_pred):',
    '    accuracy = np.mean(',
    '        np.array(y_true) == y_pred',
    '    )',
    '    return round(accuracy, 3)',
    '',
    'score = validate(y_test, pred)',
    'assert 0.0 <= score <= 1.0',
  ],
  [
    'from dataclasses import dataclass',
    '',
    '@dataclass',
    'class Researcher:',
    '    name: str = "Kagontle"',
    '    focus: str = "AI + society"',
    '',
    '    def build(self, idea: str):',
    '        solution = idea.strip()',
    '        return solution',
  ],
  [
    'async def analyse(pairs):',
    '    results = []',
    '    async for pair in pairs:',
    '        score = await model(pair)',
    '        results.append(score)',
    '    return results',
  ],
  [
    'with open("survey.csv") as file:',
    '    data = pd.read_csv(file)',
    '',
    'clean = data.dropna()',
    'features = clean[["x", "y"]]',
    'target = clean["label"]',
    'model.fit(features, target)',
  ],
  [
    'def mtmm(matrix):',
    '    matrix = np.asarray(matrix)',
    '    assert matrix.ndim == 2',
    '    return stats.spearmanr(matrix)',
    '',
    '# Compare human and AI ratings',
    'rho = mtmm(correlations)',
  ],
];

function seededRandom(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function positiveModulo(value, divisor) {
  return ((value % divisor) + divisor) % divisor;
}

function tokenColor(line) {
  const code = line.trim();
  if (!code) return '#52616b';
  if (code.startsWith('#')) return '#64748b';
  if (/^(import|from|class|def|return|for|async|await|with|as|assert|in|if|else|elif|while|try|except|lambda|yield)\b/.test(code)) return '#d946ef';
  if (/["']/.test(code)) return '#8fffe1';
  if (/\b(np|pd|stats|model|validate|analyse|mtmm|fit|build)\b/.test(code)) return '#4dd7ff';
  return '#b5c5d1';
}

export function createPythonRain(canvas, reducedMotion) {
  const context = canvas.getContext('2d');
  const rand = seededRandom(730241);
  const state = { time: 0, pointerX: 0, scroll: 0 };
  let width = 0;
  let height = 0;
  let ratio = 1;
  let lineHeight = 22;
  let columns = [];
  let linesDrawn = 0;

  function makeColumns() {
    const compact = width <= 800;
    const count = Math.max(2, Math.floor(width / (compact ? 170 : 175)));
    const spacing = width / count;
    lineHeight = compact ? 19 : 22;
    columns = Array.from({ length: count }, (_, index) => {
      const program = PYTHON_PROGRAMS[index % PYTHON_PROGRAMS.length];
      return {
        x: spacing * (index + 0.18 + rand() * 0.25),
        speed: 20 + rand() * 22,
        offset: rand() * (height + 500),
        lineOffset: Math.floor(rand() * program.length),
        lines: program,
        trail: compact ? 20 : 25,
        alpha: 0.78 + rand() * 0.18,
        depth: 0.35 + rand() * 0.65,
      };
    });
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    makeColumns();
    draw();
  }

  function sample(time, pointerX = 0, scroll = 0) {
    state.time = reducedMotion ? 0 : time;
    state.pointerX = reducedMotion ? 0 : pointerX;
    state.scroll = scroll;
  }

  function draw() {
    if (!width || !height) return;
    context.clearRect(0, 0, width, height);
    context.textBaseline = 'middle';
    context.textAlign = 'left';
    context.font = `${width <= 800 ? 10.5 : 11.5}px "IBM Plex Mono", monospace`;
    linesDrawn = 0;

    columns.forEach((column) => {
      const lineCount = column.lines.length;
      const travel = state.time * column.speed + column.offset + state.scroll * 110;
      const range = height + column.trail * lineHeight;
      const headY = positiveModulo(travel, range) - lineHeight * 2;
      const cycle = Math.floor(travel / range);
      const x = column.x + state.pointerX * column.depth * 13;

      for (let step = 0; step < column.trail; step += 1) {
        const y = headY - step * lineHeight;
        if (y < -lineHeight || y > height + lineHeight) continue;
        const lineIndex = positiveModulo(column.lineOffset + cycle - step, lineCount);
        const line = column.lines[lineIndex];
        if (!line) continue;
        const fade = 0.18 + 0.82 * Math.pow(1 - step / column.trail, 0.8);
        const edgeFade = Math.min(1, Math.max(0, y / 90), Math.max(0, (height - y) / 100));
        const alpha = column.alpha * fade * edgeFade;
        if (alpha < 0.012) continue;

        context.globalAlpha = alpha;
        context.fillStyle = tokenColor(line);
        context.shadowColor = step < 8 ? '#2cc9ff' : 'transparent';
        context.shadowBlur = step < 8 ? 14 : 0;
        context.fillText(line, x, y);
        linesDrawn += 1;
      }
    });

    context.shadowBlur = 0;
    context.globalAlpha = 1;
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    sample,
    draw,
    resize,
    get stats() {
      return { streams: columns.length, linesDrawn, language: 'Python' };
    },
  };
}
