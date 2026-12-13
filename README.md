# Emberfall Tactics — The Ashen Vale

[![make.fun](https://img.shields.io/badge/make.fun-best--turn--based--tactics--game-20261213--1600-orange)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600)

A complete turn-based tactics game in plain canvas JavaScript — no libraries,
no network, no assets. Lead five heroes across a river valley, use terrain
cover and high ground, and defeat Kargath the Ashen Warlord over three maps.

![Mid-battle: movement and attack ranges, turn order, damage forecast](screenshots/1-cover.jpg)

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` statically).

- **Click a hero** — blue tiles show movement range, red tiles show where
  they can strike after moving. Hover a reachable tile to preview the path.
- **Click a blue tile** to move, **click a red enemy** to attack. The side
  panel shows a damage forecast (hit %, damage, counterattack) before you commit.
- **Abilities [1]**: Knight Cleave, Archer Volley, Mage Fireball (burn),
  Cleric Mend, Rogue Backstab (stun) — each on a cooldown.
- **Tab** next hero · **Space/E** end turn · **Esc** cancel · **W** wait ·
  **M** mute · **R** restart map.
- **Terrain matters**: forest and ruins grant evade, hills give +1 range and
  +2 ATK, the river is impassable except at the bridge, rough ground slows you.
- **Win** by slaying the Ashen Warlord; **lose** if the party falls. Clear
  all three maps — Ember Ford and the Throne of Cinders hit harder.

The enemy AI scores every reachable tile and target: it prefers kills,
cover, high ground, and your squishy Cleric and Mage. The Warlord slams
the ground in embers when heroes crowd him.

## Layout

- `game/` — the playable game (`index.html` + `src/*.js`, all offline)
- `screenshots/` — real renders of the game, staged via `?shot=…&seed=7`
  (see `shots.json`)
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to
  `MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json`
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged

## License

MIT — see `LICENSE`.
