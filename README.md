# The Narrowboat Garden

[![Bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/xeraaGH/narrowboat-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/xeraaGH/narrowboat-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Rosie lives on the narrowboat Wren, and her garden rides with her: ten planter boxes on the deck, sailing down the canal past six villages that each want different crops. A complete gardening game that plays offline in a desktop browser — plant, water, harvest, sell, sail on.

## What is in the game

- **10 planter boxes** on the boat deck, each with its own crop, growth stage, soil fertility, and watering state
- **7 crops** on different schedules: cress (1 day) to pumpkin (7 days), each with its own look at every stage
- **6 villages** — Willowford, Heronry, Millbridge, Cattlewash, Foxglove, Tinker's End — each with 3 standing market orders, deadlines, and a reputation that grows when you deliver
- **A 28-day season calendar** on screen, with a 3-day rain forecast and one featured crop paying double each week
- **Water that matters**: a 12-unit rain barrel, free rain, dipping the can in the canal, and crops that wilt after two dry days
- **Soil that carries between days**: harvests wear the soil down, compost (2 harvested crops → 1 sack) builds it back
- **Sunflowers summon bees**, and the bees hurry the boxes next to them
- **Ducks, aphids, and lock keepers**: ducks steal seedlings overnight, aphids find the tomatoes, and one lock keeper asks for tomatoes in toll
- **6 actions a day** — plant, water, harvest, sail, dip, compost — and a clean end-of-day that grows everything overnight
- Sounds made with WebAudio (no audio files), keyboard play (1–7 seeds, W water, H harvest, C compost, space ends the day)

## Run it

Serve `game/` with any static server and open `index.html` in desktop Chrome:

```sh
cd game && python3 -m http.server 8080
```

Or open `game/index.html` straight from disk. Screenshots: `?shot=cover`, `?shot=market`, `?shot=rain`, `?shot=season`.

## Layout

- `game/index.html` + `game/style.css` — the page and the palette
- `game/src/config.js` — crops, villages, season numbers
- `game/src/state.js` — the rules: growth, orders, sailing, events
- `game/src/render.js` — everything the player sees, plants included
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — WebAudio blips, no files
- `game/src/shots.js` — the four screenshot states
- `game/src/main.js` — boot
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes the dossier

Built for [Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200) on make.fun. Play it here with my referral link: https://make.fun?ref=mk5wvbzz
