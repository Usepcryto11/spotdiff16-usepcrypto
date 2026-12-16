// DOM-side UI helpers: formatting, the header HUD, and the overlay cards
// (title / pause / level-clear / win). Game state lives in main.js; this
// module only renders what it is handed.

export function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return `${m}:${String(rest).padStart(2, '0')}`;
}

export function starsFor(seconds, mistakes, hintsUsed) {
  if (mistakes <= 1 && hintsUsed === 0 && seconds <= 150) return 3;
  if (mistakes <= 4 && seconds <= 300) return 2;
  return 1;
}

export function starRow(n) {
  return '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n);
}

const els = {};
export function bindHud() {
  for (const id of ['hud-level', 'hud-timer', 'hud-score', 'hud-mistakes', 'hud-remaining',
    'hud-found', 'btn-hint', 'btn-pause', 'btn-restart', 'btn-sound', 'toast']) {
    els[id] = document.getElementById(id);
  }
  return els;
}

export function renderHud(state) {
  const level = state.levels[state.levelIndex];
  els['hud-level'].textContent = `Level ${state.levelIndex + 1} · ${level.name}`;
  els['hud-timer'].textContent = formatTime(state.elapsed);
  els['hud-score'].textContent = String(state.score);
  els['hud-mistakes'].textContent = String(state.mistakes);
  const remaining = level.diffs.length - state.found.size;
  els['hud-remaining'].textContent = `Sisa beda: ${remaining}`;
  els['hud-found'].textContent = `${state.found.size}/${level.diffs.length} ketemu`;
  els['btn-hint'].textContent = `💡 Petunjuk (${state.hintsLeft})`;
  els['btn-hint'].disabled = state.hintsLeft <= 0 || state.phase !== 'playing';
  els['btn-pause'].textContent = state.phase === 'paused' ? '▶ Lanjut' : '⏸ Jeda';
  els['btn-sound'].textContent = state.muted ? '🔇 Suara mati' : '🔊 Suara';
  document.querySelectorAll('.level-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i === state.levelIndex);
  });
}

let toastTimer = null;
export function showToast(message, kind = 'info') {
  const toast = els.toast;
  toast.textContent = message;
  toast.className = `show ${kind}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.className = ''; }, 2600);
}

// --- overlay cards ---------------------------------------------------------
// One overlay element, re-filled per phase. Buttons carry data-action values
// that main.js handles in a single delegated listener.

export function showOverlay(html) {
  const overlay = document.getElementById('overlay');
  overlay.innerHTML = html;
  overlay.classList.add('visible');
}

export function hideOverlay() {
  const overlay = document.getElementById('overlay');
  overlay.classList.remove('visible');
  overlay.innerHTML = '';
}

export function titleCard(levels) {
  const rows = levels.map((lv, i) =>
    `<li><b>${i + 1}. ${lv.name}</b> — ${lv.subtitle} · ${lv.diffs.length} beda</li>`).join('');
  return `<div class="card title-card">
    <div class="card-kicker">GAME CARI PERBEDAAN</div>
    <h1>Lampu Kota,<br>Beda Tipis</h1>
    <p class="lede">Dua gambar yang kelihatannya sama persis, padahal beda tipis.
    Klik bedanya di gambar kiri <i>atau</i> kanan sebelum mata kamu menyerah.</p>
    <ul class="level-list">${rows}</ul>
    <p class="howto">Klik yang salah: <b>+5 detik</b> dan satu kesalahan.
    Petunjuk ada <b>3 per level</b>. Makin cepat dan bersih, makin besar skornya.</p>
    <button class="big-btn" data-action="start">▶ &nbsp;Mulai main</button>
    <p class="keys">Enter mulai · H petunjuk · P jeda · R ulang · M suara · 1/2/3 pilih level</p>
  </div>`;
}

export function pauseCard() {
  return `<div class="card">
    <h2>⏸ Jeda dulu</h2>
    <p class="lede">Timer berhenti. Tarik napas, kedip-kedip dulu biar mata segar lagi.</p>
    <button class="big-btn" data-action="resume">▶ &nbsp;Lanjut main</button>
    <button class="ghost-btn" data-action="restart">↻ Ulang level ini</button>
  </div>`;
}

export function levelClearCard(level, stats, isLast) {
  return `<div class="card clear-card">
    <div class="card-kicker">LEVEL SELESAI</div>
    <h2>${level.name} beres! 🎉</h2>
    <div class="stars">${starRow(stats.stars)}</div>
    <div class="stat-grid">
      <div><span>${formatTime(stats.seconds)}</span><label>waktu</label></div>
      <div><span>${stats.mistakes}</span><label>salah klik</label></div>
      <div><span>+${stats.bonus}</span><label>bonus</label></div>
      <div><span>${stats.score}</span><label>skor total</label></div>
    </div>
    ${isLast
      ? '<button class="big-btn" data-action="finish">🏆 &nbsp;Lihat hasil akhir</button>'
      : '<button class="big-btn" data-action="next">Level berikutnya →</button>'}
    <button class="ghost-btn" data-action="restart">↻ Mainkan lagi level ini</button>
  </div>`;
}

export function winCard(totalScore, totalSeconds, totalMistakes, totalStars) {
  return `<div class="card win-card">
    <div class="card-kicker">SEMUA LEVEL BERES</div>
    <h2>🏆 Mata Elang Kota!</h2>
    <div class="stars">${starRow(Math.min(3, Math.round(totalStars / 3)))}</div>
    <p class="lede">Stasiun, pasar malam, kebun binatang — semua beda tipis ketemu!</p>
    <div class="stat-grid">
      <div><span>${totalScore}</span><label>skor akhir</label></div>
      <div><span>${formatTime(totalSeconds)}</span><label>total waktu</label></div>
      <div><span>${totalMistakes}</span><label>salah klik</label></div>
      <div><span>${totalStars}/9</span><label>bintang</label></div>
    </div>
    <button class="big-btn" data-action="again">↻ &nbsp;Main lagi dari awal</button>
  </div>`;
}
