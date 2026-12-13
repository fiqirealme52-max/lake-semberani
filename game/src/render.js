// Lake Semberani — canvas renderer. Everything is drawn procedurally:
// layered mountains, a wooden boat, a caping-hat fisherman, coloured
// fish under glassy water. HUD quintet is always on: the one rule, the
// scoring formula, the named threat + sunset countdown, the last three
// catches, and Pak Darma's rival bar.
import { SPECIES, BAITS, SPOTS, WEATHERS, DAYS, UPGRADES, HUNGER, fmtClock } from './data.js';
import { nextFishMul, releaseHungerGain } from './world.js';

export const W = 1280, H = 720, WATER_Y = 468;
const FONT = '"Segoe UI", system-ui, -apple-system, Arial, sans-serif';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function panel(c, x, y, w, h, fill = 'rgba(8,32,38,0.78)') {
  rr(c, x, y, w, h, 14); c.fillStyle = fill; c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 1.5; c.stroke();
}
function text(c, s, x, y, size, color = '#fff', align = 'left', weight = 700) {
  c.font = weight + ' ' + size + 'px ' + FONT;
  c.textAlign = align; c.textBaseline = 'middle';
  c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 4; c.shadowOffsetY = 2;
  c.fillStyle = color; c.fillText(s, x, y);
  c.shadowBlur = 0; c.shadowOffsetY = 0;
}
function bar(c, x, y, w, h, frac, color, bg = 'rgba(255,255,255,0.18)') {
  rr(c, x, y, w, h, h / 2); c.fillStyle = bg; c.fill();
  if (frac > 0) { rr(c, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2); c.fillStyle = color; c.fill(); }
}

// One fish, drawn from its species table: body shape, colours, spots,
// whiskers for catfish, one white eye for Si Tua.
export function drawFish(c, sp, x, y, len, angle = 0, alpha = 1, flip = 1) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(flip, 1); c.globalAlpha = alpha;
  const hgt = len * (sp.shape === 'flat' ? 0.52 : sp.shape === 'round' ? 0.44 : sp.shape === 'eel' ? 0.24 : 0.30);
  // tail
  c.fillStyle = sp.fin;
  c.beginPath(); c.moveTo(-len * 0.42, 0);
  c.lineTo(-len * 0.68, -hgt * 0.85); c.lineTo(-len * 0.60, 0); c.lineTo(-len * 0.68, hgt * 0.85);
  c.closePath(); c.fill();
  // body
  const grad = c.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  grad.addColorStop(0, sp.body); grad.addColorStop(0.55, sp.body); grad.addColorStop(1, sp.belly);
  c.fillStyle = grad;
  c.beginPath();
  c.moveTo(len * 0.5, 0);
  c.quadraticCurveTo(len * 0.18, -hgt * 0.62, -len * 0.28, -hgt * 0.34);
  c.quadraticCurveTo(-len * 0.5, -hgt * 0.1, -len * 0.5, 0);
  c.quadraticCurveTo(-len * 0.5, hgt * 0.1, -len * 0.28, hgt * 0.34);
  c.quadraticCurveTo(len * 0.18, hgt * 0.62, len * 0.5, 0);
  c.fill();
  // dorsal + pectoral fins
  c.fillStyle = sp.fin;
  c.beginPath(); c.moveTo(-len * 0.05, -hgt * 0.42);
  c.quadraticCurveTo(len * 0.08, -hgt * 0.85, len * 0.24, -hgt * 0.40);
  c.quadraticCurveTo(len * 0.08, -hgt * 0.30, -len * 0.05, -hgt * 0.42); c.fill();
  c.beginPath(); c.moveTo(len * 0.12, hgt * 0.18);
  c.quadraticCurveTo(len * 0.02, hgt * 0.62, -len * 0.14, hgt * 0.55);
  c.quadraticCurveTo(len * 0.0, hgt * 0.22, len * 0.12, hgt * 0.18); c.fill();
  // gill + scale arcs
  c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = Math.max(1.5, len * 0.012);
  c.beginPath(); c.arc(len * 0.30, 0, hgt * 0.34, -1.1, 1.1); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.20)';
  for (let i = 0; i < 4; i++) {
    c.beginPath(); c.arc(len * (0.12 - i * 0.15), 0, hgt * 0.30, -1.0, 1.0); c.stroke();
  }
  if (sp.spots) {
    c.fillStyle = 'rgba(20,30,34,0.75)';
    for (let i = 0; i < sp.spots; i++) {
      c.beginPath(); c.arc(len * (0.05 - i * 0.22), (i % 2 ? -1 : 1) * hgt * 0.08, len * 0.045, 0, 7); c.fill();
    }
  }
  if (sp.id === 'lele' || sp.id === 'baung' || sp.id === 'patin') {  // whiskers
    c.strokeStyle = 'rgba(240,240,230,0.85)'; c.lineWidth = Math.max(1.5, len * 0.010);
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(len * 0.46, s * hgt * 0.10);
      c.quadraticCurveTo(len * 0.72, s * hgt * 0.34, len * 0.88, s * hgt * 0.16); c.stroke();
    }
  }
  // eye — Si Tua's is a milky white orb, the others dark and bright
  c.beginPath(); c.arc(len * 0.36, -hgt * 0.14, Math.max(2.5, len * 0.038), 0, 7);
  c.fillStyle = sp.legendary ? '#e8e4d2' : '#10181c'; c.fill();
  c.beginPath(); c.arc(len * 0.375, -hgt * 0.17, Math.max(1, len * 0.013), 0, 7);
  c.fillStyle = '#fff'; c.fill();
  c.restore();
}

