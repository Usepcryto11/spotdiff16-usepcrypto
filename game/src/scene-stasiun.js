// Level 1 — "Stasiun Senja": an Indonesian commuter station at dusk.
// Painted twice from this one function; `alt` (panel B) flips exactly the
// seven registered differences listed at the bottom, nothing else moves.

import {
  PANEL_W, PANEL_H, rr, fillRR, circle, ring, ellipse, line, poly, text,
  skyGradient, stars, glow, person, bird, signBoard, seeded,
} from './draw-helpers.js';

function hangingLamp(ctx, x, lit) {
  line(ctx, x, 0, x, 34, '#2a2438', 4);
  poly(ctx, [[x - 24, 58], [x + 24, 58], [x + 11, 34], [x - 11, 34]], '#173f5f');
  fillRR(ctx, x - 26, 56, 52, 6, 3, '#0f2c44');
  if (lit) {
    glow(ctx, x, 72, 58, 'rgba(255,205,110,.55)');
    circle(ctx, x, 70, 11, '#ffd98a');
    circle(ctx, x - 3, 66, 4, '#fff6dd');
  } else {
    circle(ctx, x, 70, 11, '#5b6472');
    circle(ctx, x - 3, 66, 4, '#7d8794');
  }
}

function clockFace(ctx, x, y, r, hourAngle, minuteAngle) {
  circle(ctx, x, y + 4, r + 5, 'rgba(0,0,0,.3)');
  circle(ctx, x, y, r + 5, '#173f5f');
  circle(ctx, x, y, r, '#fdf6e3');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    line(ctx,
      x + Math.sin(a) * (r - (big ? 11 : 7)), y - Math.cos(a) * (r - (big ? 11 : 7)),
      x + Math.sin(a) * (r - 3), y - Math.cos(a) * (r - 3),
      '#173f5f', big ? 4 : 2);
  }
  line(ctx, x, y, x + Math.sin(hourAngle) * r * 0.52, y - Math.cos(hourAngle) * r * 0.52, '#173f5f', 6);
  line(ctx, x, y, x + Math.sin(minuteAngle) * r * 0.78, y - Math.cos(minuteAngle) * r * 0.78, '#e4572e', 4);
  circle(ctx, x, y, 5, '#173f5f');
}

function departureBoard(ctx, alt) {
  // Difference #2 lives here: the highlighted row / destination changes.
  signBoard(ctx, 34, 64, 196, 128, '#12283d', '#f4b942');
  text(ctx, 'JADWAL KERETA', 132, 84, 17, '#ffd166');
  line(ctx, 48, 98, 216, 98, 'rgba(255,209,102,.5)', 2);
  const rows = [
    ['17.10', 'BOGOR', '#e8f1f8'],
    ['17.25', alt ? 'DEPOK' : 'BEKASI', alt ? '#7bf1a8' : '#ffd166'],
    ['17.40', 'TANGERANG', '#e8f1f8'],
    ['18.05', 'CIKARANG', '#e8f1f8'],
  ];
  rows.forEach(([time, dest, color], i) => {
    const y = 116 + i * 19;
    if (i === 1) fillRR(ctx, 44, y - 9, 176, 18, 5, 'rgba(244,185,66,.18)');
    text(ctx, time, 52, y, 14, '#9fd8ef', 'left', 600);
    text(ctx, dest, 104, y, 14, color, 'left', 700);
    circle(ctx, 212, y, 4, i === 1 ? '#7bf1a8' : '#546e7a');
  });
}

function trainWindow(ctx, x, y, lit, passenger) {
  fillRR(ctx, x, y, 54, 46, 8, lit ? '#ffe3a3' : '#22384f');
  ctx.strokeStyle = '#0f2c44';
  ctx.lineWidth = 3;
  rr(ctx, x, y, 54, 46, 8);
  ctx.stroke();
  if (lit) {
    // curtain swag + a seated silhouette
    poly(ctx, [[x + 3, y + 3], [x + 51, y + 3], [x + 51, y + 14], [x + 27, y + 8], [x + 3, y + 14]], '#e4572e');
    if (passenger) {
      circle(ctx, x + 27, y + 29, 9, '#7a4a2b');
      fillRR(ctx, x + 15, y + 36, 24, 10, 5, passenger);
    }
  } else {
    line(ctx, x + 8, y + 38, x + 30, y + 10, 'rgba(160,200,230,.35)', 5);
  }
}

function suitcase(ctx, x, y, color, strap) {
  fillRR(ctx, x, y, 52, 40, 8, color);
  ctx.strokeStyle = 'rgba(0,0,0,.35)';
  ctx.lineWidth = 2.5;
  rr(ctx, x, y, 52, 40, 8);
  ctx.stroke();
  line(ctx, x + 15, y + 2, x + 15, y + 38, strap, 6);
  line(ctx, x + 37, y + 2, x + 37, y + 38, strap, 6);
  ctx.strokeStyle = '#33302e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + 26, y - 2, 11, Math.PI, 0);
  ctx.stroke();
  circle(ctx, x + 9, y + 43, 4.5, '#26221f');
  circle(ctx, x + 43, y + 43, 4.5, '#26221f');
  fillRR(ctx, x + 20, y + 14, 13, 9, 2, '#fdf6e3');
}

