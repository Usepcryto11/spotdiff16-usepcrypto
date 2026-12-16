// Level 3 — "Kebun Binatang Pagi": a bright morning at the zoo. The eight
// differences are the smallest of the game (a missing spot, stripe, fruit…)
// but every one is a real painted change, registered at the bottom.

import {
  PANEL_W, PANEL_H, rr, fillRR, circle, ring, ellipse, line, poly, text,
  skyGradient, glow, cloud, tree, person, bird, signBoard, seeded,
} from './draw-helpers.js';

function giraffe(ctx, alt) {
  const x = 128, ground = 430;
  // legs
  for (const lx of [x - 34, x - 14, x + 26, x + 44]) {
    fillRR(ctx, lx, ground - 96, 13, 96, 6, '#e8a94c');
    fillRR(ctx, lx - 1, ground - 12, 15, 12, 4, '#8a5a33');
  }
  // body
  ellipse(ctx, x + 4, ground - 122, 62, 36, '#f2b95c');
  // long neck up to the top-left
  poly(ctx, [[x - 42, ground - 140], [x - 78, 150], [x - 48, 138], [x - 6, ground - 152]], '#f2b95c');
  // mane
  poly(ctx, [[x - 48, 140], [x - 34, 150], [x - 2, ground - 156], [x - 16, ground - 148]], '#b5651d');
  // head
  ellipse(ctx, x - 66, 138, 30, 19, '#f2b95c', -0.25);
  ellipse(ctx, x - 88, 148, 15, 11, '#f7cf8f', -0.25);
  circle(ctx, x - 94, 146, 2.6, '#8a5a33');
  circle(ctx, x - 62, 130, 3.6, '#26221f');
  // ossicones + ear
  line(ctx, x - 52, 122, x - 48, 104, '#b5651d', 6);
  circle(ctx, x - 48, 102, 6, '#8a5a33');
  line(ctx, x - 68, 120, x - 70, 102, '#b5651d', 6);
  circle(ctx, x - 70, 100, 6, '#8a5a33');
  ellipse(ctx, x - 38, 132, 11, 6, '#e8a94c', 0.5);
  // tail
  line(ctx, x + 62, ground - 138, x + 76, ground - 78, '#e8a94c', 6);
  ellipse(ctx, x + 77, ground - 70, 7, 13, '#8a5a33');
  // spots — difference #1: the big spot on the neck is missing in panel B
  const spots = [
    [x - 24, ground - 128, 13], [x + 16, ground - 140, 11], [x + 38, ground - 116, 12],
    [x - 2, ground - 104, 10], [x - 44, ground - 108, 9],
    [x - 30, 268, 9], [x - 44, 208, 8],
  ];
  for (const [sx, sy, sr] of spots) ellipse(ctx, sx, sy, sr, sr * 0.8, '#c97b2d');
  if (!alt) ellipse(ctx, x - 38, 238, 12, 10, '#c97b2d');
}

function elephant(ctx, alt) {
  const x = 368, ground = 438;
  for (const lx of [x - 52, x - 22, x + 30, x + 58]) {
    fillRR(ctx, lx, ground - 74, 24, 74, 9, '#8d99ae');
    for (let t = 0; t < 3; t++) ellipse(ctx, lx + 5 + t * 8, ground - 3, 3.6, 3, '#e8eef4');
  }
  ellipse(ctx, x + 4, ground - 118, 82, 54, '#9fb0c3');
  // tail
  line(ctx, x + 84, ground - 140, x + 94, ground - 84, '#8d99ae', 6);
  ellipse(ctx, x + 95, ground - 78, 6, 11, '#5b6b82');
  // head + trunk (curving down on the left)
  circle(ctx, x - 72, ground - 138, 40, '#9fb0c3');
  ctx.strokeStyle = '#9fb0c3';
  ctx.lineWidth = 21;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 100, ground - 118);
  ctx.quadraticCurveTo(x - 126, ground - 70, x - 104, ground - 34);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(70,85,105,.45)';
  ctx.lineWidth = 3;
  for (const t of [0.25, 0.45, 0.65]) {
    const px = x - 100 - Math.sin(t * Math.PI) * 22;
    const py = ground - 118 + t * 84;
    line(ctx, px - 9, py, px + 9, py + 4, 'rgba(70,85,105,.45)', 3);
  }
  // ear — difference #2: a pink inner-ear patch appears in panel B
  ellipse(ctx, x - 44, ground - 140, 27, 34, '#7e90a8', 0.25);
  if (alt) ellipse(ctx, x - 46, ground - 138, 16, 22, '#f2a7bb', 0.25);
  circle(ctx, x - 84, ground - 150, 4, '#26221f');
  // tusk
  ctx.strokeStyle = '#fdf6e3';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 96, ground - 102);
  ctx.quadraticCurveTo(x - 112, ground - 84, x - 106, ground - 66);
  ctx.stroke();
  // saddle blanket
  fillRR(ctx, x - 30, ground - 176, 72, 34, 9, '#e63946');
  fillRR(ctx, x - 30, ground - 152, 72, 9, 4, '#ffd166');
  for (let i = 0; i < 5; i++) circle(ctx, x - 16 + i * 15, ground - 163, 4, '#ffd166');
}