function scene(c, g) {
  const dayFrac = 1 - Math.max(0, g.dayTime) / DAYS[g.day - 1].seconds;
  const w = WEATHERS[g.weather];
  const sky = c.createLinearGradient(0, 0, 0, WATER_Y);
  const dusk = g.phase === 'dayEnd' || g.phase === 'gameEnd' ? 1 : Math.max(0, (dayFrac - 0.72) / 0.28);
  sky.addColorStop(0, dusk > 0.4 ? '#3a4a72' : w.sky[0]);
  sky.addColorStop(0.7, dusk > 0.4 ? '#c96f4a' : w.sky[1]);
  sky.addColorStop(1, dusk > 0.4 ? '#f2a65a' : '#eaf7ee');
  c.fillStyle = sky; c.fillRect(0, 0, W, WATER_Y);
  // sun sliding toward the ridge
  const sunX = 180 + dayFrac * 860, sunY = 92 + dayFrac * dayFrac * 300;
  const glow = c.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
  glow.addColorStop(0, 'rgba(255,236,170,0.95)'); glow.addColorStop(0.25, 'rgba(255,214,120,0.55)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  c.fillStyle = glow; c.fillRect(sunX - 140, sunY - 140, 280, 280);
  c.beginPath(); c.arc(sunX, sunY, 34, 0, 7); c.fillStyle = '#fff3c4'; c.fill();
  // clouds
  c.fillStyle = g.weather === 2 ? 'rgba(70,88,100,0.85)' : 'rgba(255,255,255,0.82)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + g.t * (6 + i * 2)) % (W + 260)) - 130, cy = 52 + (i % 3) * 44;
    for (const [dx, dy, r] of [[0, 0, 42], [44, 6, 32], [-46, 8, 30], [8, -18, 30]]) {
      c.beginPath(); c.arc(cx + dx, cy + dy, r, 0, 7); c.fill();
    }
  }
  // birds
  c.strokeStyle = 'rgba(30,48,56,0.8)'; c.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const bx = ((i * 311 + g.t * 26) % (W + 120)) - 60, by = 96 + (i % 3) * 34 + Math.sin(g.t * 2 + i) * 5;
    const flap = Math.sin(g.t * 7 + i * 1.7) * 6;
    c.beginPath(); c.moveTo(bx - 13, by + flap); c.quadraticCurveTo(bx, by - 6, bx, by);
    c.quadraticCurveTo(bx, by - 6, bx + 13, by + flap); c.stroke();
  }
  // mountain + forest silhouettes, three layers
  const layers = [
    { base: 372, amp: 150, col: 'rgba(92,128,140,0.55)', seed: 3 },
    { base: 420, amp: 110, col: 'rgba(52,96,84,0.75)', seed: 7 },
    { base: WATER_Y, amp: 58, col: '#23483a', seed: 11 },
  ];
  for (const L of layers) {
    c.fillStyle = L.col; c.beginPath(); c.moveTo(0, WATER_Y);
    for (let x = 0; x <= W; x += 32) {
      const y = L.base - Math.abs(Math.sin(x * 0.004 + L.seed)) * L.amp
        - Math.sin(x * 0.017 + L.seed * 2) * 16;
      c.lineTo(x, y);
    }
    c.lineTo(W, WATER_Y); c.closePath(); c.fill();
  }
  // pine trees on the near shore
  c.fillStyle = '#173528';
  for (let i = 0; i < 34; i++) {
    const x = i * 39 + ((i * 53) % 17), hgt = 34 + ((i * 37) % 30), y = WATER_Y - 4;
    c.beginPath(); c.moveTo(x, y - hgt); c.lineTo(x - 11, y); c.lineTo(x + 11, y); c.closePath(); c.fill();
  }
  // water
  const wat = c.createLinearGradient(0, WATER_Y, 0, H);
  wat.addColorStop(0, dusk > 0.4 ? '#7a5a52' : '#3f9db8');
  wat.addColorStop(0.25, dusk > 0.4 ? '#4a4a63' : '#1f7d9b');
  wat.addColorStop(1, '#0b3d55');
  c.fillStyle = wat; c.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  c.fillStyle = 'rgba(255,226,150,0.5)';
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 8 + ((i * 47) % 210);
    const spread = 24 + (y - WATER_Y) * 0.55;
    const x = sunX + Math.sin(i * 12.9 + g.t * 1.8) * spread;
    c.fillRect(x, y, 14 + ((i * 29) % 30), 2.4);
  }
  // surface ripples
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.6;
  for (let i = 0; i < 26; i++) {
    const x = ((i * 197 + g.t * 14) % (W + 80)) - 40, y = WATER_Y + 12 + ((i * 61) % 200);
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 22, y - 3, x + 46, y); c.stroke();
  }
  if (g.weather === 2) {  // rain
    c.strokeStyle = 'rgba(220,238,248,0.55)'; c.lineWidth = 1.6;
    c.beginPath();
    for (let i = 0; i < 130; i++) {
      const x = ((i * 89 + g.t * 340) % (W + 60)) - 30;
      const y = ((i * 67 + g.t * 620) % H);
      c.moveTo(x, y); c.lineTo(x - 5, y + 17);
    }
    c.stroke();
  }
}

