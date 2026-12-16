// "Lampu Kota, Beda Tipis" — game state, input, and the render loop.
// The three scenes (scene-*.js) each paint panel A and panel B from one
// function; this module owns everything around them: timer, score, mistakes,
// hints, markers, overlays, keyboard/mouse, and deterministic ?shot= staging
// used to take the entry screenshots from the game's own renders.

import { PANEL_W, PANEL_H, circle, ring, line } from './draw-helpers.js';
import { stasiunLevel } from './scene-stasiun.js';
import { pasarMalamLevel } from './scene-pasar-malam.js';
import { kebunLevel } from './scene-kebun.js';
import * as sfx from './audio.js';
import {
  bindHud, renderHud, showToast, showOverlay, hideOverlay,
  titleCard, pauseCard, levelClearCard, winCard, starsFor, formatTime,
} from './ui.js';

const LEVELS = [stasiunLevel, pasarMalamLevel, kebunLevel];
const WRONG_PENALTY_SECONDS = 5;
const POINTS_PER_FIND = 100;
const HINTS_PER_LEVEL = 3;

const canvasA = document.getElementById('canvas-a');
const canvasB = document.getElementById('canvas-b');
const ctxA = canvasA.getContext('2d');
const ctxB = canvasB.getContext('2d');
const overlay = document.getElementById('overlay');
bindHud();

const state = {
  levels: LEVELS,
  levelIndex: 0,
  phase: 'title', // title | playing | paused | clear | win
  found: new Set(),
  foundAt: new Map(), // diff index -> performance.now() for the pop animation
  elapsed: 0,
  score: 0,
  scoreAtLevelStart: 0,
  mistakes: 0,
  mistakesAtLevelStart: 0,
  hintsLeft: HINTS_PER_LEVEL,
  hintsUsed: 0,
  hintIndex: -1,
  hintUntil: 0,
  streak: 0,
  muted: false,
  wrongMarks: [], // {x, y, panel, until}
  results: [], // per-level {seconds, mistakes, stars, bonus}
};

function level() {
  return LEVELS[state.levelIndex];
}

function resetLevel(index, keepScore) {
  state.levelIndex = index;
  state.found = new Set();
  state.foundAt = new Map();
  state.elapsed = 0;
  state.mistakes = 0;
  state.hintsLeft = HINTS_PER_LEVEL;
  state.hintsUsed = 0;
  state.hintIndex = -1;
  state.streak = 0;
  state.wrongMarks = [];
  if (!keepScore) {
    state.score = 0;
    state.results = [];
  }
  state.scoreAtLevelStart = state.score;
  state.mistakesAtLevelStart = 0;
  renderHud(state);
}

function startLevel(index, keepScore = true) {
  resetLevel(index, keepScore);
  state.phase = 'playing';
  overlay.classList.remove('low');
  hideOverlay();
  renderHud(state);
}

function showTitle() {
  resetLevel(0, false);
  state.phase = 'title';
  overlay.classList.remove('low');
  showOverlay(titleCard(LEVELS));
  renderHud(state);
}

function pauseGame() {
  if (state.phase !== 'playing') return;
  state.phase = 'paused';
  overlay.classList.remove('low');
  showOverlay(pauseCard());
  renderHud(state);
}

function resumeGame() {
  if (state.phase !== 'paused') return;
  state.phase = 'playing';
  hideOverlay();
  renderHud(state);
}

function levelBonus() {
  return Math.max(0, 600 - Math.floor(state.elapsed) * 2 - state.mistakes * 30 - state.hintsUsed * 50);
}

function completeLevel() {
  const bonus = levelBonus();
  state.score += bonus;
  const stars = starsFor(state.elapsed, state.mistakes, state.hintsUsed);
  state.results[state.levelIndex] = {
    seconds: Math.floor(state.elapsed),
    mistakes: state.mistakes,
    stars,
    bonus,
  };
  state.phase = 'clear';
  sfx.playLevelClear();
  overlay.classList.add('low');
  showOverlay(levelClearCard(level(), {
    seconds: state.elapsed,
    mistakes: state.mistakes,
    stars,
    bonus,
    score: state.score,
  }, state.levelIndex === LEVELS.length - 1));
  renderHud(state);
}

function showWin() {
  state.phase = 'win';
  sfx.playWin();
  const totalSeconds = state.results.reduce((sum, r) => sum + (r ? r.seconds : 0), 0);
  const totalMistakes = state.results.reduce((sum, r) => sum + (r ? r.mistakes : 0), 0);
  const totalStars = state.results.reduce((sum, r) => sum + (r ? r.stars : 0), 0);
  overlay.classList.add('low');
  showOverlay(winCard(state.score, totalSeconds, totalMistakes, totalStars));
  renderHud(state);
}

// --- finding differences ----------------------------------------------------