function zebra(ctx, alt) {
  const x = 486, ground = 452;
  for (const lx of [x - 40, x - 20, x + 26, x + 44]) {
    fillRR(ctx, lx, ground - 62, 11, 62, 5, '#f4f1de');
    fillRR(ctx, lx - 1, ground - 9, 13, 9, 3, '#3a3a42');
    line(ctx, lx + 1, ground - 34, lx + 10, ground - 34, '#3a3a42', 5);
  }
  ellipse(ctx, x + 2, ground - 86, 56, 31, '#fbf8ee');
  // neck + head facing right
  poly(ctx, [[x + 38, ground - 104], [x + 72, ground - 152], [x + 90, ground - 140], [x + 56, ground - 78]], '#fbf8ee');
  ellipse(ctx, x + 86, ground - 146, 24, 14, '#fbf8ee', 0.5);
  ellipse(ctx, x + 102, ground - 134, 11, 8, '#d9cfc0', 0.5);
  circle(ctx, x + 104, ground - 136, 2.4, '#3a3a42');
  circle(ctx, x + 80, ground - 152, 3.2, '#26221f');
  poly(ctx, [[x + 64, ground - 160], [x + 72, ground - 178], [x + 78, ground - 158]], '#fbf8ee');
  // striped mane
  for (let i = 0; i < 6; i++) {
    const mx = x + 42 + i * 6.4;
    const my = ground - 112 - i * 8.6;
    line(ctx, mx, my, mx - 7, my - 15, i % 2 ? '#fbf8ee' : '#3a3a42', 6);
  }
  // tail
  line(ctx, x - 52, ground - 100, x - 62, ground - 52, '#3a3a42', 5);
  ellipse(ctx, x - 63, ground - 46, 5.5, 10, '#3a3a42');
  // body stripes — difference #3: one stripe is missing in panel B
  const stripes = [-38, -22, -6, 10, 26, 40];
  stripes.forEach((dx, i) => {
    if (alt && i === 3) return;
    ctx.strokeStyle = '#3a3a42';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x + dx, ground - 112);
    ctx.quadraticCurveTo(x + dx + 6, ground - 86, x + dx, ground - 62);
    ctx.stroke();
  });
}

function flamingos(ctx, alt) {
  // pond-side flamingos — difference #4: the small one is gone in panel B
  const drawOne = (x, y, s, flip) => {
    const f = flip ? -1 : 1;
    line(ctx, x, y - 34 * s, x - 3 * s, y, '#e56b8c', 3.4 * s);
    line(ctx, x + 7 * s, y - 34 * s, x + 12 * s, y - 12 * s, '#e56b8c', 3.4 * s);
    ellipse(ctx, x, y - 44 * s, 27 * s, 16 * s, '#ff8fab');
    ellipse(ctx, x - 4 * s, y - 47 * s, 17 * s, 10 * s, '#fb6f92');
    ctx.strokeStyle = '#ff8fab';
    ctx.lineWidth = 8 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 20 * s * f, y - 50 * s);
    ctx.quadraticCurveTo(x + 38 * s * f, y - 78 * s, x + 30 * s * f, y - 96 * s);
    ctx.stroke();
    circle(ctx, x + 30 * s * f, y - 98 * s, 8.5 * s, '#ff8fab');
    poly(ctx, [[x + 36 * s * f, y - 102 * s], [x + 50 * s * f, y - 94 * s], [x + 36 * s * f, y - 90 * s]], '#fdf6e3');
    poly(ctx, [[x + 44 * s * f, y - 97 * s], [x + 50 * s * f, y - 94 * s], [x + 43 * s * f, y - 91 * s]], '#26221f');
    circle(ctx, x + 31 * s * f, y - 100 * s, 1.9 * s, '#26221f');
  };
  drawOne(96, 486, 1, false);
  if (!alt) drawOne(168, 494, 0.68, true);
  drawOne(228, 488, 0.88, false);
}

