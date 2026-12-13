// Lake Semberani — simulation. Pure state + step(); rendering reads it,
// input writes intents into it. No DOM in here, so the same rules run in
// the browser, in screenshot staging and in headless tests.
import { SPECIES, BAITS, SPOTS, WEATHERS, DAYS, UPGRADES, HUNGER } from './data.js';

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newGame(seed = 1234567) {
  const g = {
    rng: mulberry(seed), seed,
    phase: 'attract',        // attract|idle|charge|waiting|bite|reel|choice|dayEnd|gameEnd
    paused: false, t: 0, msg: '', msgT: 0,
    day: 1, dayTime: DAYS[0].seconds, started: false,
    spot: 1, bait: 0, weather: 0, weatherT: 38,
    hunger: HUNGER.start, releasedCount: 0, releasedToday: [],
    kgToday: 0, kgTotal: 0, coins: 12, coinsEarned: 0,
    rivalToday: 0, rivalTotal: 0, targetsHit: 0,
    basketCap: 25, lineLevel: 0, ownedBaits: [true, true, false, false],
    ownedUpgrades: {}, log: [], dayLog: [],
    charge: 0, chargeDir: 1, castDist: 0,
    biteIn: 0, biteWindow: 0, shadow: 0, bobber: null,
    fish: null,          // {sp, kg, coins, dist, tension, redT, run, runT, stamina}
    lastChoice: null, splash: [], ripples: [],
    result: null, tomorrowHunger: null,
  };
  return g;
}

// The attract screen is a living demo lake: real HUD numbers, a fish in
// the air, three log lines — but the day timer does not run and ENTER
// deals a fresh day 1, so idling on the title can never cost the player.
export function stageAttract(g) {
  g.phase = 'attract'; g.day = 1; g.dayTime = 107; g.hunger = 46;
  g.kgToday = 6.4; g.rivalToday = 7.1; g.coins = 54; g.spot = 1; g.bait = 2;
  g.ownedBaits = [true, true, true, false]; g.weather = 0;
  g.log = [
    { name: 'Gabus', kg: 2.6, act: 'RELEASE', sp: SPECIES[10] },
    { name: 'Nila', kg: 1.2, act: 'KEEP', sp: SPECIES[3] },
    { name: 'Gurame', kg: 2.6, act: 'KEEP', sp: SPECIES[6] },
  ];
  g.fish = makeFish(g, SPECIES[10], 3.4);
  g.fish.dist = 0; g.fish.jump = 0.55;
  return g;
}

export function startRun(g) {
  const keepSeed = g.seed;
  Object.assign(g, newGame(keepSeed));
  g.phase = 'idle'; g.started = true;
  say(g, 'Day 1 — beat 8 kg before sunset. Pak Darma is already fishing!');
  return g;
}

export function say(g, text, secs = 3.2) { g.msg = text; g.msgT = secs; }

function makeFish(g, sp, kg) {
  return {
    sp, kg, coins: Math.max(1, Math.round(kg * sp.coin)),
    dist: 100, tension: 18, redT: 0, run: 0, runT: 0.8,
    stamina: 1, jump: 0, angle: 0,
  };
}

// Hunger is the whole game: a released fish fattens the lake, and the
// next fish drawn is multiplied by it. Si Tua only enters the pool at
// hunger >= 80, weighted harder the hungrier the lake gets.
export function drawFish(g) {
  const spot = SPOTS[g.spot], bait = BAITS[g.bait];
  if (g.hunger >= HUNGER.legendaryAt) {
    const p = 0.10 + (g.hunger - HUNGER.legendaryAt) * 0.012 + (g.spot === 2 ? 0.10 : 0);
    if (g.rng() < p) {
      const sp = SPECIES[SPECIES.length - 1];
      return makeFish(g, sp, round1(lerp(sp.kg[0], sp.kg[1], g.rng())));
    }
  }
  let total = 0; const weights = [];
  for (const sp of SPECIES) {
    if (sp.legendary) { weights.push(0); continue; }
    let w = sp.w;
    if (sp.spot === g.spot) w *= 2.6;
    if (sp.bait === g.bait) w *= 2.2;
    if (g.bait === 3 && sp.pull < 0.6) w *= 0.15;      // frog scares small fish
    if (g.hunger > 55 && sp.kg[1] > 2.5) w *= 1.8;     // hungry lake, bolder big fish
    weights.push(w); total += w;
  }
  let r = g.rng() * total, sp = SPECIES[0];
  for (let i = 0; i < SPECIES.length; i++) { r -= weights[i]; if (r <= 0) { sp = SPECIES[i]; break; } }
  const hungerMul = 1 + g.hunger * HUNGER.sizePerPoint;
  const castMul = 0.85 + g.castDist * 0.45;
  let kg = lerp(sp.kg[0], sp.kg[1], Math.pow(g.rng(), 1.35));
  kg *= hungerMul * bait.size * spot.size * castMul;
  kg = Math.min(kg, sp.kg[1] * 1.9);
  return makeFish(g, sp, Math.max(0.1, round1(kg)));
}