function underwater(c, g) {
  // resident silhouettes drifting under the surface
  const residents = [2, 6, 10, 4, 8];
  residents.forEach((si, i) => {
    const sp = SPECIES[si];
    const speed = 12 + i * 5, dir = i % 2 ? -1 : 1;
    let x = ((i * 331 + g.t * speed * dir) % (W + 320));
    if (x < -160) x += W + 320;
    const y = WATER_Y + 62 + i * 36 + Math.sin(g.t * 0.9 + i * 2) * 8;
    drawFish(c, sp, x, y, 74 + i * 14, Math.sin(g.t + i) * 0.05, 0.34, dir);
  });
  // the shadow that comes for your bobber — or Si Tua under the boat
  if (g.phase === 'waiting' || g.phase === 'bite') {
    const bx = bobberX(g);
    // it slides out from under the boat toward the bobber
    const sx = 580 + g.shadow * Math.max(0, bx - 580), sy = WATER_Y + 78 + Math.sin(g.t * 2) * 6;
    const big = g.hunger >= HUNGER.legendaryAt;
    drawFish(c, SPECIES[big ? 11 : 10], sx, sy, big ? 330 : 150, 0.04, 0.55, 1);
  }
  if (g.phase === 'reel' && g.fish && g.fish.jump < 0.25) {
    const f = g.fish;
    drawFish(c, f.sp, fishX(g), WATER_Y + 66 + Math.sin(g.t * 3) * 10,
      90 + f.kg * 34, Math.sin(g.t * 4) * 0.16, 0.92, -1);
  }
}

const bobberX = (g) => 690 + g.castDist * 400;
const fishX = (g) => 600 + (g.fish ? g.fish.dist * 5.4 : 0);

function boatAndFisher(c, g) {
  const bob = Math.sin(g.t * 1.4) * 4;
  const bx = 392, by = WATER_Y + 26 + bob;
  // reflection smear
  c.fillStyle = 'rgba(10,40,52,0.35)';
  c.beginPath(); c.ellipse(bx + 30, by + 52, 215, 17, 0, 0, 7); c.fill();
  // hull
  const hull = c.createLinearGradient(0, by - 26, 0, by + 46);
  hull.addColorStop(0, '#8a5a33'); hull.addColorStop(1, '#5d3a1e');
  c.fillStyle = hull;
  c.beginPath();
  c.moveTo(bx - 205, by - 30); c.quadraticCurveTo(bx - 168, by + 40, bx - 60, by + 46);
  c.lineTo(bx + 150, by + 46); c.quadraticCurveTo(bx + 215, by + 34, bx + 238, by - 44);
  c.lineTo(bx + 196, by - 40); c.quadraticCurveTo(bx, by - 16, bx - 168, by - 38);
  c.closePath(); c.fill();
  c.strokeStyle = 'rgba(46,26,12,0.8)'; c.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(bx - 185 + i * 8, by - 12 + i * 17);
    c.quadraticCurveTo(bx + 10, by + 4 + i * 17, bx + 205 - i * 10, by - 22 + i * 17); c.stroke();
  }
  c.fillStyle = '#a5713f'; c.fillRect(bx - 150, by - 34, 330, 11);   // gunwale
  // basket with kept fish tails poking out
  c.fillStyle = '#b98d4f';
  c.beginPath(); c.moveTo(bx - 168, by - 34); c.lineTo(bx - 96, by - 34);
  c.lineTo(bx - 106, by + 22); c.lineTo(bx - 156, by + 22); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(90,60,26,0.9)'; c.lineWidth = 2;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(bx - 164 + i * 4, by - 20 + i * 13); c.lineTo(bx - 100 - i * 2, by - 20 + i * 13); c.stroke(); }
  if (g.kgToday > 0.5) drawFish(c, SPECIES[3], bx - 132, by - 40, 64, -0.9, 1, 1);
  text(c, g.kgToday.toFixed(1) + ' kg', bx - 132, by - 74, 19, '#ffe9b0', 'center');

  // fisherman: big, caping hat, animated lean while reeling
  const lean = g.phase === 'reel' ? -0.16 - (g.fish ? g.fish.tension / 100 : 0) * 0.14
    : g.phase === 'charge' ? -0.22 - g.charge * 0.2 : Math.sin(g.t * 1.4) * 0.02;
  const px = bx + 46, py = by - 34;
  c.save(); c.translate(px, py); c.rotate(lean);
  c.strokeStyle = '#31435c'; c.lineWidth = 17; c.lineCap = 'round';   // legs
  c.beginPath(); c.moveTo(-4, 0); c.lineTo(30, 4); c.lineTo(34, 30); c.stroke();
  c.beginPath(); c.moveTo(-14, 0); c.lineTo(6, 16); c.lineTo(2, 34); c.stroke();
  const shirt = c.createLinearGradient(0, -104, 0, 0);
  shirt.addColorStop(0, '#d96f3c'); shirt.addColorStop(1, '#b34e24');
  c.fillStyle = shirt;                                                 // torso
  rr(c, -27, -106, 54, 108, 20); c.fill();
  c.fillStyle = '#8a4a2a'; c.fillRect(-27, -22, 54, 12);               // sash
  c.strokeStyle = '#a06a42'; c.lineWidth = 15;                         // arms to rod
  c.beginPath(); c.moveTo(16, -88); c.quadraticCurveTo(58, -74, 84, -52); c.stroke();
  c.beginPath(); c.moveTo(10, -70); c.quadraticCurveTo(48, -52, 70, -38); c.stroke();
  c.beginPath(); c.arc(6, -128, 25, 0, 7); c.fillStyle = '#b57a4e'; c.fill();  // head
  c.fillStyle = '#e8cf8f';                                             // caping hat
  c.beginPath(); c.moveTo(-58, -140); c.quadraticCurveTo(6, -196, 72, -140);
  c.quadraticCurveTo(6, -124, -58, -140); c.fill();
  c.strokeStyle = 'rgba(150,116,52,0.9)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(-58, -140); c.quadraticCurveTo(6, -124, 72, -140); c.stroke();
  c.restore();

  // rod: bends with tension / charge
  const handX = px + 84, handY = py - 54;
  const bend = g.phase === 'reel' && g.fish ? 0.25 + g.fish.tension / 100 * 0.95
    : g.phase === 'charge' ? 0.2 + g.charge * 0.55
    : g.phase === 'choice' || g.phase === 'attract' ? 0.75 : 0.16;
  const tipX = handX + 252 - bend * 92, tipY = handY - 196 + bend * 118;
  c.strokeStyle = '#4a3220'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(handX - 34, handY + 22);
  c.quadraticCurveTo(handX + 150, handY - 150 + bend * 40, tipX, tipY); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.6;
  return { tipX, tipY, bx, by };
}

