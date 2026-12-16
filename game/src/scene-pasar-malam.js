// Level 2 — "Pasar Malam": a night fair with a ferris wheel (bianglala),
// carousel, game booths and strings of bulbs. Panel B (`alt`) flips exactly
// the seven registered differences; everything else is painted identically.

import {
  PANEL_W, PANEL_H, rr, fillRR, circle, ring, ellipse, line, poly, text,
  skyGradient, stars, glow, person, stringLights, signBoard, seeded,
} from './draw-helpers.js';

const BULBS = ['#ffd166', '#ff6b9d', '#7bf1a8', '#6ecbff', '#ff9f68'];

function ferrisWheel(ctx, alt) {
  const cx = 196, cy = 212, R = 138;
  // support legs
  line(ctx, cx, cy, cx - 86, 452, '#3a2c56', 13);
  line(ctx, cx, cy, cx + 86, 452, '#3a2c56', 13);
  line(ctx, cx - 58, 380, cx + 58, 380, '#3a2c56', 7);
  // rims
  ring(ctx, cx, cy, R, '#ffd166', 5);
  ring(ctx, cx, cy, R - 26, 'rgba(255,209,102,.55)', 3);
  const cabinColors = ['#ff6b9d', '#6ecbff', '#7bf1a8', '#c77dff', '#ff9f68', '#4ecdc4', '#ffe66d', '#ff8fa3'];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * R;
    const y = cy + Math.sin(a) * R;
    line(ctx, cx, cy, x, y, 'rgba(230,220,255,.75)', 3.5);
    // rim bulbs between cabins
    const a2 = a + Math.PI / 8;
    circle(ctx, cx + Math.cos(a2) * R, cy + Math.sin(a2) * R, 5, BULBS[i % BULBS.length]);
    circle(ctx, cx + Math.cos(a2) * (R - 26), cy + Math.sin(a2) * (R - 26), 3.6, BULBS[(i + 2) % BULBS.length]);
    // cabin hanging from the rim point — difference #1: top cabin colour
    let color = cabinColors[i];
    if (i === 0 && alt) color = '#6ecbff';
    line(ctx, x, y, x, y + 12, '#2a2438', 3.5);
    fillRR(ctx, x - 21, y + 12, 42, 32, 9, color);
    poly(ctx, [[x - 25, y + 15], [x + 25, y + 15], [x, y - 3]], '#2b2a5e');
    fillRR(ctx, x - 13, y + 19, 26, 15, 4, '#fff3cf');
    circle(ctx, x - 5, y + 28, 4.6, '#7a4a2b');
    circle(ctx, x + 6, y + 28, 4.6, '#c68642');
  }
  glow(ctx, cx, cy, 44, 'rgba(255,209,102,.5)');
  circle(ctx, cx, cy, 17, '#e4572e');
  circle(ctx, cx, cy, 9, '#ffd166');
  text(ctx, '★', cx, cy + 1, 15, '#7a2d12');
}

function carousel(ctx, alt) {
  const cx = 462, baseY = 392;
  // striped canopy
  for (let i = 0; i < 8; i++) {
    const x1 = cx - 108 + i * 27;
    poly(ctx, [[cx, 176], [x1, 248], [x1 + 27, 248]], i % 2 ? '#f4f1de' : '#e63946');
  }
  ctx.strokeStyle = '#b51f2d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 112, 248);
  ctx.quadraticCurveTo(cx, 264, cx + 112, 248);
  ctx.stroke();
  for (let i = 0; i <= 8; i++) circle(ctx, cx - 108 + i * 27, 254, 5, BULBS[i % BULBS.length]);
  line(ctx, cx, 176, cx, 152, '#3a2c56', 5);
  poly(ctx, [[cx, 152], [cx + 34, 160], [cx, 170]], '#ffd166');
  circle(ctx, cx, 150, 6, '#ffd166');
  // centre column + platform
  fillRR(ctx, cx - 15, 248, 30, 128, 8, '#6a4c93');
  for (let y = 262; y < 370; y += 22) circle(ctx, cx, y, 5, '#ffd166');
  ellipse(ctx, cx, baseY + 6, 118, 20, '#3a2c56');
  ellipse(ctx, cx, baseY, 118, 20, '#8a5a33');
  ellipse(ctx, cx, baseY - 4, 104, 16, '#a06a3b');
  // horses on poles — difference #5: middle horse turns purple in panel B
  const horses = [
    { x: cx - 76, y: 330, body: '#f4f1de', mane: '#e63946' },
    { x: cx + 2, y: 318, body: alt ? '#c77dff' : '#ffd9a0', mane: alt ? '#5a189a' : '#8a5a33' },
    { x: cx + 78, y: 332, body: '#a8dadc', mane: '#1d3557' },
  ];
  for (const h of horses) {
    line(ctx, h.x, 252, h.x, baseY - 6, '#c9b458', 4.5);
    ellipse(ctx, h.x, h.y, 30, 15, h.body);
    poly(ctx, [[h.x + 20, h.y - 8], [h.x + 40, h.y - 26], [h.x + 47, h.y - 17], [h.x + 30, h.y + 2]], h.body);
    poly(ctx, [[h.x + 18, h.y - 10], [h.x + 36, h.y - 29], [h.x + 30, h.y - 8]], h.mane);
    poly(ctx, [[h.x - 28, h.y - 6], [h.x - 44, h.y + 10], [h.x - 24, h.y + 8]], h.mane); // tail
    line(ctx, h.x - 18, h.y + 10, h.x - 26, h.y + 30, h.body, 7);
    line(ctx, h.x + 16, h.y + 10, h.x + 28, h.y + 26, h.body, 7);
    fillRR(ctx, h.x - 13, h.y - 16, 27, 14, 5, '#e63946'); // saddle
    circle(ctx, h.x + 41, h.y - 20, 2.4, '#26221f');
  }
}