const lerp = (a, b, t) => a + (b - a) * t;
const round1 = (v) => Math.round(v * 10) / 10;

export function nextFishMul(g) { return 1 + g.hunger * HUNGER.sizePerPoint; }
export function releaseHungerGain(fish) { return Math.round(fish.kg * HUNGER.perKgReleased); }

// ---- player intents -------------------------------------------------
export function chooseSpot(g, i) {
  if (g.phase !== 'idle' && g.phase !== 'attract') return;
  g.spot = i; say(g, SPOTS[i].name + ' — ' + SPOTS[i].note);
}
export function chooseBait(g, i) {
  if (g.phase !== 'idle' && g.phase !== 'attract') return;
  if (!g.ownedBaits[i]) {
    if (g.coins >= BAITS[i].cost) {
      g.coins -= BAITS[i].cost; g.ownedBaits[i] = true;
      say(g, 'Bought ' + BAITS[i].name + ' for ' + BAITS[i].cost + ' coins!');
    } else { say(g, BAITS[i].name + ' costs ' + BAITS[i].cost + ' coins — keep more fish first.'); return; }
  }
  g.bait = i; say(g, 'Bait: ' + BAITS[i].name + ' (' + BAITS[i].note + ')');
}

export function pressAction(g) {           // SPACE / click down
  if (g.paused) return;
  if (g.phase === 'idle') { g.phase = 'charge'; g.charge = 0; g.chargeDir = 1; }
  else if (g.phase === 'bite') { hookFish(g); }
  else if (g.phase === 'waiting') { say(g, 'Too soon — you scared it off. Cast again.'); g.phase = 'idle'; g.shadow = 0; }
}
export function releaseAction(g) {         // SPACE / click up
  if (g.paused) return;
  if (g.phase === 'charge') {
    g.castDist = g.charge; g.phase = 'waiting'; g.shadow = 0;
    const rate = BAITS[g.bait].bite * SPOTS[g.spot].bite * WEATHERS[g.weather].bite
      * (1 + g.hunger / 160) * (0.8 + g.castDist * 0.5);
    g.biteIn = (2.6 + g.rng() * 3.4) / rate;
    say(g, g.castDist > 0.8 ? 'Long cast! Deep water…' : g.castDist < 0.3 ? 'Short cast, by the reeds.' : 'Nice cast. Watch the bobber…');
  }
}
function hookFish(g) {
  g.fish = drawFish(g); g.phase = 'reel';
  say(g, 'HOOKED! ' + (g.fish.sp.legendary ? 'IT IS SI TUA!' : 'Something ' + (g.fish.kg > 2.5 ? 'BIG' : 'lively') + ' — hold to reel, ease off when it runs!'), 2.6);
}