function lotusAndPier(c, g) {
  if (g.spot === 1) {  // lotus pads + flowers
    for (let i = 0; i < 15; i++) {
      const x = 60 + ((i * 173) % 1160), y = WATER_Y + 26 + ((i * 57) % 190);
      const r = 22 + ((i * 31) % 26);
      c.fillStyle = i % 3 ? 'rgba(46,120,74,0.92)' : 'rgba(62,142,88,0.92)';
      c.beginPath(); c.ellipse(x, y, r, r * 0.34, 0, 0.5, Math.PI * 2 - 0.5); c.lineTo(x, y); c.fill();
      if (i % 4 === 0) {
        c.fillStyle = '#f2a7c3';
        for (let p = 0; p < 5; p++) {
          c.beginPath(); c.ellipse(x + Math.cos(p * 1.26) * 8, y - 8 + Math.sin(p * 1.26) * 3, 8, 5, p, 0, 7); c.fill();
        }
        c.beginPath(); c.arc(x, y - 8, 4.5, 0, 7); c.fillStyle = '#ffd75e'; c.fill();
      }
    }
  } else if (g.spot === 0) {  // bamboo pier posts
    c.fillStyle = '#7a5c34';
    for (let i = 0; i < 7; i++) c.fillRect(24 + i * 44, WATER_Y - 58, 13, 128);
    c.fillStyle = '#96733f'; c.fillRect(8, WATER_Y - 70, 330, 15);
    c.strokeStyle = 'rgba(70,48,20,0.8)'; c.lineWidth = 2;
    for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(20 + i * 42, WATER_Y - 70); c.lineTo(20 + i * 42, WATER_Y - 55); c.stroke(); }
  } else {  // deep cliff
    const cliff = c.createLinearGradient(1040, 180, 1280, WATER_Y);
    cliff.addColorStop(0, '#6d7a72'); cliff.addColorStop(1, '#3c4a44');
    c.fillStyle = cliff;
    c.beginPath(); c.moveTo(1064, WATER_Y); c.lineTo(1120, 250); c.lineTo(1206, 196);
    c.lineTo(1280, 232); c.lineTo(1280, WATER_Y); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(20,32,28,0.55)'; c.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      c.beginPath(); c.moveTo(1100 + i * 36, WATER_Y - 8);
      c.lineTo(1140 + i * 30, 270 + i * 22); c.stroke();
    }
    c.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 12; i++) {
      c.beginPath(); c.arc(1058 + ((i * 41 + g.t * 30) % 90), WATER_Y + 6 + ((i * 23) % 26), 3.5, 0, 7); c.fill();
    }
  }
}

