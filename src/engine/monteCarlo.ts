import { calculateDamage, simulateRotation } from "./formulas"
import type { BuildConfig, EnemyBracketSpec, GearSetDef, InnerWayDef, MonteCarloSummary, MysticSkillDef, WeaponDef } from "./types"

function createRng(seed: number) {
  let state = seed >>> 0
  return () => {
    state += 0x6d2b79f5
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function runMonteCarloSimulation(
  cfg: BuildConfig,
  weapon: WeaponDef,
  enemy: EnemyBracketSpec,
  gearSets: GearSetDef[],
  innerWays: InnerWayDef[],
  weapons: WeaponDef[],
  mystics: MysticSkillDef[],
  runCount = 1000,
  seed = 133742,
): MonteCarloSummary {
  const dmg = calculateDamage(cfg, weapon, enemy, gearSets, innerWays)
  const rotation = simulateRotation(cfg, dmg, weapons, mystics)
  const durationSec = Math.max(1, rotation.totalDurationSec || 60)

  const hitsPerSkill = Math.max(1, Math.round(weapon.hitsPerSecond * 2))
  const totalHitsPerRun = Math.max(24, Math.round(weapon.hitsPerSecond * durationSec))

  // Compute ratio of rotation damage vs raw expected DPH per hit so variance matches rotation scale cleanly
  const expectedTotal = Math.max(1, rotation.totalDamage || dmg.dps * durationSec)
  const scalePerHit = expectedTotal / totalHitsPerRun / Math.max(1e-9, dmg.expectedDph)

  const minRollDamage = dmg.normalAvg * (dmg.abrasionHit / Math.max(1e-9, dmg.expectedDph))
  const normalDamage = dmg.normalAvg * scalePerHit
  const critDamage = dmg.critAvg * scalePerHit
  const affinityDamage = dmg.affinityHit * scalePerHit
  const abrasionDamage = dmg.abrasionHit * scalePerHit
  void hitsPerSkill
  void minRollDamage

  const pAff = dmg.probabilities.affinity
  const pCrit = pAff + dmg.probabilities.crit
  const pNorm = pCrit + dmg.probabilities.normal

  const dotFloorDamage = dmg.divinecraftDotDps * durationSec
  const rng = createRng(seed)

  const dpsSamples: number[] = []
  let totalAbrasionDmg = 0
  let totalNormalDmg = 0
  let totalCritDmg = 0
  let totalAffinityDmg = 0
  let sumDps = 0

  for (let r = 0; r < runCount; r++) {
    let runDmg = dotFloorDamage
    for (let h = 0; h < totalHitsPerRun; h++) {
      const u = rng()
      const spread = 0.92 + rng() * 0.16
      if (u < pAff) {
        const hit = affinityDamage * spread
        runDmg += hit
        totalAffinityDmg += hit
      } else if (u < pCrit) {
        const hit = critDamage * spread
        runDmg += hit
        totalCritDmg += hit
      } else if (u < pNorm) {
        const hit = normalDamage * spread
        runDmg += hit
        totalNormalDmg += hit
      } else {
        const hit = abrasionDamage * spread
        runDmg += hit
        totalAbrasionDmg += hit
      }
    }
    const runDps = runDmg / durationSec
    dpsSamples.push(runDps)
    sumDps += runDps
  }

  dpsSamples.sort((a, b) => a - b)
  const atPct = (q: number) => dpsSamples[Math.min(dpsSamples.length - 1, Math.max(0, Math.floor(dpsSamples.length * q)))]

  const minDps = dpsSamples[0] ?? 0
  const maxDps = dpsSamples[dpsSamples.length - 1] ?? 0
  const span = Math.max(1, maxDps - minDps)
  const numBins = 40
  const counts = Array.from({ length: numBins }, () => 0)
  for (const val of dpsSamples) {
    const idx = Math.min(numBins - 1, Math.floor(((val - minDps) / span) * numBins))
    counts[idx]++
  }

  const bins = counts.map((count, idx) => ({
    id: `bin-${idx}`,
    count,
    pct: (idx + 0.5) / numBins,
    midpoint: minDps + ((idx + 0.5) / numBins) * span,
  }))

  const grandBucket = Math.max(1e-9, totalAbrasionDmg + totalNormalDmg + totalCritDmg + totalAffinityDmg)

  return {
    runCount,
    durationSec,
    minDps,
    maxDps,
    meanDps: sumDps / Math.max(1, dpsSamples.length),
    p5Dps: atPct(0.05),
    p50Dps: atPct(0.5),
    p75Dps: atPct(0.75),
    p90Dps: atPct(0.9),
    p95Dps: atPct(0.95),
    p99Dps: atPct(0.99),
    bestDps: maxDps,
    bins,
    outcomeShares: {
      abrasionPct: (totalAbrasionDmg / grandBucket) * 100,
      normalPct: (totalNormalDmg / grandBucket) * 100,
      critPct: (totalCritDmg / grandBucket) * 100,
      affinityPct: (totalAffinityDmg / grandBucket) * 100,
    },
  }
}
