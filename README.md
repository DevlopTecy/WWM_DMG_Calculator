# WWM Build Lab (`WWM_DMG_Calculator`)

**Live Web App:** <https://devloptecy.github.io/WWM_DMG_Calculator/>

WWM Build Lab is a responsive, client-side damage calculator, rotation solver, gear optimizer, and Monte Carlo combat simulator for **Where Winds Meet**, covering Global (`BT17–BT19`) and CN Apex progression (`BT20–BT25`).

## Features

- **Exact Combat Formulas (`BT17–BT25`)**: Physical & Elemental Path ATK scaling, Enemy Defense floor, Penetration vs Resistance piecewise curves, Judgement Resistance divisors (`65%–180%`), Effective Precision/Crit/Affinity/Direct Crit rate caps, Clamped Crit (`1.35x–2.50x`) & Affinity (`1.20x–2.30x`) outcomes, Hawkwing 4pc Markov stack expectations, Divinecraft DoT ticks, Scripts, Food buffs, and Bow/Ring sets.
- **24 Martial Art Weapons & All Sets**: Bellstrike, Bamboocut, Stonesplit, and Silkbind arsenals with custom weapon & armor set sprites, Inner Way tier progressions (`T0–T6`), and pre-configured meta presets.
- **4 Focused Workspaces (`Moonlit Mist` Dusk & Dawn UI)**:
  - **Now**: Graduation ring (`S+`–`B`), rotation DPS breakdown, top stat/retune recommendations, overcap hatch indicators, Inner Ways/Condition drawers, and Direct Stat Overrides.
  - **Gear**: 8-slot build manager with affix roll-quality meters, live `+Δ DPS` candidate comparison, inline piece tuning, 6th Attunement editor, Retune pool advisor, and 1-click Auto-Optimize.
  - **Damage**: Category Sand-ramp breakdown, hit damage waterfall, skill-by-skill share table, and an interactive rotation timeline sequencer with passive Vitality regeneration modeling.
  - **Simulate**: Multi-thousand run Monte Carlo variance simulator with a 40-bin histogram, `P5 / P50 / P95` percentiles, and full `BT17–BT25` Breakthrough Caps table.
- **100% Client-Side & Shareable**: Zero backend required; saved profiles persist in browser `localStorage` and builds can be shared via compressed URL hashes (`#build=...`).

## Local Development

```bash
npm install
npm run dev
```

### Verification & Build

```bash
npm run typecheck
npm run test
npm run build
```

## License

Released under the [MIT License](LICENSE).