function hud(c, g) {
  const target = DAYS[g.day - 1].target;
  // (1) the one rule, impossible to miss
  panel(c, 290, 14, 700, 86, 'rgba(8,32,38,0.82)');
  text(c, 'KEEP IT OR THROW IT BACK HUNGRY', W / 2, 42, 37, '#ffd75e', 'center', 900);
  // (2) scoring formula with live numbers
  text(c, 'KEEP +kg & coins · RELEASE +' + HUNGER.perKgReleased + ' hunger/kg → next ×'
    + nextFishMul(g).toFixed(2) + ' · target ' + target + ' kg',
    W / 2, 76, 20, '#eaf6f2', 'center', 700);
  // left: day / sunset / target / coins / hunger
  panel(c, 16, 14, 258, 192);
  text(c, 'DAY ' + g.day + ' / 3', 34, 40, 27, '#fff', 'left', 900);
  text(c, 'SUNSET ' + fmtClock(g.dayTime), 34, 72, 25, g.dayTime < 30 ? '#ff9d7a' : '#ffe9b0', 'left', 900);
  text(c, 'You ' + g.kgToday.toFixed(1) + ' / ' + target + ' kg', 34, 104, 21, '#bfe8d8');
  bar(c, 34, 118, 220, 13, g.kgToday / target, '#4ade80');
  text(c, '🪙 ' + g.coins + ' coins   basket ' + g.basketCap + ' kg', 34, 146, 18, '#ffe9b0');
  text(c, 'LAKE HUNGER ' + g.hunger + ' / 100', 34, 168, 18, g.hunger >= HUNGER.legendaryAt ? '#ff8a6b' : '#ffb35e', 'left', 900);
  bar(c, 34, 182, 220, 13, g.hunger / 100, g.hunger >= HUNGER.legendaryAt ? '#ff5a3c' : '#ff9d3c');
  // right: (5) rival bar + spot/bait/weather
  panel(c, 1006, 14, 258, 172);
  text(c, 'PAK DARMA (rival)', 1024, 40, 21, '#ffd0a8', 'left', 900);
  text(c, g.rivalToday.toFixed(1) + ' kg  vs you ' + g.kgToday.toFixed(1), 1024, 68, 20, '#fff');
  bar(c, 1024, 82, 220, 13, g.rivalToday / target, '#ff8a5c');
  bar(c, 1024, 100, 220, 10, g.kgToday / target, '#4ade80');
  text(c, '📍 ' + SPOTS[g.spot].name + ' · ' + SPOTS[g.spot].depth, 1024, 128, 18, '#cfeef7');
  text(c, '🪱 ' + BAITS[g.bait].name + (g.ownedBaits[g.bait] ? '' : ' (locked)'), 1024, 152, 18, '#cfeef7');
  text(c, WEATHERS[g.weather].name + ' · bite ×' + WEATHERS[g.weather].bite.toFixed(2), 1024, 174, 17, '#a8c8d4');
  // (3) named threat + countdown strip
  panel(c, 352, 106, 576, 40, g.hunger >= HUNGER.legendaryAt ? 'rgba(92,22,10,0.88)' : 'rgba(8,32,38,0.72)');
  text(c, '☠ SUNSET ' + fmtClock(g.dayTime) + ' · SI TUA STIRS AT HUNGER ' + HUNGER.legendaryAt
    + (g.hunger >= HUNGER.legendaryAt ? ' — HE IS HERE' : ' (now ' + g.hunger + ')'),
    W / 2, 127, 21, g.hunger >= HUNGER.legendaryAt ? '#ffb09a' : '#ffd9a8', 'center', 900);
  // (4) last three catches
  panel(c, 16, 500, 300, 128);
  text(c, 'LAST CATCHES', 32, 524, 18, '#9fd8c8', 'left', 900);
  if (!g.log.length) text(c, '— nothing yet. Cast! —', 32, 556, 19, '#cfe8e0');
  g.log.slice(0, 3).forEach((e, i) => {
    const y = 552 + i * 27;
    if (e.sp) drawFish(c, e.sp, 56, y, 52, 0, 1, 1);
    text(c, e.name + ' ' + e.kg.toFixed(1) + ' kg', 92, y, 19, '#fff');
    text(c, e.act, 300, y, 18, e.act === 'KEEP' ? '#4ade80' : '#ffb35e', 'right', 900);
  });
  // census footer
  panel(c, 330, 676, 620, 34, 'rgba(8,32,38,0.72)');
  text(c, SPECIES.length + ' species · ' + BAITS.length + ' baits · ' + SPOTS.length
    + ' spots · 3 days · released ' + g.releasedCount,
    W / 2, 694, 19, '#d8f2e8', 'center', 800);
  // controls hint
  text(c, 'SPACE cast · K/R decide · P pause',
    1264, 694, 16, 'rgba(255,255,255,0.85)', 'right', 600);
  if (g.msgT > 0 && g.msg) {
    c.font = '800 23px ' + FONT;
    const wdt = Math.min(900, c.measureText(g.msg).width + 44);
    panel(c, W / 2 - wdt / 2, 628, wdt, 42, 'rgba(8,32,38,0.88)');
    text(c, g.msg, W / 2, 650, 23, '#fff8dc', 'center', 800);
  }
}