function gameBooth(ctx, alt) {
  // ring-toss booth, bottom left — difference #6: prize star on the sign
  const x = 26, y = 372;
  fillRR(ctx, x, y + 34, 168, 84, 6, '#7b2d8b');
  for (let i = 0; i < 6; i++) {
    poly(ctx, [[x - 6 + i * 30, y + 38], [x + 9 + i * 30, y + 6], [x + 24 + i * 30, y + 38]],
      i % 2 ? '#f4f1de' : '#ff6b9d');
  }
  signBoard(ctx, x + 14, y - 34, 148, 36, '#2b2a5e', '#ffd166');
  text(ctx, 'LEMPAR GELANG', x + 80, y - 15, 15, '#ffd166');
  if (!alt) text(ctx, '★', x + 146, y - 16, 19, '#ff6b9d');
  // bottles to ring + hanging prizes
  for (let i = 0; i < 5; i++) {
    const bx = x + 24 + i * 30;
    fillRR(ctx, bx, y + 66, 14, 30, 5, ['#2a9d8f', '#e9c46a', '#e76f51', '#6ecbff', '#8ac926'][i]);
    fillRR(ctx, bx + 4, y + 56, 6, 12, 3, '#fdf6e3');
  }
  ring(ctx, x + 55, y + 58, 13, '#ff4757', 4);
  ring(ctx, x + 118, y + 88, 13, '#ffd166', 4);
  // plush prizes on the side shelf
  circle(ctx, x + 152, y + 52, 11, '#ffafcc');
  circle(ctx, x + 144, y + 42, 5.5, '#ffafcc');
  circle(ctx, x + 160, y + 42, 5.5, '#ffafcc');
  circle(ctx, x + 148, y + 52, 1.8, '#26221f');
  circle(ctx, x + 156, y + 52, 1.8, '#26221f');
}

function popcornCart(ctx, alt) {
  // Difference #3: umbrella stripes swap colour in panel B.
  const x = 428, y = 420;
  fillRR(ctx, x, y, 104, 62, 8, '#e63946');
  fillRR(ctx, x + 8, y + 8, 88, 34, 6, '#fff3cf');
  const rnd = seeded(31);
  for (let i = 0; i < 26; i++) circle(ctx, x + 14 + rnd() * 76, y + 14 + rnd() * 24, 5.5, i % 3 ? '#fff8e1' : '#f4d58d');
  text(ctx, 'POPCORN', x + 52, y + 54, 15, '#ffffff');
  line(ctx, x + 52, y, x + 52, y - 52, '#3a2c56', 5);
  for (let i = 0; i < 6; i++) {
    const a1 = Math.PI + (i / 6) * Math.PI;
    const a2 = Math.PI + ((i + 1) / 6) * Math.PI;
    poly(ctx, [[x + 52, y - 52],
      [x + 52 + Math.cos(a1) * 74, y - 52 + Math.sin(a1) * 40],
      [x + 52 + Math.cos(a2) * 74, y - 52 + Math.sin(a2) * 40]],
      i % 2 ? (alt ? '#2a9d8f' : '#f4f1de') : (alt ? '#f4f1de' : '#2a9d8f'));
  }
  circle(ctx, x + 20, y + 70, 13, '#26221f');
  circle(ctx, x + 20, y + 70, 5.5, '#ffd166');
  circle(ctx, x + 84, y + 70, 13, '#26221f');
  circle(ctx, x + 84, y + 70, 5.5, '#ffd166');
  // paper cones of popcorn on the counter
  for (const px of [x + 16, x + 78]) {
    poly(ctx, [[px, y - 2], [px + 18, y - 2], [px + 9, y + 20]], '#ff8fa3');
    circle(ctx, px + 4, y - 5, 6, '#fff8e1');
    circle(ctx, px + 12, y - 6, 6, '#f4d58d');
  }
}

