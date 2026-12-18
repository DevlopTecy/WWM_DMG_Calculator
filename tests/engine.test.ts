import { describe, expect, it } from "vitest"

import { INNER_WAYS } from "@/data/innerWays"
import { MYSTIC_SKILLS } from "@/data/mystics"
import { BUILD_PRESETS } from "@/data/presets"
import { GEAR_SETS } from "@/data/sets"
import { WEAPONS } from "@/data/weapons"
import {
  autoOptimizeBuild,
  buildOverrideFromResolved,
  calculateDamage,
  calculateHitProbabilities,
  computeExpectedHawkwingStacks,
  evaluateGearGraduation,
  evaluateMarginalUpgrades,
  getBreakthroughBaseline,
  penetrationMultiplier,
  resolveResistanceAdjustedRates,
  simulateRotation,
} from "@/engine/formulas"
import { runMonteCarloSimulation } from "@/engine/monteCarlo"

describe("Clean-Room WWM Damage Engine (MIT)", () => {
  it("provides accurate BT17-BT25 breakthrough baselines", () => {
    const bt17 = getBreakthroughBaseline("BT17")
    const bt19 = getBreakthroughBaseline("BT19")
    const bt22 = getBreakthroughBaseline("BT22")
    const bt25 = getBreakthroughBaseline("BT25")

    expect(bt17).toMatchObject({ soloLevel: 17, gearTier: 96, defense: 408, judgementResistancePct: 65 })
    expect(bt19).toMatchObject({ soloLevel: 19, gearTier: 100, defense: 500, judgementResistancePct: 85 })
    expect(bt22).toMatchObject({ soloLevel: 22, gearTier: 110, defense: 619, judgementResistancePct: 145, penDivisor: 1.15 })
    expect(bt25).toMatchObject({ soloLevel: 25, gearTier: 115, defense: 687, judgementResistancePct: 180, penDivisor: 1.3225 })
  })

  it("computes piecewise physical penetration multiplier accurately", () => {
    expect(penetrationMultiplier(0, 0)).toBeCloseTo(1.0, 6)
    expect(penetrationMultiplier(20, 0)).toBeCloseTo(1.1, 6)
    expect(penetrationMultiplier(0, 50)).toBeCloseTo(0.5, 6)
    expect(penetrationMultiplier(0, 100)).toBeCloseTo(0.2, 6)
  })

  it("clamps judgement resistance, direct crit, and hit outcome buckets to 1.0", () => {
    const rates = resolveResistanceAdjustedRates(140, 200, 35, 120, 15, 85)
    expect(rates.effectivePrecisionPct).toBe(100)
    expect(rates.cappedCritPct).toBe(80)
    expect(rates.cappedDirectCritPct).toBe(20)
    expect(rates.finalCritPct).toBe(100)
    expect(rates.cappedAffinityPct).toBe(40)
    expect(rates.finalAffinityPct).toBe(55)

    const probs = calculateHitProbabilities(rates.effectivePrecisionPct, rates.finalCritPct, rates.finalAffinityPct)
    expect(probs.affinity + probs.crit + probs.normal + probs.abrasion).toBeCloseTo(1, 6)
    expect(probs.critSqueezedPct).toBeCloseTo(55, 6)
  })

  it("bounds Hawkwing 4pc Markov stack expectations between 0 and 5", () => {
    expect(computeExpectedHawkwingStacks(0, 2.5)).toBe(0)
    const mid = computeExpectedHawkwingStacks(0.35, 2.5, 60)
    expect(mid).toBeGreaterThan(2.5)
    expect(mid).toBeLessThanOrEqual(5)
    const cap = computeExpectedHawkwingStacks(1.0, 2.5, 60)
    expect(cap).toBeGreaterThan(4.8)
    expect(cap).toBeLessThanOrEqual(5)
  })

  it("calculates positive DPS across all 5 meta presets and rotation schedules", () => {
    expect(WEAPONS.length).toBe(26)
    for (const preset of BUILD_PRESETS) {
      const weapon = WEAPONS.find(w => w.id === preset.config.weaponId)
      expect(weapon).toBeDefined()
      const enemy = getBreakthroughBaseline(preset.config.conditions.enemyBracket)
      const dmg = calculateDamage(preset.config, weapon!, enemy, GEAR_SETS, INNER_WAYS)
      const rot = simulateRotation(preset.config, dmg, WEAPONS, MYSTIC_SKILLS)
      const grad = evaluateGearGraduation(preset.config, enemy, weapon!, GEAR_SETS, INNER_WAYS, WEAPONS, MYSTIC_SKILLS)
      const marginal = evaluateMarginalUpgrades(preset.config, weapon!, enemy, GEAR_SETS, INNER_WAYS)

      expect(dmg.dps).toBeGreaterThan(1000)
      expect(rot.rotationDps).toBeGreaterThan(1000)
      expect(grad.graduationPct).toBeGreaterThan(0)
      expect(grad.graduationPct).toBeLessThanOrEqual(100)
      expect(marginal.length).toBe(11)
    }
  })

  it("runs monotonic auto-optimization and deterministic Monte Carlo simulation", () => {
    const preset = BUILD_PRESETS[0]
    const weapon = WEAPONS.find(w => w.id === preset.config.weaponId)!
    const enemy = getBreakthroughBaseline(preset.config.conditions.enemyBracket)
    const before = calculateDamage(preset.config, weapon, enemy, GEAR_SETS, INNER_WAYS)
    const optimized = autoOptimizeBuild(preset.config, weapon, enemy, GEAR_SETS, INNER_WAYS)
    const after = calculateDamage(optimized, weapon, enemy, GEAR_SETS, INNER_WAYS)

    expect(after.dps).toBeGreaterThanOrEqual(before.dps - 1e-6)

    const sim = runMonteCarloSimulation(preset.config, weapon, enemy, GEAR_SETS, INNER_WAYS, WEAPONS, MYSTIC_SKILLS, 500, 42)
    expect(sim.runCount).toBe(500)
    expect(sim.p5Dps).toBeLessThanOrEqual(sim.p50Dps)
    expect(sim.p50Dps).toBeLessThanOrEqual(sim.p95Dps)
    expect(sim.p95Dps).toBeLessThanOrEqual(sim.bestDps)
    expect(sim.bins.length).toBe(40)
  })

  it("preserves matching DPS when copying resolved stats into directOverride via buildOverrideFromResolved", () => {
    for (const preset of BUILD_PRESETS) {
      const weapon = WEAPONS.find(w => w.id === preset.config.weaponId)!
      const enemy = getBreakthroughBaseline(preset.config.conditions.enemyBracket)
      const dmg = calculateDamage(preset.config, weapon, enemy, GEAR_SETS, INNER_WAYS)

      const directOverride = buildOverrideFromResolved(
        dmg.resolved,
        weapon,
        preset.config.directOverride,
        preset.config.conditions,
      )
      expect(directOverride.enabled).toBe(true)

      const manualCfg = { ...preset.config, directOverride }
      const manualDmg = calculateDamage(manualCfg, weapon, enemy, GEAR_SETS, INNER_WAYS)
      expect(Math.abs(manualDmg.dps - dmg.dps) / dmg.dps).toBeLessThan(0.01)
    }
  })

  it("increases DPS predictably for path-specific, weapon-specific, and split formless directOverride fields", () => {
    const bellstrikePreset = BUILD_PRESETS.find(
      p => WEAPONS.find(w => w.id === p.config.weaponId)?.path === "bellstrike",
    )!
    const weapon = WEAPONS.find(w => w.id === bellstrikePreset.config.weaponId)!
    const enemy = getBreakthroughBaseline(bellstrikePreset.config.conditions.enemyBracket)
    const initialDmg = calculateDamage(bellstrikePreset.config, weapon, enemy, GEAR_SETS, INNER_WAYS)

    const baseOverride = buildOverrideFromResolved(
      initialDmg.resolved,
      weapon,
      bellstrikePreset.config.directOverride,
      bellstrikePreset.config.conditions.includeAttributeConversions,
    )
    // Ensure clean non-zero room below max so min/max increases are unambiguous
    baseOverride.bellstrikeMinAtk = 390
    baseOverride.bellstrikeMaxAtk = 830
    baseOverride.minFormlessAtk = 40
    baseOverride.maxFormlessAtk = 40

    const baseCfg = { ...bellstrikePreset.config, directOverride: baseOverride }
    const baseDmg = calculateDamage(baseCfg, weapon, enemy, GEAR_SETS, INNER_WAYS)

    const overrideCases: Array<{
      field:
        | "bellstrikeMinAtk"
        | "bellstrikeMaxAtk"
        | "bellstrikePenetration"
        | "bellstrikeDmgBoostPct"
        | "primaryWeaponDmgBoostPct"
        | "minFormlessAtk"
        | "maxFormlessAtk"
      delta: number
    }> = [
      { field: "bellstrikeMinAtk", delta: 100 },
      { field: "bellstrikeMaxAtk", delta: 150 },
      { field: "bellstrikePenetration", delta: 20 },
      { field: "bellstrikeDmgBoostPct", delta: 10 },
      { field: "primaryWeaponDmgBoostPct", delta: 10 },
      { field: "minFormlessAtk", delta: 100 },
      { field: "maxFormlessAtk", delta: 100 },
    ]

    for (const { field, delta } of overrideCases) {
      const editedOverride = {
        ...baseOverride,
        [field]: baseOverride[field] + delta,
      }
      const editedDmg = calculateDamage(
        { ...baseCfg, directOverride: editedOverride },
        weapon,
        enemy,
        GEAR_SETS,
        INNER_WAYS,
      )
      expect(editedDmg.dps, `Expected ${field} +${delta} to increase DPS`).toBeGreaterThan(baseDmg.dps)
    }

    // Verify split minFormlessAtk / maxFormlessAtk averages into resolved.formlessAtk
    const splitFormlessDmg = calculateDamage(
      {
        ...baseCfg,
        directOverride: {
          ...baseOverride,
          minFormlessAtk: 60,
          maxFormlessAtk: 140,
        },
      },
      weapon,
      enemy,
      GEAR_SETS,
      INNER_WAYS,
    )
    expect(splitFormlessDmg.resolved.formlessAtk).toBeCloseTo(100, 6)

    // Verify off-path override fields do not alter Bellstrike DPS
    const offPathDmg = calculateDamage(
      {
        ...baseCfg,
        directOverride: {
          ...baseOverride,
          stonesplitMinAtk: baseOverride.stonesplitMinAtk + 500,
          stonesplitMaxAtk: baseOverride.stonesplitMaxAtk + 500,
          stonesplitPenetration: baseOverride.stonesplitPenetration + 50,
          stonesplitDmgBoostPct: baseOverride.stonesplitDmgBoostPct + 50,
        },
      },
      weapon,
      enemy,
      GEAR_SETS,
      INNER_WAYS,
    )
    expect(offPathDmg.dps).toBeCloseTo(baseDmg.dps, 6)
  })
})