function spotBaitChips(c, g) {
  if (g.phase !== 'idle' && g.phase !== 'attract') return;
  SPOTS.forEach((s, i) => {
    const x = 352 + i * 196, y = 156;
    panel(c, x, y, 186, 52, g.spot === i ? 'rgba(20,92,64,0.92)' : 'rgba(8,32,38,0.72)');
    text(c, (i + 1) + ' ' + s.name, x + 93, y + 17, 17, '#fff', 'center', 800);
    text(c, s.en + ' · ' + s.depth, x + 93, y + 37, 14, '#bfe8d8', 'center', 600);
    g._buttons.push({ id: 'spot' + i, x, y, w: 186, h: 52 });
  });
  BAITS.forEach((b, i) => {
    const x = 964 + 0, y = 330 + i * 56;
    panel(c, x, y, 300, 48, g.bait === i ? 'rgba(20,92,64,0.92)' : 'rgba(8,32,38,0.72)');
    text(c, b.key + ' ' + b.name + (g.ownedBaits[i] ? '' : ' · ' + b.cost + '🪙'),
      x + 16, y + 16, 18, '#fff', 'left', 800);
    text(c, b.note, x + 16, y + 35, 14, '#bfe8d8', 'left', 600);
    g._buttons.push({ id: 'bait' + i, x, y, w: 300, h: 48 });
  });
}

function actionPanels(c, g) {
  if (g.phase === 'charge') {
    panel(c, 440, 556, 400, 74);
    text(c, 'CAST POWER — release SPACE!', W / 2, 578, 23, '#ffd75e', 'center', 900);
    bar(c, 470, 600, 340, 18, g.charge, g.charge > 0.8 ? '#ff8a5c' : '#4ade80');
    text(c, g.charge > 0.8 ? 'DEEP!' : g.charge < 0.3 ? 'shallows' : 'mid-lake', W / 2, 600 + 9, 16, '#08303a', 'center', 900);
  }
  if (g.phase === 'waiting') {
    panel(c, 470, 556, 340, 52);
    text(c, '…watch the bobber…', W / 2, 583, 24, '#eaf6f2', 'center', 800);
  }
  if (g.phase === 'bite') {
    panel(c, 440, 536, 400, 84, 'rgba(146,64,10,0.94)');
    text(c, '🎣 BITE! SPACE / CLICK!', W / 2, 578, 36, '#fff', 'center', 900);
  }
  if (g.phase === 'reel' && g.fish) {
    const f = g.fish;
    panel(c, 376, 500, 528, 116);
    text(c, f.run ? 'IT RUNS — RELEASE! (let go)' : 'HOLD to reel — RELEASE when it runs!',
      W / 2, 526, 25, f.run ? '#ffb09a' : '#ffd75e', 'center', 900);
    text(c, 'TENSION', 404, 560, 17, '#cfe8e0', 'left', 900);
    // tension track with yellow/red zones
    rr(c, 540, 550, 336, 20, 10); c.fillStyle = 'rgba(255,255,255,0.16)'; c.fill();
    rr(c, 540 + 336 * 0.62, 550, 336 * 0.20, 20, 4); c.fillStyle = 'rgba(255,190,60,0.55)'; c.fill();
    rr(c, 540 + 336 * 0.82, 550, 336 * 0.18, 20, 8); c.fillStyle = 'rgba(255,70,50,0.65)'; c.fill();
    bar(c, 540, 550, 336, 20, f.tension / 100, f.tension > 82 ? '#ff4a34' : f.tension > 62 ? '#ffb03c' : '#4ade80', 'rgba(0,0,0,0)');
    text(c, 'DISTANCE ' + Math.max(0, Math.round(f.dist)) + ' m', 404, 594, 17, '#cfe8e0', 'left', 800);
    bar(c, 540, 586, 336, 14, 1 - f.dist / 112, '#57c8e8');
    if (f.tension > 82) text(c, '⚠ LINE ABOUT TO SNAP!', W / 2, 474, 28, '#ff8a6b', 'center', 900);
  }
  if (g.phase === 'choice' && g.fish) {
    const f = g.fish, gain = releaseHungerGain(f);
    panel(c, 700, 196, 520, 240, 'rgba(8,36,44,0.92)');
    text(c, (f.sp.legendary ? '☠ ' : '') + f.sp.name.toUpperCase(), 960, 228, 34,
      f.sp.legendary ? '#ffb09a' : '#ffd75e', 'center', 900);
    text(c, f.sp.tag + ' · ' + f.kg.toFixed(1) + ' kg', 960, 258, 21, '#eaf6f2', 'center', 700);
    // KEEP button
    rr(c, 726, 282, 228, 86, 14); c.fillStyle = '#1d7a4c'; c.fill();
    c.strokeStyle = '#7be8ae'; c.lineWidth = 2.5; c.stroke();
    text(c, 'K · KEEP', 840, 308, 29, '#fff', 'center', 900);
    text(c, '+' + f.kg.toFixed(1) + ' kg · +' + f.coins + ' coins', 840, 342, 20, '#d8ffe8', 'center', 800);
    // RELEASE button
    rr(c, 966, 282, 228, 86, 14); c.fillStyle = '#a34d16'; c.fill();
    c.strokeStyle = '#ffc98a'; c.lineWidth = 2.5; c.stroke();
    text(c, 'R · RELEASE', 1080, 308, 29, '#fff', 'center', 900);
    text(c, 'hunger +' + gain + ' → next ×' + (1 + Math.min(100, g.hunger + gain) * HUNGER.sizePerPoint).toFixed(2),
      1080, 342, 17, '#ffe8d0', 'center', 800);
    text(c, g.hunger + gain >= HUNGER.legendaryAt
      ? '⚠ That wakes SI TUA (hunger ' + Math.min(100, g.hunger + gain) + ')…'
      : 'Basket ' + g.kgToday.toFixed(1) + ' / ' + g.basketCap + ' kg · target ' + DAYS[g.day - 1].target + ' kg',
      960, 402, 20, '#ffd9a8', 'center', 800);
    g._buttons.push({ id: 'keep', x: 726, y: 282, w: 228, h: 86 });
    g._buttons.push({ id: 'release', x: 966, y: 282, w: 228, h: 86 });
  }
}