function balloonBunch(ctx, alt) {
  // Difference #2: the green balloon is missing in panel B.
  const handX = 545, handY = 452;
  const balloons = [
    { x: 512, y: 356, c: '#ff6b9d' },
    { x: 548, y: 338, c: '#ffd166' },
    { x: 580, y: 362, c: '#6ecbff' },
    { x: 530, y: 392, c: '#c77dff' },
    { x: 566, y: 398, c: '#7bf1a8' }, // <- gone in panel B
  ];
  balloons.forEach((b, i) => {
    if (alt && i === 4) return;
    ctx.strokeStyle = 'rgba(240,235,255,.65)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(handX, handY);
    ctx.quadraticCurveTo((handX + b.x) / 2 + 8, (handY + b.y) / 2, b.x, b.y + 26);
    ctx.stroke();
    ellipse(ctx, b.x, b.y, 21, 26, b.c);
    ellipse(ctx, b.x - 7, b.y - 9, 6, 10, 'rgba(255,255,255,.45)', -0.4);
    poly(ctx, [[b.x - 4, b.y + 25], [b.x + 4, b.y + 25], [b.x, b.y + 32]], b.c);
  });
}

export function drawPasarMalam(ctx, alt) {
  skyGradient(ctx, [[0, '#141233'], [0.55, '#2b2a5e'], [0.82, '#5b3a7d']]);
  stars(ctx, 123, 90, 300);
  // moon — difference #4: crescent in A, full in B
  glow(ctx, 548, 62, 52, 'rgba(247,237,226,.4)');
  circle(ctx, 548, 62, 27, '#f7ede2');
  if (!alt) circle(ctx, 534, 54, 23, '#1b1845');
  else { circle(ctx, 540, 56, 5, '#e2d5c3'); circle(ctx, 556, 72, 4, '#e2d5c3'); }

  ferrisWheel(ctx, alt);
  carousel(ctx, alt);

  // festoon lights strung across the fairground
  stringLights(ctx, -6, 96, 330, 60, 44, BULBS, 5);
  stringLights(ctx, 330, 60, 606, 110, 40, BULBS, 9);
  stringLights(ctx, -6, 300, 250, 330, 34, BULBS, 13);

  // ground
  ctx.fillStyle = '#241b3d';
  ctx.fillRect(0, 452, PANEL_W, PANEL_H - 452);
  ctx.fillStyle = '#322657';
  ctx.fillRect(0, 452, PANEL_W, 10);
  const rnd = seeded(55);
  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.25;
    circle(ctx, rnd() * PANEL_W, 466 + rnd() * 48, 2.4, '#171233');
  }
  ctx.globalAlpha = 1;
  // warm pools of light on the ground
  glow(ctx, 110, 478, 90, 'rgba(255,150,180,.20)');
  glow(ctx, 462, 478, 100, 'rgba(255,209,102,.20)');

  gameBooth(ctx, alt);
  balloonBunch(ctx, alt);
  popcornCart(ctx, alt); // foreground cart: its umbrella stays readable

  // crowd — difference #7: the kid's cap changes colour in panel B
  person(ctx, 238, 506, 88, { shirt: '#4ecdc4', pants: '#2b2d42', hijab: '#ff8fa3', skin: '#8d5524' });
  person(ctx, 292, 510, 58, { shirt: '#ffd166', pants: '#e4572e', skin: '#a0662c', hat: alt ? '#2a9d8f' : '#e63946', armUp: true });
  person(ctx, 352, 504, 94, { shirt: '#6a4c93', pants: '#1d3557', skin: '#c68642', bag: '#ffd166' });
  person(ctx, 566, 508, 96, { shirt: '#f4f1de', pants: '#3d405b', skin: '#7a4a2b', hat: '#2b2a5e' });
  // cotton candy in the woman's raised hand area
  line(ctx, 238 - 26, 506 - 88 * 0.78 - 21, 206, 396, '#f4f1de', 3);
  circle(ctx, 204, 386, 17, '#ffb3d9');
  circle(ctx, 192, 394, 12, '#ff8fc7');
  circle(ctx, 216, 394, 12, '#ffc7e3');
}

export const pasarMalamLevel = {
  id: 'pasar-malam',
  name: 'Pasar Malam',
  subtitle: 'Bianglala, komidi putar, dan balon',
  draw: drawPasarMalam,
  diffs: [
    { x: 196, y: 92, r: 38, label: 'Kabina bianglala paling atas berubah warna' },
    { x: 566, y: 398, r: 36, label: 'Balon hijau hilang' },
    { x: 480, y: 356, r: 40, label: 'Payung popcorn bertukar warna garisnya' },
    { x: 548, y: 62, r: 38, label: 'Bulan sabit jadi bulan purnama' },
    { x: 464, y: 322, r: 38, label: 'Kuda komidi putar berubah warna' },
    { x: 172, y: 354, r: 34, label: 'Bintang di papan booth hilang' },
    { x: 292, y: 460, r: 34, label: 'Topi anak berubah warna' },
  ],
};