function markFound(index) {
  state.found.add(index);
  state.foundAt.set(index, performance.now());
  state.streak += 1;
  state.score += POINTS_PER_FIND;
  if (state.hintIndex === index) state.hintIndex = -1;
  sfx.playFound(state.streak);
  const remaining = level().diffs.length - state.found.size;
  if (remaining > 0) {
    showToast(`Ketemu! ${level().diffs[index].label}. Sisa beda: ${remaining}`, 'good');
  }
  renderHud(state);
  if (remaining === 0) {
    // brief beat so the last ring pops before the card slides in
    setTimeout(() => { if (state.phase === 'playing') completeLevel(); }, 650);
  }
}

function markWrong(x, y, panel) {
  state.mistakes += 1;
  state.elapsed += WRONG_PENALTY_SECONDS;
  state.streak = 0;
  state.wrongMarks.push({ x, y, panel, until: performance.now() + 700 });
  sfx.playWrong();
  const fig = document.getElementById(panel === 'a' ? 'panel-a' : 'panel-b');
  fig.classList.remove('shake');
  void fig.offsetWidth; // restart the CSS animation
  fig.classList.add('shake');
  showToast(`Bukan itu… +${WRONG_PENALTY_SECONDS} detik. Sisa beda: ${level().diffs.length - state.found.size}`, 'bad');
  renderHud(state);
}

function handlePanelClick(event, panel) {
  if (state.phase !== 'playing') return;
  const canvas = panel === 'a' ? canvasA : canvasB;
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * PANEL_W;
  const y = ((event.clientY - rect.top) / rect.height) * PANEL_H;
  const diffs = level().diffs;
  // nearest unfound difference within its (generous) radius wins
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  if (best >= 0) {
    markFound(best);
    return;
  }
  // clicking an already-found ring is not a mistake
  const already = diffs.some((d, i) => state.found.has(i) && Math.hypot(x - d.x, y - d.y) <= d.r);
  if (!already) markWrong(x, y, panel);
}

function useHint() {
  if (state.phase !== 'playing' || state.hintsLeft <= 0) return;
  const unfound = level().diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  if (unfound.length === 0) return;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.hintIndex = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = performance.now() + 3200;
  sfx.playHint();
  showToast('Petunjuk: lingkaran kuning berkedip di dekat satu beda…');
  renderHud(state);
}

// --- painting ---------------------------------------------------------------

function drawFoundMarkers(ctx, now) {
  for (const i of state.found) {
    const d = level().diffs[i];
    const age = Math.min(1, (now - (state.foundAt.get(i) || 0)) / 260);
    const pop = 1 + Math.sin(age * Math.PI) * 0.22;
    const r = Math.max(26, d.r - 6) * pop;
    ring(ctx, d.x, d.y, r, 'rgba(10,40,20,.55)', 10);
    ring(ctx, d.x, d.y, r, '#2ed573', 6);
    ring(ctx, d.x, d.y, r, 'rgba(255,255,255,.9)', 2);
    // check badge at the ring's top-right
    const bx = d.x + r * 0.72;
    const by = d.y - r * 0.72;
    circle(ctx, bx, by, 13, '#2ed573');
    ring(ctx, bx, by, 13, '#ffffff', 2.5);
    line(ctx, bx - 6, by, bx - 1.5, by + 5, '#ffffff', 3.5);
    line(ctx, bx - 1.5, by + 5, bx + 6.5, by - 5.5, '#ffffff', 3.5);
  }
}

function drawHintRing(ctx, now) {
  if (state.hintIndex < 0 || now > state.hintUntil) return;
  const d = level().diffs[state.hintIndex];
  const pulse = 0.5 + 0.5 * Math.sin(now / 160);
  const r = Math.max(30, d.r) + pulse * 10;
  ring(ctx, d.x, d.y, r, 'rgba(60,40,0,.45)', 10);
  ctx.save();
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -now / 40;
  ring(ctx, d.x, d.y, r, `rgba(255,209,102,${0.65 + pulse * 0.35})`, 6);
  ctx.restore();
  ring(ctx, d.x, d.y, r + 7, 'rgba(255,209,102,.35)', 3);
}

function drawWrongMarks(ctx, panel, now) {
  for (const mark of state.wrongMarks) {
    if (mark.panel !== panel || now > mark.until) continue;
    const fade = Math.min(1, (mark.until - now) / 300);
    ctx.save();
    ctx.globalAlpha = fade;
    circle(ctx, mark.x, mark.y, 17, 'rgba(255,71,87,.28)');
    line(ctx, mark.x - 10, mark.y - 10, mark.x + 10, mark.y + 10, '#ff4757', 6);
    line(ctx, mark.x + 10, mark.y - 10, mark.x - 10, mark.y + 10, '#ff4757', 6);
    ctx.restore();
  }
}

function paintPanel(ctx, alt, panel, now) {
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  level().draw(ctx, alt);
  drawHintRing(ctx, now);
  drawFoundMarkers(ctx, now);
  drawWrongMarks(ctx, panel, now);
  if (state.phase === 'paused') {
    ctx.fillStyle = 'rgba(18,14,46,.45)';
    ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  }
}