function dayEndPanel(c, g) {
  c.fillStyle = 'rgba(6,20,28,0.45)'; c.fillRect(0, 0, W, H);
  panel(c, 300, 120, 680, 500, 'rgba(8,36,44,0.96)');
  const target = DAYS[g.day - 1].target;
  text(c, "DAY " + g.day + " — DAY'S WORTH", W / 2, 158, 38, '#ffd75e', 'center', 900);
  text(c, 'You ' + g.kgToday.toFixed(1) + ' / ' + target + ' kg ' + (g.kgToday >= target ? '✓ target beaten' : '✗ target missed')
    + '  ·  Pak Darma ' + g.rivalToday.toFixed(1) + ' kg  ·  🪙 ' + g.coins,
    W / 2, 196, 20, '#eaf6f2', 'center', 800);
  // catch ledger
  const rows = g.dayLog.slice(0, 7);
  if (!rows.length) text(c, 'No fish today. The lake keeps its secrets.', W / 2, 240, 21, '#cfe8e0', 'center');
  rows.forEach((e, i) => {
    const y = 234 + i * 30;
    text(c, e.name, 380, y, 21, '#fff', 'left', 700);
    text(c, e.kg.toFixed(1) + ' kg', 640, y, 21, '#cfe8e0', 'right', 700);
    text(c, e.act === 'KEEP' ? '+' + e.coins + ' coins' : 'thrown back hungry', 900, y, 20,
      e.act === 'KEEP' ? '#4ade80' : '#ffb35e', 'right', 800);
  });
  const rel = g.releasedToday[0];
  text(c, g.day < 3
    ? 'Tomorrow: lake hunger ' + g.tomorrowHunger + (rel ? ' · released ' + rel.name.toLowerCase() + ' returns +' + Math.round(rel.kg * 7) + '% bigger' : '')
    : 'Tomorrow: the final reckoning with Pak Darma.',
    W / 2, 462, 22, '#ffd9a8', 'center', 900);
  // shop
  UPGRADES.forEach((u, i) => {
    const x = 336 + i * 212, y = 488;
    const owned = g.ownedUpgrades[u.id];
    rr(c, x, y, 200, 78, 12);
    c.fillStyle = owned ? 'rgba(29,122,76,0.9)' : g.coins >= u.cost ? 'rgba(24,74,92,0.95)' : 'rgba(40,52,58,0.9)';
    c.fill(); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; c.stroke();
    text(c, (i + 1) + ' ' + u.name, x + 100, y + 20, 18, '#fff', 'center', 900);
    text(c, owned ? '✓ owned' : u.cost + ' coins', x + 100, y + 44, 18, owned ? '#b8ffd4' : '#ffe9b0', 'center', 800);
    g._buttons.push({ id: 'upgrade' + i, x, y, w: 200, h: 78 });
  });
  text(c, g.day < 3 ? 'ENTER / click → Day ' + (g.day + 1) : 'ENTER / click → final result',
    W / 2, 596, 24, '#ffd75e', 'center', 900);
  g._buttons.push({ id: 'next', x: 440, y: 576, w: 400, h: 44 });
}

function gameEndPanel(c, g) {
  c.fillStyle = 'rgba(6,20,28,0.5)'; c.fillRect(0, 0, W, H);
  panel(c, 300, 170, 680, 380, 'rgba(8,36,44,0.96)');
  const r = g.result || { win: false, totalTarget: 44 };
  text(c, r.win ? '🏆 YOU OUT-FISHED PAK DARMA!' : '🌅 PAK DARMA KEEPS THE LAKE', W / 2, 232, 37,
    r.win ? '#ffd75e' : '#ffb09a', 'center', 900);
  text(c, '3 days: you ' + g.kgTotal.toFixed(1) + ' kg · Pak Darma ' + g.rivalTotal.toFixed(1)
    + ' kg · target ' + r.totalTarget + ' kg', W / 2, 286, 24, '#eaf6f2', 'center', 800);
  text(c, 'Targets hit ' + g.targetsHit + ' / 3 · released ' + g.releasedCount
    + ' fish hungry · coins earned ' + g.coinsEarned, W / 2, 330, 22, '#cfe8e0', 'center', 700);
  text(c, r.win ? 'The lake bows. Si Tua watches from the deep, still hungry.'
    : 'Throw more back hungry tomorrow — a fed lake feeds you back.', W / 2, 382, 22, '#ffd9a8', 'center', 700);
  rr(c, 490, 432, 300, 62, 14); c.fillStyle = '#1d7a4c'; c.fill();
  text(c, 'ENTER · FISH AGAIN', W / 2, 464, 25, '#fff', 'center', 900);
  g._buttons.push({ id: 'restart', x: 490, y: 432, w: 300, h: 62 });
}