function iceCreamCart(ctx, alt) {
  // Difference #5: the big scoop on the sign changes flavour in panel B.
  const x = 452, y = 116;
  signBoard(ctx, x - 56, y - 58, 148, 92, '#fff8ec', '#e56b8c');
  // cone (kept left so a found-marker ring never covers the text)
  poly(ctx, [[x - 28, y - 6], [x + 4, y - 6], [x - 12, y + 26]], '#d9a05b');
  line(ctx, x - 23, y + 3, x - 6, y + 17, '#b57e3e', 2.5);
  line(ctx, x - 1, y + 3, x - 18, y + 17, '#b57e3e', 2.5);
  circle(ctx, x - 25, y - 14, 14, '#8ac926');
  circle(ctx, x + 1, y - 14, 14, '#6ecbff');
  circle(ctx, x - 12, y - 30, 16, alt ? '#7b4b2a' : '#ff8fab');
  circle(ctx, x - 12, y - 48, 5.5, '#d90429'); // cherry
  line(ctx, x - 12, y - 52, x - 6, y - 60, '#2d6a4f', 2.5);
  text(ctx, 'ES KRIM', x + 52, y - 34, 17, '#c9184a');
  text(ctx, '5000', x + 52, y - 12, 15, '#6a4c93');
  text(ctx, 'aja!', x + 52, y + 8, 13, '#6a4c93');
}

