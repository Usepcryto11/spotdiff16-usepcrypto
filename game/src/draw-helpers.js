// Shared canvas painting helpers for "Lampu Kota, Beda Tipis".
// Every scene is painted with these small primitives so the two panels of a
// level come from exactly the same code path; panel B only flips the few
// registered differences. Panel coordinate space is always 600 x 520.

export const PANEL_W = 600;
export const PANEL_H = 520;

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  rr(ctx, x, y, w, h, r);
  ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ring(ctx, x, y, r, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

export function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function text(ctx, str, x, y, size, color, align = 'center', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, "Segoe UI", Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

// Deterministic pseudo-random stream so both panels scatter stars, gravel or
// leaves in identical places (seeded per scene, never Math.random).
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function stars(ctx, seed, count, maxY, color = '#ffffff') {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * PANEL_W;
    const y = rnd() * maxY;
    const r = 0.8 + rnd() * 1.7;
    ctx.globalAlpha = 0.35 + rnd() * 0.6;
    circle(ctx, x, y, r, color);
  }
  ctx.globalAlpha = 1;
}

export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function cloud(ctx, x, y, scale, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 26], [26, 4, 20], [-27, 5, 19], [8, -11, 21], [-12, -8, 17]]) {
    ctx.beginPath();
    ctx.arc(x + dx * scale, y + dy * scale, r * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  rr(ctx, x - 44 * scale, y - 2 * scale, 88 * scale, 18 * scale, 9 * scale);
  ctx.fill();
}

export function tree(ctx, x, y, scale, trunk, leaves, dark) {
  fillRR(ctx, x - 6 * scale, y - 62 * scale, 12 * scale, 64 * scale, 5 * scale, trunk);
  line(ctx, x, y - 48 * scale, x - 26 * scale, y - 78 * scale, trunk, 7 * scale);
  line(ctx, x, y - 54 * scale, x + 28 * scale, y - 86 * scale, trunk, 7 * scale);
  const blobs = [[0, -104, 44], [-36, -82, 32], [37, -84, 33], [-14, -128, 30], [20, -126, 28]];
  for (const [dx, dy, r] of blobs) circle(ctx, x + dx * scale, y + dy * scale, r * scale, leaves);
  for (const [dx, dy, r] of [[-22, -96, 20], [24, -104, 18], [2, -132, 16]]) {
    circle(ctx, x + dx * scale, y + dy * scale, r * scale, dark);
  }
}

// A simple standing person: head, torso, legs, optional hat / bag / skirt.
// `h` is total height in px; feet land on (x, y).
export function person(ctx, x, y, h, opts = {}) {
  const skin = opts.skin || '#c68642';
  const shirt = opts.shirt || '#3a86ff';
  const pants = opts.pants || '#2b2d42';
  const hair = opts.hair || '#241a12';
  const headR = h * 0.11;
  const hipY = y - h * 0.46;
  const shoulderY = y - h * 0.78;
  // legs
  if (opts.skirt) {
    poly(ctx, [[x - h * 0.16, y - 2], [x + h * 0.16, y - 2], [x + h * 0.09, hipY], [x - h * 0.09, hipY]], opts.skirt);
    line(ctx, x - h * 0.07, y - h * 0.16, x - h * 0.08, y, skin, h * 0.055);
    line(ctx, x + h * 0.07, y - h * 0.16, x + h * 0.09, y, skin, h * 0.055);
  } else {
    line(ctx, x - h * 0.05, hipY, x - h * 0.09, y, pants, h * 0.085);
    line(ctx, x + h * 0.05, hipY, x + h * 0.1, y, pants, h * 0.085);
  }
  ellipse(ctx, x - h * 0.1, y + 1, h * 0.075, h * 0.03, '#1c1c22');
  ellipse(ctx, x + h * 0.12, y + 1, h * 0.075, h * 0.03, '#1c1c22');
  // torso
  fillRR(ctx, x - h * 0.14, shoulderY, h * 0.28, hipY - shoulderY + h * 0.05, h * 0.07, shirt);
  // arms (one can be raised, e.g. waving or holding a balloon string)
  const handL = opts.armUp ? [x - h * 0.3, shoulderY - h * 0.24] : [x - h * 0.24, hipY + h * 0.02];
  line(ctx, x - h * 0.12, shoulderY + h * 0.05, handL[0], handL[1], shirt, h * 0.07);
  circle(ctx, handL[0], handL[1], h * 0.045, skin);
  line(ctx, x + h * 0.12, shoulderY + h * 0.05, x + h * 0.25, hipY, shirt, h * 0.07);
  circle(ctx, x + h * 0.25, hipY, h * 0.045, skin);
  if (opts.bag) {
    fillRR(ctx, x + h * 0.2, hipY - h * 0.02, h * 0.2, h * 0.24, h * 0.04, opts.bag);
    line(ctx, x + h * 0.25, hipY, x + h * 0.3, hipY - h * 0.02, '#333', 2);
  }
  // head + hair / hat / hijab
  circle(ctx, x, y - h + headR, headR, skin);
  if (opts.hijab) {
    ctx.fillStyle = opts.hijab;
    ctx.beginPath();
    ctx.arc(x, y - h + headR, headR * 1.28, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    fillRR(ctx, x - headR * 1.25, y - h + headR * 0.7, headR * 2.5, h * 0.2, headR * 0.8, opts.hijab);
    circle(ctx, x, y - h + headR * 1.05, headR * 0.82, skin);
  } else if (opts.hat) {
    ellipse(ctx, x, y - h + headR * 0.75, headR * 1.55, headR * 0.42, opts.hat);
    ctx.fillStyle = opts.hat;
    ctx.beginPath();
    ctx.arc(x, y - h + headR * 0.8, headR * 0.95, Math.PI, 0);
    ctx.fill();
  } else {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(x, y - h + headR * 0.92, headR * 1.02, Math.PI * 1.02, Math.PI * 1.98);
    ctx.fill();
    if (opts.bun) circle(ctx, x + headR * 0.9, y - h + headR * 0.35, headR * 0.5, hair);
  }
  // tiny smile
  ctx.strokeStyle = 'rgba(60,35,20,.75)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y - h + headR * 1.15, headR * 0.42, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  circle(ctx, x - headR * 0.36, y - h + headR * 0.95, 1.7, '#26221f');
  circle(ctx, x + headR * 0.36, y - h + headR * 0.95, 1.7, '#26221f');
}

export function bird(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

// A sagging string of festival bulbs between two points.
export function stringLights(ctx, x1, y1, x2, y2, sag, colors, seed = 7, skipIndex = -1) {
  const rnd = seeded(seed);
  const n = Math.max(6, Math.round(Math.hypot(x2 - x1, y2 - y1) / 34));
  ctx.strokeStyle = 'rgba(20,16,30,.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    if (i === skipIndex) continue;
    const c = colors[i % colors.length];
    line(ctx, x, y, x, y + 7, 'rgba(20,16,30,.8)', 2);
    glow(ctx, x, y + 13, 15, 'rgba(255,220,150,.35)');
    circle(ctx, x, y + 13, 5.2 + rnd() * 0.6, c);
    circle(ctx, x - 1.6, y + 11.4, 1.7, 'rgba(255,255,255,.85)');
  }
}

export function signBoard(ctx, x, y, w, h, bg, border) {
  fillRR(ctx, x + 3, y + 5, w, h, 10, 'rgba(0,0,0,.28)');
  fillRR(ctx, x, y, w, h, 10, bg);
  ctx.strokeStyle = border;
  ctx.lineWidth = 3;
  rr(ctx, x + 2, y + 2, w - 4, h - 4, 8);
  ctx.stroke();
}