export function render(c, g) {
  g._buttons = [];
  scene(c, g);
  underwater(c, g);
  lotusAndPier(c, g);
  const { tipX, tipY } = boatAndFisher(c, g);

  // line + bobber / fish
  c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.6;
  if (g.phase === 'waiting' || g.phase === 'bite') {
    const bx = bobberX(g), by = WATER_Y + 8 + Math.sin(g.t * 3) * 3 + (g.phase === 'bite' ? 10 : 0);
    c.beginPath(); c.moveTo(tipX, tipY);
    c.quadraticCurveTo((tipX + bx) / 2, Math.min(tipY, by) + 70, bx, by); c.stroke();
    c.beginPath(); c.arc(bx, by, 11, 0, 7); c.fillStyle = '#e23b2e'; c.fill();
    c.beginPath(); c.arc(bx, by + 4, 11, 0, Math.PI); c.fillStyle = '#fff'; c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.6)';
    for (let i = 0; i < 3; i++) {
      c.beginPath(); c.ellipse(bx, by + 8, 22 + i * 20 + Math.sin(g.t * 4 + i) * 5, 6 + i * 4, 0, 0, 7); c.stroke();
    }
  } else if ((g.phase === 'reel' || g.phase === 'choice' || g.phase === 'attract') && g.fish) {
    const f = g.fish;
    const fx = g.phase === 'reel' ? fishX(g) : g.phase === 'choice' ? 562 : 848;
    const fy = g.phase === 'reel' && f.jump < 0.25 ? WATER_Y + 66
      : g.phase === 'attract' ? WATER_Y - 16 - f.jump * 72
      : WATER_Y - 40 - f.jump * 132;
    c.beginPath(); c.moveTo(tipX, tipY);
    c.quadraticCurveTo((tipX + fx) / 2, Math.min(tipY, fy) + 46, fx + 40, fy - 14); c.stroke();
    if (g.phase !== 'reel' || f.jump >= 0.25) {
      const len = Math.min(300, 128 + f.kg * 38);
      drawFish(c, f.sp, fx, fy, len, -0.42 + Math.sin(g.t * 3) * 0.12, 1, g.phase === 'reel' ? -1 : 1);
      if (f.sp.legendary) text(c, 'SI TUA BERMATA SATU — ' + f.kg.toFixed(1) + ' kg', fx, fy - len * 0.42, 26, '#ffb09a', 'center', 900);
    }
  } else if (g.phase === 'idle' || g.phase === 'charge') {
    c.beginPath(); c.moveTo(tipX, tipY);
    c.quadraticCurveTo(tipX + 60, tipY + 130, tipX + 44, tipY + 196); c.stroke();
    c.beginPath(); c.arc(tipX + 44, tipY + 202, 9, 0, 7); c.fillStyle = '#e23b2e'; c.fill();
  }
  // splash particles (positions relative to fish/bobber anchor)
  c.fillStyle = 'rgba(230,248,255,0.9)';
  for (const s of g.splash) {
    const ax = g.phase === 'reel' || g.phase === 'choice' ? fishX(g) : bobberX(g);
    c.beginPath(); c.arc(ax + s.x, WATER_Y + s.y, s.r, 0, 7); c.fill();
  }

  hud(c, g);
  spotBaitChips(c, g);
  actionPanels(c, g);

  if (g.phase === 'attract') {
    panel(c, 330, 216, 620, 102, 'rgba(8,36,44,0.88)');
    text(c, 'LAKE SEMBERANI', W / 2, 252, 46, '#fff', 'center', 900);
    text(c, '3 days · beat Pak Darma · beware Si Tua', W / 2, 290, 22, '#cfe8e0', 'center', 700);
    rr(c, 470, 330, 340, 56, 14); c.fillStyle = '#1d7a4c'; c.fill();
    text(c, '▶ ENTER / CLICK TO FISH', W / 2, 359, 25, '#fff', 'center', 900);
    g._buttons.push({ id: 'start', x: 470, y: 330, w: 340, h: 56 });
  }
  if (g.phase === 'dayEnd') dayEndPanel(c, g);
  if (g.phase === 'gameEnd') gameEndPanel(c, g);
  if (g.paused) {
    c.fillStyle = 'rgba(6,20,28,0.55)'; c.fillRect(0, 0, W, H);
    text(c, '⏸ PAUSED — P to resume', W / 2, 340, 44, '#fff', 'center', 900);
  }
}
