// Lake Semberani — content tables. Every number shown in the HUD/README
// is read from here, so the census strip can never drift from the game.

export const SPECIES = [
  // id, name, latin-ish tag, kg range, coins per kg, rarity weight,
  // favourite spot index, favourite bait index, pull (reel fight), colours, body shape
  { id:'sepat',   name:'Sepat',      tag:'three-spot gourami', kg:[0.08,0.35], coin:14, w:16, spot:1, bait:0, pull:0.25, body:'#9db8c4', belly:'#e8f0e9', fin:'#5d7f8c', shape:'flat',  spots:3 },
  { id:'betok',   name:'Betok',      tag:'climbing perch',     kg:[0.10,0.45], coin:16, w:15, spot:1, bait:0, pull:0.35, body:'#7a8a5a', belly:'#d9dcb8', fin:'#4c5a38', shape:'flat',  spots:0 },
  { id:'mujair',  name:'Mujair',     tag:'mozambique tilapia', kg:[0.25,1.10], coin:18, w:15, spot:0, bait:1, pull:0.45, body:'#8a97a3', belly:'#dfe6ea', fin:'#5a6874', shape:'round', spots:0 },
  { id:'nila',    name:'Nila',       tag:'nile tilapia',       kg:[0.30,1.60], coin:20, w:14, spot:0, bait:1, pull:0.50, body:'#6f8f9e', belly:'#e6eef0', fin:'#d98a4a', shape:'round', spots:0 },
  { id:'tawes',   name:'Tawes',      tag:'silver barb',        kg:[0.30,1.80], coin:19, w:11, spot:0, bait:1, pull:0.55, body:'#c7cfc9', belly:'#f4f6ee', fin:'#e0a458', shape:'round', spots:0 },
  { id:'lele',    name:'Lele',       tag:'walking catfish',    kg:[0.40,2.40], coin:22, w:11, spot:1, bait:2, pull:0.65, body:'#4a4f57', belly:'#9aa0a3', fin:'#2e3238', shape:'eel',   spots:0 },
  { id:'gurame',  name:'Gurame',     tag:'giant gourami',      kg:[0.60,3.20], coin:34, w:7,  spot:1, bait:1, pull:0.60, body:'#a08b62', belly:'#e9dfc4', fin:'#6e5c3e', shape:'flat',  spots:0 },
  { id:'patin',   name:'Patin',      tag:'iridescent shark',   kg:[0.80,4.50], coin:26, w:7,  spot:2, bait:2, pull:0.80, body:'#7d93a8', belly:'#eef2f4', fin:'#4e657c', shape:'long',  spots:0 },
  { id:'baung',   name:'Baung',      tag:'bagrid catfish',     kg:[0.70,3.80], coin:30, w:6,  spot:2, bait:2, pull:0.85, body:'#6b5a44', belly:'#cfc0a4', fin:'#453826', shape:'eel',   spots:0 },
  { id:'belida',  name:'Belida',     tag:'featherback',        kg:[0.60,3.00], coin:38, w:4,  spot:2, bait:3, pull:0.70, body:'#b9c4c9', belly:'#f2f5f5', fin:'#7e939e', shape:'flat',  spots:1 },
  { id:'gabus',   name:'Gabus',      tag:'snakehead',          kg:[0.80,4.20], coin:36, w:6,  spot:1, bait:3, pull:0.95, body:'#55603e', belly:'#c9cfae', fin:'#39422a', shape:'long',  spots:0 },
  { id:'situa',   name:'Si Tua Bermata Satu', tag:'the one-eyed giant snakehead', kg:[6.0,11.0], coin:60, w:0, spot:2, bait:3, pull:1.60, body:'#3c4630', belly:'#a9b08a', fin:'#232b1a', shape:'long', spots:0, legendary:true },
];

export const BAITS = [
  { name:'Earthworm',      key:'Q', cost:0,  bite:1.00, size:1.00, note:'cacing tanah · all-round' },
  { name:'Corn & Bran',    key:'W', cost:0,  bite:1.15, size:0.92, note:'jagung + dedak · fast bites' },
  { name:'Small Shrimp',   key:'E', cost:30, bite:0.95, size:1.18, note:'udang kecil · bigger fish' },
  { name:'Live Frog',      key:'T', cost:80, bite:0.80, size:1.38, note:'kodok hidup · predators only' },
];

export const SPOTS = [
  { name:'Dermaga Bambu', en:'Bamboo Pier',  depth:'2 m',  bite:1.10, size:0.95, note:'tilapia & barb water' },
  { name:'Rawa Teratai',  en:'Lotus Swamp',  depth:'1 m',  bite:1.00, size:1.05, note:'gourami & snakehead reeds' },
  { name:'Tebing Dalam',  en:'Deep Cliff',   depth:'9 m',  bite:0.85, size:1.30, note:'catfish depths · Si Tua lives here' },
];

export const WEATHERS = [
  { name:'Cerah',   en:'Clear',    bite:1.00, sky:['#7ec8e8','#cfeef7'], dark:0.00 },
  { name:'Mendung', en:'Overcast', bite:1.18, sky:['#8fa5b2','#cfd8d4'], dark:0.18 },
  { name:'Hujan',   en:'Rain',     bite:1.35, sky:['#5d7484','#9db2b4'], dark:0.34 },
];

// Targets assume a cast cycle of ~10 s: day 1 is winnable keeping
// everything, day 3 is not — by then you must have fed the lake.
export const DAYS = [
  { target: 8,  seconds: 150, rivalRate: 0.045 },
  { target: 14, seconds: 150, rivalRate: 0.062 },
  { target: 22, seconds: 150, rivalRate: 0.082 },
];

export const UPGRADES = [
  { id:'line',   name:'Strong Line',  cost:40, note:'tension climbs 35% slower, red zone forgives longer' },
  { id:'basket', name:'Big Basket',   cost:50, note:'basket holds +18 kg a day' },
  { id:'frog',   name:'Live Frog Bait', cost:80, note:'unlock the predator bait (T) for good' },
];

export const HUNGER = {
  start: 20,          // lake hunger on day 1 morning
  perKgReleased: 7,   // hunger gained per kg thrown back
  overnightKeep: 0.72,// fraction of hunger that survives the night
  legendaryAt: 80,    // Si Tua stirs at or above this
  sizePerPoint: 0.006 // next-fish size multiplier per hunger point
};

export const fmtKg = (v) => v.toFixed(1) + ' kg';
export const fmtClock = (s) => {
  s = Math.max(0, Math.ceil(s));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};