export function decide(g, keep) {
  if (g.phase !== 'choice' || !g.fish) return;
  const f = g.fish;
  if (keep) {
    if (g.kgToday + f.kg > g.basketCap) {
      say(g, 'Basket full (' + g.basketCap + ' kg)! Release it, or buy a bigger basket tonight.');
      return;
    }
    g.kgToday = round1(g.kgToday + f.kg); g.kgTotal = round1(g.kgTotal + f.kg);
    g.coins += f.coins; g.coinsEarned += f.coins;
    g.log.unshift({ name: f.sp.name, kg: f.kg, act: 'KEEP', sp: f.sp });
    g.dayLog.unshift({ name: f.sp.name, kg: f.kg, coins: f.coins, act: 'KEEP' });
    say(g, 'Kept: +' + f.kg.toFixed(1) + ' kg, +' + f.coins + ' coins. The lake stays calm… for now.');
  } else {
    const gain = releaseHungerGain(f);
    g.hunger = Math.min(100, g.hunger + gain);
    g.releasedCount++; g.releasedToday.unshift({ name: f.sp.name, kg: f.kg });
    g.log.unshift({ name: f.sp.name, kg: f.kg, act: 'RELEASE', sp: f.sp });
    g.dayLog.unshift({ name: f.sp.name, kg: f.kg, coins: 0, act: 'RELEASE' });
    say(g, 'Thrown back hungry! Lake hunger +' + gain + ' → ' + g.hunger
      + (g.hunger >= HUNGER.legendaryAt ? ' — SI TUA IS STIRRING…' : '. Next fish ×' + nextFishMul(g).toFixed(2)));
  }
  g.lastChoice = keep ? 'KEEP' : 'RELEASE';
  g.fish = null; g.phase = 'idle';
}

export function buyUpgrade(g, i) {
  if (g.phase !== 'dayEnd') return;
  const u = UPGRADES[i];
  if (g.ownedUpgrades[u.id]) { say(g, u.name + ' already yours.'); return; }
  if (g.coins < u.cost) { say(g, u.name + ' costs ' + u.cost + ' coins — you have ' + g.coins + '.'); return; }
  g.coins -= u.cost; g.ownedUpgrades[u.id] = true;
  if (u.id === 'line') g.lineLevel = 1;
  if (u.id === 'basket') g.basketCap += 18;
  if (u.id === 'frog') { g.ownedBaits[3] = true; }
  say(g, 'Bought ' + u.name + '!');
}

export function nextDay(g) {
  if (g.phase !== 'dayEnd') return;
  if (g.day >= 3) { finishRun(g); return; }
  g.day++; g.dayTime = DAYS[g.day - 1].seconds;
  g.hunger = Math.round(g.hunger * HUNGER.overnightKeep);
  g.kgToday = 0; g.rivalToday = 0; g.dayLog = []; g.releasedToday = [];
  g.weather = Math.floor(g.rng() * 3); g.phase = 'idle'; g.fish = null;
  say(g, 'Day ' + g.day + ' — target ' + DAYS[g.day - 1].target + ' kg. The lake wakes at hunger ' + g.hunger + '.');
}

function endDay(g) {
  const target = DAYS[g.day - 1].target;
  if (g.kgToday >= target) g.targetsHit++;
  g.tomorrowHunger = g.day < 3 ? Math.round(g.hunger * HUNGER.overnightKeep) : null;
  g.phase = 'dayEnd'; g.fish = null;
  say(g, g.kgToday >= target
    ? 'Sunset. Target beaten — ' + g.kgToday.toFixed(1) + ' / ' + target + ' kg!'
    : 'Sunset. ' + g.kgToday.toFixed(1) + ' / ' + target + ' kg — Pak Darma shakes his head.', 5);
}
function finishRun(g) {
  const totalTarget = DAYS.reduce((s, d) => s + d.target, 0);
  const win = g.kgTotal >= totalTarget && g.kgTotal > g.rivalTotal;
  g.result = { win, totalTarget };
  g.phase = 'gameEnd';
}