let lastFrame = performance.now();
let lastHudSecond = -1;
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.phase === 'playing') {
    state.elapsed += dt;
    const second = Math.floor(state.elapsed);
    if (second !== lastHudSecond) {
      lastHudSecond = second;
      renderHud(state);
    }
  }
  state.wrongMarks = state.wrongMarks.filter((m) => now <= m.until);
  paintPanel(ctxA, false, 'a', now);
  paintPanel(ctxB, true, 'b', now);
  requestAnimationFrame(frame);
}

// --- input wiring -----------------------------------------------------------

canvasA.addEventListener('click', (e) => handlePanelClick(e, 'a'));
canvasB.addEventListener('click', (e) => handlePanelClick(e, 'b'));
document.getElementById('btn-hint').addEventListener('click', useHint);
document.getElementById('btn-pause').addEventListener('click', () => {
  sfx.playClick();
  if (state.phase === 'playing') pauseGame();
  else if (state.phase === 'paused') resumeGame();
});
document.getElementById('btn-restart').addEventListener('click', () => {
  sfx.playClick();
  state.score = state.scoreAtLevelStart;
  startLevel(state.levelIndex, true);
});
document.getElementById('btn-sound').addEventListener('click', () => {
  state.muted = sfx.setMuted(!state.muted);
  if (!state.muted) sfx.playClick();
  renderHud(state);
});
document.querySelectorAll('.level-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    sfx.playClick();
    startLevel(Number(btn.dataset.level), false);
  });
});

overlay.addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  sfx.playClick();
  if (action === 'start') startLevel(0, false);
  else if (action === 'resume') resumeGame();
  else if (action === 'restart') {
    state.score = state.scoreAtLevelStart;
    startLevel(state.levelIndex, true);
  } else if (action === 'next') startLevel(state.levelIndex + 1, true);
  else if (action === 'finish') showWin();
  else if (action === 'again') showTitle();
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'enter' || key === ' ') {
    if (state.phase === 'title') { event.preventDefault(); startLevel(0, false); }
    else if (state.phase === 'clear') {
      event.preventDefault();
      if (state.levelIndex === LEVELS.length - 1) showWin();
      else startLevel(state.levelIndex + 1, true);
    } else if (state.phase === 'win') { event.preventDefault(); showTitle(); }
    else if (state.phase === 'paused') { event.preventDefault(); resumeGame(); }
  } else if (key === 'p' || key === 'escape') {
    if (state.phase === 'playing') pauseGame();
    else if (state.phase === 'paused') resumeGame();
  } else if (key === 'h') useHint();
  else if (key === 'r' && state.phase !== 'title') {
    state.score = state.scoreAtLevelStart;
    startLevel(state.levelIndex, true);
  } else if (key === 'm') {
    state.muted = sfx.setMuted(!state.muted);
    renderHud(state);
  } else if (['1', '2', '3'].includes(key)) {
    startLevel(Number(key) - 1, false);
  }
});

// --- deterministic staging for screenshots (?shot=…) ------------------------
// Real game states, set up exactly: some differences pre-found (markers on
// both pictures), several still unfound, the remaining counter showing.

function stageShot(name) {
  const preFind = (indexes) => {
    for (const i of indexes) {
      state.found.add(i);
      state.foundAt.set(i, performance.now() - 1000);
    }
    state.score += indexes.length * POINTS_PER_FIND;
  };
  if (name === 'cover') {
    startLevel(0, false);
    preFind([0, 2, 5]);
    state.elapsed = 47;
    state.mistakes = 1;
  } else if (name === 'level2') {
    startLevel(1, false);
    state.score = 1240;
    preFind([0, 3, 4]);
    state.elapsed = 63;
    state.mistakes = 2;
  } else if (name === 'hint') {
    startLevel(2, false);
    state.score = 2380;
    preFind([1, 4]);
    state.elapsed = 88;
    state.mistakes = 1;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.hintIndex = 0; // giraffe neck spot
    state.hintUntil = performance.now() + 60000;
  } else if (name === 'win') {
    startLevel(2, false);
    state.results = [
      { seconds: 96, mistakes: 1, stars: 3, bonus: 378 },
      { seconds: 141, mistakes: 2, stars: 2, bonus: 258 },
      { seconds: 173, mistakes: 2, stars: 2, bonus: 144 },
    ];
    preFind([0, 1, 2, 3, 4, 5, 6, 7]);
    state.elapsed = 173;
    state.mistakes = 2;
    state.score = 3120;
    state.phase = 'win';
    overlay.classList.add('low');
    showOverlay(winCard(3120, 96 + 141 + 173, 5, 7));
  } else if (name === 'title') {
    showTitle();
    return;
  } else {
    showTitle();
    return;
  }
  renderHud(state);
}

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) stageShot(shot);
else showTitle();
renderHud(state);
requestAnimationFrame(frame);

// Exposed for local play-testing in devtools; not used by the game itself.
window.__bedaTipis = { state, startLevel, formatTime };
