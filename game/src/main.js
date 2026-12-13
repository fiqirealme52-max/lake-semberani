// Lake Semberani — boot, input wiring and screenshot staging.
// Keyboard and mouse both drive the same intents in world.js, so the
// wiring keydown -> intent -> step -> render is identical for players,
// for ?shot= staging and for the headless real-input test.
import {
  newGame, stageAttract, startRun, step, pressAction, releaseAction,
  decide, chooseSpot, chooseBait, buyUpgrade, nextDay, splashAt,
} from './world.js';
import { render, W, H } from './render.js';
import { SPECIES } from './data.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261213);
const g = newGame(seed);
stageAttract(g);

const input = { held: false };
let shotFrozen = false;

// ---- screenshot staging: real state, rendered by the normal path ----
function stageShot(n) {
  startRun(g);
  g.day = 2; g.dayTime = 107; g.weather = n === 3 ? 2 : 0;
  g.ownedBaits = [true, true, true, true];
  g.coins = 96; g.kgToday = 9.8; g.kgTotal = 17.8; g.rivalToday = 10.6; g.rivalTotal = 18.4;
  g.hunger = n === 3 ? 84 : 58; g.releasedCount = 4; g.spot = n === 3 ? 2 : 1; g.bait = n === 3 ? 3 : 2;
  g.log = [
    { name: 'Gabus', kg: 2.6, act: 'RELEASE', sp: SPECIES[10] },
    { name: 'Nila', kg: 1.2, act: 'KEEP', sp: SPECIES[3] },
    { name: 'Gurame', kg: 2.6, act: 'KEEP', sp: SPECIES[6] },
  ];
  g.dayLog = [
    { name: 'Gabus', kg: 3.1, coins: 112, act: 'KEEP' },
    { name: 'Patin', kg: 2.9, coins: 75, act: 'KEEP' },
    { name: 'Gabus', kg: 2.6, coins: 0, act: 'RELEASE' },
    { name: 'Gurame', kg: 2.6, coins: 88, act: 'KEEP' },
    { name: 'Nila', kg: 1.2, coins: 24, act: 'KEEP' },
    { name: 'Tawes', kg: 1.6, coins: 30, act: 'KEEP' },
  ];
  g.releasedToday = [{ name: 'Gabus', kg: 2.6 }];
  if (n === 1) {           // the dilemma, mid-leap
    g.phase = 'choice';
    g.fish = { sp: SPECIES[10], kg: 3.4, coins: 122, dist: 0, tension: 30, redT: 0, run: 0, runT: 1, stamina: 1, jump: 0.72 };
    g.msg = 'Landed! Gabus — 3.4 kg. Keep it, or throw it back hungry?'; g.msgT = 99;
  } else if (n === 2) {    // the fight
    g.phase = 'reel';
    g.fish = { sp: SPECIES[7], kg: 3.9, coins: 101, dist: 34, tension: 76, redT: 0, run: 0, runT: 1, stamina: 0.6, jump: 0.55 };
    splashAt(g, 30); g.msg = 'HOOKED! Something BIG — hold to reel, ease off when it runs!'; g.msgT = 99;
  } else if (n === 3) {    // cast into rain, Si Tua below
    g.phase = 'waiting'; g.castDist = 0.86; g.shadow = 0.45; g.biteIn = 2;
    g.msg = 'Long cast into the rain… something enormous is moving below.'; g.msgT = 99;
  } else if (n === 4) {    // day's worth + shop
    g.phase = 'dayEnd'; g.dayTime = 0; g.kgToday = 11.4; g.rivalToday = 10.6;
    g.hunger = 89; g.tomorrowHunger = 64; g.ownedUpgrades = { line: true }; g.lineLevel = 1;
    g.msg = ''; g.msgT = 0;
  }
  g.t = 12.5;              // fixed clock: clouds, birds, glitter all deterministic
  shotFrozen = true;
}
const shot = Number(params.get('shot') || 0);
if (shot >= 1 && shot <= 4) stageShot(shot);

// ---- input -----------------------------------------------------------
function primaryDown() {
  if (g.phase === 'attract') { startRun(g); return; }
  if (g.phase === 'dayEnd') { nextDay(g); return; }
  if (g.phase === 'gameEnd') { startRun(g); return; }
  input.held = true; pressAction(g);
}
function primaryUp() {
  input.held = false; releaseAction(g);
}

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if ([' ', 'arrowup', 'arrowdown'].includes(k)) e.preventDefault();
  if (e.repeat) return;
  if (k === 'p') { if (g.phase !== 'attract') g.paused = !g.paused; return; }
  if (g.paused) return;
  if (k === 'enter') {
    if (g.phase === 'attract' || g.phase === 'gameEnd') startRun(g);
    else if (g.phase === 'dayEnd') nextDay(g);
    else if (g.phase === 'idle') { input.held = true; pressAction(g); }
    return;
  }
  if (k === ' ') { primaryDown(); return; }
  if (k === 'k') decide(g, true);
  else if (k === 'r') decide(g, false);
  else if (k === '1' || k === '2' || k === '3') {
    if (g.phase === 'dayEnd') buyUpgrade(g, Number(k) - 1);
    else chooseSpot(g, Number(k) - 1);
  }
  else if (k === 'q') chooseBait(g, 0);
  else if (k === 'w') chooseBait(g, 1);
  else if (k === 'e') chooseBait(g, 2);
  else if (k === 't') chooseBait(g, 3);
});
addEventListener('keyup', (e) => {
  if (e.key === ' ') primaryUp();
});

function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
}
canvas.addEventListener('pointerdown', (e) => {
  const p = canvasPos(e);
  const btn = (g._buttons || []).find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (btn) {
    if (btn.id === 'keep') decide(g, true);
    else if (btn.id === 'release') decide(g, false);
    else if (btn.id.startsWith('spot')) chooseSpot(g, Number(btn.id.slice(4)));
    else if (btn.id.startsWith('bait')) chooseBait(g, Number(btn.id.slice(4)));
    else if (btn.id.startsWith('upgrade')) buyUpgrade(g, Number(btn.id.slice(7)));
    else if (btn.id === 'start' || btn.id === 'restart') startRun(g);
    else if (btn.id === 'next') nextDay(g);
    return;
  }
  primaryDown();
});
canvas.addEventListener('pointerup', () => primaryUp());
canvas.addEventListener('pointerleave', () => { input.held = false; });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// ---- loop -------------------------------------------------------------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shotFrozen) step(g, dt, input);
  render(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// debug handle for the real-input test (state read + timer fast-forward)
window.__semberani = { g, input, startRun: () => startRun(g) };