// ---- simulation step ------------------------------------------------
export function step(g, dt, input) {
  g.t += dt;
  if (g.msgT > 0) g.msgT -= dt;
  for (const s of g.splash) { s.y += s.vy * dt; s.vy += 900 * dt; s.x += s.vx * dt; s.life -= dt; }
  g.splash = g.splash.filter((s) => s.life > 0);
  for (const r of g.ripples) { r.r += 26 * dt; r.a -= dt * 0.5; }
  g.ripples = g.ripples.filter((r) => r.a > 0);
  if (g.paused) return;
  if (g.phase === 'attract' || g.phase === 'dayEnd' || g.phase === 'gameEnd') {
    if (g.fish) g.fish.jump = 0.5 + Math.sin(g.t * 1.6) * 0.28;
    return;
  }

  // the day burns down only once fishing has begun
  g.dayTime -= dt;
  g.rivalToday = round1(g.rivalToday + DAYS[g.day - 1].rivalRate * dt * (0.7 + g.rng() * 0.6));
  g.weatherT -= dt;
  if (g.weatherT <= 0) {
    g.weatherT = 34 + g.rng() * 22;
    g.weather = Math.floor(g.rng() * 3);
    say(g, 'Weather turns: ' + WEATHERS[g.weather].name + ' (' + WEATHERS[g.weather].en + ') — bite rate ×' + WEATHERS[g.weather].bite.toFixed(2));
  }
  if (g.dayTime <= 0) {
    g.rivalTotal = round1(g.rivalTotal + g.rivalToday);
    g.shadow = 0; g.charge = 0;
    endDay(g); return;
  }

  if (g.phase === 'charge') {
    g.charge += g.chargeDir * dt * 1.15;
    if (g.charge >= 1) { g.charge = 1; g.chargeDir = -1; }
    if (g.charge <= 0) { g.charge = 0; g.chargeDir = 1; }
  } else if (g.phase === 'waiting') {
    g.shadow = Math.min(1, g.shadow + dt / Math.max(0.4, g.biteIn));
    g.biteIn -= dt;
    if (g.rng() < dt * 2.2) g.ripples.push({ x: 0, y: 0, r: 6, a: 0.7, bobber: true });
    if (g.biteIn <= 0) { g.phase = 'bite'; g.biteWindow = 0.95; say(g, 'BITE! Press SPACE / click NOW!', 1.1); }
  } else if (g.phase === 'bite') {
    g.biteWindow -= dt;
    if (g.biteWindow <= 0) { g.phase = 'idle'; g.shadow = 0; say(g, 'It spat the hook. The lake laughs at you.'); }
  } else if (g.phase === 'reel' && g.fish) {
    stepReel(g, dt, input.held);
  } else if (g.phase === 'choice' && g.fish) {
    g.fish.jump = 0.5 + Math.sin(g.t * 2.2) * 0.3;
  }
}

function stepReel(g, dt, held) {
  const f = g.fish;
  f.runT -= dt;
  if (f.runT <= 0) {
    f.runT = 0.7 + g.rng() * 1.1;
    f.run = g.rng() < 0.42 + f.sp.pull * 0.18 ? 1 : 0;   // fish surges away
    if (f.run) splashAt(g, 14);
  }
  const pull = f.sp.pull * (0.7 + f.kg * 0.16);
  if (held) {
    f.dist -= dt * (f.run ? 4.5 : 15) * (1.25 - Math.min(0.6, pull * 0.3));
    f.tension += dt * (f.run ? 46 : 13) * pull * (g.lineLevel ? 0.65 : 1);
    f.stamina -= dt * 0.05;
  } else {
    f.tension -= dt * 34;
    if (f.run) f.dist += dt * 7 * pull;
    f.stamina -= dt * 0.012;
  }
  f.dist = Math.max(0, Math.min(112, f.dist));
  f.tension = Math.max(0, Math.min(100, f.tension));
  f.jump = f.dist < 26 ? Math.abs(Math.sin(g.t * 3.4)) * 0.9 : 0;
  if (f.tension > 82) {
    f.redT += dt;
    if (f.redT > (g.lineLevel ? 1.9 : 1.15)) {
      say(g, 'SNAP! The line broke — ' + f.sp.name + ' (' + f.kg.toFixed(1) + ' kg) escapes, and the lake gets hungrier.');
      g.hunger = Math.min(100, g.hunger + 4);
      g.fish = null; g.phase = 'idle'; return;
    }
  } else f.redT = Math.max(0, f.redT - dt * 2);
  if (f.dist >= 112) {
    say(g, 'It ran to the deep and shook free…'); g.fish = null; g.phase = 'idle'; return;
  }
  if (f.dist <= 0) {
    g.phase = 'choice'; f.jump = 0.6; splashAt(g, 26);
    say(g, 'Landed! ' + f.sp.name + ' — ' + f.kg.toFixed(1) + ' kg. Keep it, or throw it back hungry?', 6);
  }
}

export function splashAt(g, n, x = 0, y = 0) {
  for (let i = 0; i < n; i++) {
    g.splash.push({
      x, y, vx: (g.rng() - 0.5) * 260, vy: -120 - g.rng() * 260,
      r: 2 + g.rng() * 4, life: 0.5 + g.rng() * 0.5,
    });
  }
}
