# Lake Semberani — Keep It or Throw It Back Hungry

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/fiqirealme52-max/lake-semberani/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/fiqirealme52-max/lake-semberani/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A fishing game about one decision. Every fish you land asks the same
question: **keep it** for kilos and coins toward today's target, or
**throw it back hungry** — the lake's hunger rises, the next fish comes
bigger and rarer, and at hunger 80 the one-eyed giant snakehead
**Si Tua Bermata Satu** starts circling your boat.

Three days on an Indonesian lake. Beat each day's kilo target before
sunset, out-fish your rival **Pak Darma**, spend coins at night on a
stronger line, a bigger basket and live-frog bait — and decide, fish by
fish, how hungry you dare to make the water.

## How to play

- **ENTER / click** — start the day
- **Hold + release SPACE (or mouse)** — charge and cast; longer casts
  reach deeper, bigger fish
- **SPACE / click at the BITE!** — hook it
- **Hold SPACE to reel, let go when it runs** — the tension meter's red
  zone snaps your line if you stay there
- **K** keep · **R** release (the panel shows exact kg, coins, hunger
  gain and the next-fish multiplier before you choose)
- **1 / 2 / 3** — fishing spot: Dermaga Bambu (Bamboo Pier, 2 m),
  Rawa Teratai (Lotus Swamp, 1 m), Tebing Dalam (Deep Cliff, 9 m)
- **Q / W / E / T** — bait: Earthworm, Corn & Bran, Small Shrimp
  (30 coins), Live Frog (80 coins)
- **P** — pause

## The hunger economy

- Keep: `+kg` toward the target (8 / 14 / 22 kg across the 3 days) and
  `+coins` at the species' rate.
- Release: lake hunger `+7 per kg` thrown back. Every hunger point
  multiplies the next fish's size by `+0.6%` (hunger 58 → next fish
  ×1.35), big species get bolder above hunger 55, and at hunger ≥ 80
  Si Tua (6–11 kg) enters the pool.
- Hunger carries overnight at 72% — tonight's mercy is tomorrow
  morning's monster. A released fish also returns bigger the next day.
- Weather turns during the day: Cerah (clear, bite ×1.00), Mendung
  (overcast, ×1.18), Hujan (rain, ×1.35).

## Content (counted from the code)

- **12 species** of Indonesian lake fish, each with its own body shape,
  colours, size range, coin rate, favourite spot/bait and reel-fight
  strength: sepat, betok, mujair, nila, tawes, lele, gurame, patin,
  baung, belida, gabus, and the legendary Si Tua Bermata Satu.
- **4 baits**, **3 spots**, **3 weathers**, **3 days** of 150 seconds,
  a rival whose kilos climb in real time, and a night shop with
  **3 upgrades** (Strong Line 40, Big Basket 50, Live Frog Bait 80).

Everything is drawn procedurally on one canvas — no external assets,
no network, works offline. Open `game/index.html` in a browser.

Screenshots: the keep/release dilemma mid-leap, a reel fight in the
tension meter's yellow zone, a rainy deep cast with Si Tua below the
boat, and the Day's Worth ledger with the night shop.