function pigeon(ctx, x, y, flip) {
  const f = flip ? -1 : 1;
  ellipse(ctx, x, y, 17, 11, '#8d99ae');
  ellipse(ctx, x - 3 * f, y - 2, 11, 7, '#6c7a90');
  poly(ctx, [[x - 15 * f, y - 3], [x - 30 * f, y - 9], [x - 27 * f, y + 3]], '#5b6b82');
  circle(ctx, x + 15 * f, y - 9, 7.5, '#4a6fa5');
  poly(ctx, [[x + 21 * f, y - 10], [x + 29 * f, y - 7], [x + 21 * f, y - 5]], '#f4b942');
  circle(ctx, x + 17 * f, y - 11, 1.8, '#14181f');
  line(ctx, x - 3, y + 10, x - 3, y + 16, '#e4572e', 2.5);
  line(ctx, x + 5, y + 10, x + 5, y + 16, '#e4572e', 2.5);
}

export function drawStasiun(ctx, alt) {
  // --- dusk sky, station roof silhouette, distant skyline ---
  skyGradient(ctx, [[0, '#2b2a5e'], [0.42, '#7b4b8f'], [0.68, '#e2703a'], [0.8, '#f4a259']]);
  stars(ctx, 41, 46, 150);
  circle(ctx, 548, 58, 24, '#f7ede2'); // early moon
  circle(ctx, 538, 52, 20, '#3a3570');
  bird(ctx, 300, 66, 0.9, 'rgba(30,24,52,.85)');
  bird(ctx, 338, 84, 0.7, 'rgba(30,24,52,.8)');
  bird(ctx, 268, 92, 0.6, 'rgba(30,24,52,.75)');
  // skyline behind the train
  const rnd = seeded(99);
  ctx.fillStyle = '#3d2c56';
  let bx = -6;
  while (bx < PANEL_W) {
    const bw = 34 + rnd() * 44;
    const bh = 52 + rnd() * 78;
    ctx.fillRect(bx, 252 - bh, bw, bh);
    ctx.fillStyle = 'rgba(255,209,102,.85)';
    for (let wy = 252 - bh + 10; wy < 240; wy += 15) {
      for (let wx = bx + 6; wx < bx + bw - 6; wx += 13) {
        if (rnd() > 0.45) ctx.fillRect(wx, wy, 5, 7);
      }
    }
    ctx.fillStyle = '#3d2c56';
    bx += bw + 5;
  }
  // roof beams
  poly(ctx, [[0, 0], [PANEL_W, 0], [PANEL_W, 26], [0, 44]], '#1d1836');
  for (let x = 24; x < PANEL_W; x += 72) line(ctx, x, 40, x + 34, 8, 'rgba(120,105,170,.5)', 5);

  // hanging lamps — difference #4: the middle-left lamp is dark in panel B
  hangingLamp(ctx, 92, true);
  hangingLamp(ctx, 252, !alt);
  hangingLamp(ctx, 412, true);
  hangingLamp(ctx, 552, true);

  departureBoard(ctx, alt);

  // big clock — difference #1: 17.05 in A, 18.20 in B
  line(ctx, 478, 26, 478, 52, '#2a2438', 5);
  if (alt) clockFace(ctx, 478, 96, 40, ((6 + 20 / 60) / 12) * Math.PI * 2, (20 / 60) * Math.PI * 2);
  else clockFace(ctx, 478, 96, 40, ((5 + 5 / 60) / 12) * Math.PI * 2, (5 / 60) * Math.PI * 2);

  // platform sign
  signBoard(ctx, 268, 150, 150, 40, '#f4b942', '#173f5f');
  text(ctx, 'PERON 2  →', 343, 171, 21, '#173f5f');

  // signal gantry — difference #7: green in A, red in B
  fillRR(ctx, 552, 196, 9, 96, 4, '#2a2438');
  fillRR(ctx, 538, 164, 38, 62, 9, '#1c1c26');
  circle(ctx, 557, 181, 10, alt ? '#ff4757' : '#3a3f4a');
  if (alt) glow(ctx, 557, 181, 26, 'rgba(255,71,87,.5)');
  circle(ctx, 557, 207, 10, alt ? '#3a3f4a' : '#2ed573');
  if (!alt) glow(ctx, 557, 207, 26, 'rgba(46,213,115,.5)');

  // --- the train ---
  fillRR(ctx, -14, 238, 520, 16, 7, '#0f2c44'); // roof
  fillRR(ctx, -14, 252, 520, 104, 12, '#1b6ca8');
  fillRR(ctx, -14, 330, 520, 26, 8, '#e4572e');
  fillRR(ctx, -14, 320, 520, 10, 4, '#f4b942');
  text(ctx, 'KRL  SENJA  EXPRESS', 150, 342, 15, '#ffffff', 'center', 800);
  // windows — difference #3: window 4 is lit with a passenger in A, dark in B
  const passengers = ['#6a4c93', null, '#1982c4', '#8ac926', null, '#ff595e'];
  for (let i = 0; i < 6; i++) {
    const x = 22 + i * 72;
    if (i === 3) trainWindow(ctx, x, 268, !alt, alt ? null : '#8ac926');
    else trainWindow(ctx, x, 268, true, passengers[i]);
  }
  // doors
  for (const dx of [452]) {
    fillRR(ctx, dx, 262, 44, 94, 7, '#155a8a');
    line(ctx, dx + 22, 264, dx + 22, 354, '#0f2c44', 3);
    fillRR(ctx, dx + 6, 272, 12, 34, 4, '#ffe3a3');
    fillRR(ctx, dx + 27, 272, 12, 34, 4, '#ffe3a3');
  }
  // bogies / wheels
  for (const wx of [52, 118, 300, 366, 462]) {
    circle(ctx, wx, 366, 15, '#1c1c26');
    circle(ctx, wx, 366, 6, '#57606f');
  }
  fillRR(ctx, 30, 352, 110, 12, 5, '#2a2438');
  fillRR(ctx, 278, 352, 110, 12, 5, '#2a2438');

  // --- platform floor ---
  ctx.fillStyle = '#4a3f55';
  ctx.fillRect(0, 378, PANEL_W, PANEL_H - 378);
  ctx.fillStyle = '#5d4f6b';
  ctx.fillRect(0, 378, PANEL_W, 14);
  // yellow safety line + tactile paving dots
  ctx.fillStyle = '#f4b942';
  ctx.fillRect(0, 402, PANEL_W, 7);
  for (let x = 14; x < PANEL_W; x += 26) circle(ctx, x, 424, 4, '#6e5d80');
  const rnd2 = seeded(7);
  for (let i = 0; i < 90; i++) {
    ctx.globalAlpha = 0.16;
    circle(ctx, rnd2() * PANEL_W, 436 + rnd2() * 78, 2.2, '#2e2638');
  }
  ctx.globalAlpha = 1;
  // bench
  fillRR(ctx, 300, 446, 150, 12, 5, '#8a5a33');
  fillRR(ctx, 300, 424, 150, 10, 5, '#a06a3b');
  for (const lx of [312, 428]) fillRR(ctx, lx, 458, 10, 26, 3, '#3a2c20');
  for (let x = 308; x < 446; x += 22) line(ctx, x, 434, x, 446, '#6e4525', 4);

  // --- people waiting ---
  person(ctx, 78, 496, 104, { shirt: '#ff595e', pants: '#22304a', hat: '#f4b942', bag: '#173f5f' });
  person(ctx, 168, 500, 98, { shirt: '#1982c4', skirt: '#6a4c93', hijab: '#ffd166', skin: '#8d5524' });
  person(ctx, 222, 498, 62, { shirt: '#8ac926', pants: '#e4572e', skin: '#a0662c', armUp: true }); // kid waving
  person(ctx, 356, 486, 92, { shirt: '#f4f1de', pants: '#3d405b', skin: '#c68642' }); // seated-ish by bench
  person(ctx, 486, 498, 102, { shirt: '#2a9d8f', pants: '#264653', bun: true, bag: '#e76f51' });
  // phone glow in the commuter's hand
  glow(ctx, 512, 452, 20, 'rgba(160,220,255,.5)');
  fillRR(ctx, 506, 442, 11, 19, 3, '#dff3ff');

  // suitcases — difference #6: red in A, teal in B
  suitcase(ctx, 108, 452, alt ? '#2a9d8f' : '#d90429', '#fdf6e3');
  suitcase(ctx, 516, 460, '#6a4c93', '#ffd166');
  fillRR(ctx, 236, 470, 40, 30, 7, '#f4b942'); // kid's backpack
  fillRR(ctx, 246, 462, 20, 12, 6, '#e4572e');

  // pigeons — difference #5: the right-hand pigeon is gone in panel B
  pigeon(ctx, 268, 492, false);
  pigeon(ctx, 300, 504, true);
  if (!alt) pigeon(ctx, 438, 498, false);
  // scattered crumbs
  for (const [cx, cy] of [[282, 510], [292, 506], [452, 512], [258, 506]]) circle(ctx, cx, cy, 2.4, '#e8c07d');
}

export const stasiunLevel = {
  id: 'stasiun',
  name: 'Stasiun Senja',
  subtitle: 'Kereta terakhir sebelum magrib',
  draw: drawStasiun,
  diffs: [
    { x: 478, y: 96, r: 46, label: 'Jam stasiun berubah jamnya' },
    { x: 150, y: 135, r: 44, label: 'Tujuan kereta di papan jadwal berubah' },
    { x: 265, y: 291, r: 42, label: 'Jendela kereta jadi gelap' },
    { x: 252, y: 62, r: 40, label: 'Lampu gantung mati' },
    { x: 438, y: 496, r: 40, label: 'Seekor merpati hilang' },
    { x: 134, y: 472, r: 42, label: 'Koper berubah warna' },
    { x: 557, y: 194, r: 40, label: 'Lampu sinyal berubah warna' },
  ],
};