export function drawKebun(ctx, alt) {
  skyGradient(ctx, [[0, '#8ecdf0'], [0.5, '#cdeffd'], [0.78, '#eafaf1']]);
  glow(ctx, 66, 58, 62, 'rgba(255,225,130,.8)');
  circle(ctx, 66, 58, 30, '#ffd93d');
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    line(ctx, 66 + Math.cos(a) * 38, 58 + Math.sin(a) * 38, 66 + Math.cos(a) * 48, 58 + Math.sin(a) * 48, '#f4b942', 5);
  }
  cloud(ctx, 232, 62, 1, 'rgba(255,255,255,.95)');
  cloud(ctx, 392, 44, 0.75, 'rgba(255,255,255,.9)');
  cloud(ctx, 540, 196, 0.65, 'rgba(255,255,255,.85)');
  // birds — difference #8: one bird is missing in panel B
  bird(ctx, 306, 108, 0.95, '#33658a');
  bird(ctx, 344, 126, 0.75, '#33658a');
  if (!alt) bird(ctx, 272, 132, 0.65, '#33658a');

  // distant tree line + grass
  for (const [tx, ts] of [[28, 0.8], [196, 0.65], [318, 0.75], [566, 0.85]]) {
    tree(ctx, tx, 330, ts, '#7a4a2b', '#57a773', '#40916c');
  }
  ctx.fillStyle = '#7fc96b';
  ctx.fillRect(0, 318, PANEL_W, PANEL_H - 318);
  ctx.fillStyle = '#95d97e';
  ctx.fillRect(0, 318, PANEL_W, 16);
  const rnd = seeded(21);
  for (let i = 0; i < 130; i++) {
    const gx = rnd() * PANEL_W;
    const gy = 340 + rnd() * 172;
    line(ctx, gx, gy, gx - 3, gy - 9, 'rgba(45,106,79,.55)', 2.2);
    line(ctx, gx + 4, gy, gx + 7, gy - 8, 'rgba(45,106,79,.45)', 2.2);
  }
  // flower dots
  for (let i = 0; i < 34; i++) {
    const fx = rnd() * PANEL_W;
    const fy = 352 + rnd() * 156;
    circle(ctx, fx, fy, 3.4, ['#ff8fab', '#ffd166', '#ffffff', '#c77dff'][i % 4]);
    circle(ctx, fx, fy, 1.4, '#f4b942');
  }
  // pond for the flamingos
  ellipse(ctx, 158, 494, 138, 26, '#7fd1e8');
  ellipse(ctx, 158, 490, 122, 20, '#a5e3f5');
  for (const [rx, ry, rw] of [[92, 492, 26], [196, 500, 34], [140, 504, 20]]) {
    ctx.strokeStyle = 'rgba(255,255,255,.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(rx, ry, rw, 5, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  // sandy path
  poly(ctx, [[330, PANEL_H], [PANEL_W, PANEL_H], [PANEL_W, 470], [420, 486]], '#ecd9a8');

  // mango tree — difference #6: one mango is missing in panel B
  tree(ctx, 300, 372, 1.05, '#6e4525', '#2d9d5f', '#1f7a47');
  const mangoes = [[262, 262], [300, 240], [338, 258], [282, 292], [322, 296], [300, 272]];
  mangoes.forEach(([mx, my], i) => {
    if (alt && i === 5) return;
    ellipse(ctx, mx, my, 8, 10.5, '#ffb703');
    ellipse(ctx, mx - 2.5, my - 3, 3, 4.5, '#ffd166');
  });

  giraffe(ctx, alt);
  elephant(ctx, alt);
  zebra(ctx, alt);
  flamingos(ctx, alt);
  iceCreamCart(ctx, alt);

  // zoo sign — difference #7: the paw print turns into a star in panel B
  fillRR(ctx, 486, 252, 9, 58, 4, '#7a4a2b');
  signBoard(ctx, 434, 200, 152, 52, '#2d6a4f', '#ffd166');
  text(ctx, 'KEBUN', 492, 218, 19, '#ffffff');
  text(ctx, 'BINATANG', 492, 240, 16, '#ffd166');
  if (alt) {
    text(ctx, '★', 562, 226, 24, '#ffd166');
  } else {
    ellipse(ctx, 562, 232, 8, 6.5, '#ffd166');
    for (const [px, py] of [[552, 220], [560, 216], [568, 220], [572, 228]]) circle(ctx, px, py, 3.6, '#ffd166');
  }

  // wooden fence across the front
  for (let x = 6; x < PANEL_W; x += 46) {
    fillRR(ctx, x, 462, 11, 52, 4, '#9c6644');
    poly(ctx, [[x, 462], [x + 11, 462], [x + 5.5, 452]], '#9c6644');
  }
  fillRR(ctx, 0, 476, PANEL_W, 9, 4, '#b07d4f');
  fillRR(ctx, 0, 498, PANEL_W, 9, 4, '#b07d4f');

  // keeper with a feed bucket, identical in both panels
  person(ctx, 404, 512, 86, { shirt: '#2d9d5f', pants: '#6e4525', hat: '#f4b942', skin: '#8d5524' });
  fillRR(ctx, 428, 478, 26, 24, 4, '#6ecbff');
  ellipse(ctx, 441, 478, 13, 4.5, '#a5e3f5');
  // visitor kid pointing at the giraffe
  person(ctx, 64, 514, 56, { shirt: '#ff595e', pants: '#1982c4', skin: '#a0662c', armUp: true });
}

export const kebunLevel = {
  id: 'kebun',
  name: 'Kebun Binatang Pagi',
  subtitle: 'Jerapah, gajah, zebra, dan flamingo',
  draw: drawKebun,
  diffs: [
    { x: 90, y: 238, r: 32, label: 'Bercak besar di leher jerapah hilang' },
    { x: 322, y: 300, r: 34, label: 'Telinga gajah jadi merah muda' },
    { x: 496, y: 366, r: 32, label: 'Satu garis zebra hilang' },
    { x: 168, y: 448, r: 34, label: 'Flamingo kecil hilang' },
    { x: 440, y: 86, r: 32, label: 'Rasa es krim di papan berubah' },
    { x: 300, y: 272, r: 32, label: 'Satu mangga hilang dari pohon' },
    { x: 562, y: 226, r: 30, label: 'Jejak kaki di papan jadi bintang' },
    { x: 272, y: 132, r: 30, label: 'Seekor burung hilang' },
  ],
};
