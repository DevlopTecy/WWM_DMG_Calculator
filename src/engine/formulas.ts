import { ENEMY_BRACKET_BY_ID, TUNING_STAT_BY_KEY, tierAffixAnchor } from "@/data/catalog"
import { DEFAULT_DIRECT_OVERRIDE } from "@/data/presets"
import type {
  BuildConfig,
  CombatConditions,
  DamageResult,
  EnemyBracketSpec,
  EnemyLevelBracket,
  GearPiece,
  GearPieceAudit,
  GearSetDef,
  GearSlotId,
  GraduationSummary,
  HitProbabilities,
  InnerWayDef,
  MarginalUpgrade,
  MysticSkillDef,
  ResolvedCombatStats,
  RotationResult,
  RotationSkillResult,
  StatRecommendation,
  TuningLine,
  TuningStatKey,
  WeaponDef,
} from "./types"

export function getBreakthroughBaseline(bracket: EnemyLevelBracket): EnemyBracketSpec {
  return ENEMY_BRACKET_BY_ID[bracket] ?? ENEMY_BRACKET_BY_ID.BT19
}

export function penetrationMultiplier(penetration: number, resistance: number): number {
  const gap = resistance - penetration
  if (gap <= 0) return 1 - gap / 200
  if (gap <= 75) return 1 - gap / 100
  return 100 / (100 + 4 * gap)
}

export function clampPct(pct: number): number {
  return Math.min(100, Math.max(0, pct))
}

function soloWeaponSet2PVal(setId: string, soloLevel: number): number {
  const idx = Math.min(8, Math.max(0, soloLevel - 17))
  if (setId === "ivorybloom") return [9.0, 10.4, 10.4, 12.1, 12.1, 14.0, 14.0, 16.1, 16.1][idx]
  if (setId === "rainwhisper" || setId === "mistwillow") return [8.0, 9.3, 9.3, 10.8, 10.8, 12.4, 12.4, 14.3, 14.3][idx]
  if (setId === "hawkwing") return [4.5, 5.2, 5.2, 6.1, 6.1, 7.0, 7.0, 8.0, 8.0][idx]
  return [77.8, 90.6, 90.6, 105.6, 105.6, 121.4, 121.4, 139.6, 139.6][idx]
}

export function computeExpectedHawkwingStacks(
  affinityProb: number,
  hitsPerSecond: number,
  fightDurationSec = 60,
): number {
  const p = Math.min(1, Math.max(0, affinityProb))
  if (p <= 0 || hitsPerSecond <= 0) return 0
  if (p >= 0.9999) {
    const tRamp = 4 / hitsPerSecond
    if (fightDurationSec <= tRamp) return 2.5
    return (2.5 * tRamp + 5 * (fightDurationSec - tRamp)) / fightDurationSec
  }

  const hitInterval = 1 / Math.max(0.25, hitsPerSecond)
  const hitCount = Math.max(1, Math.round(fightDurationSec / hitInterval))
  type State = { stacks: number; expiresAt: number; prob: number }
  let active: State[] = []
  let inactive = 1
  let sumArea = 0

  for (let i = 0; i < hitCount; i++) {
    const t = i * hitInterval
    let expectedHere = 0
    const surviving: State[] = []
    for (const st of active) {
      if (st.expiresAt <= t) {
        inactive += st.prob
      } else {
        expectedHere += st.stacks * st.prob
        surviving.push(st)
      }
    }
    active = surviving
    sumArea += expectedHere * hitInterval

    const next: State[] = []
    const nextInactive = inactive * (1 - p)
    if (inactive * p > 1e-9) next.push({ stacks: 1, expiresAt: t + 5, prob: inactive * p })
    for (const st of active) {
      if (st.prob * (1 - p) > 1e-9) next.push({ stacks: st.stacks, expiresAt: st.expiresAt, prob: st.prob * (1 - p) })
      if (st.prob * p > 1e-9) {
        next.push({ stacks: Math.min(5, st.stacks + 1), expiresAt: t + 5, prob: st.prob * p })
      }
    }

    const mergedList: State[] = []
    for (const cand of next) {
      const match = mergedList.find(d => d.stacks === cand.stacks && Math.abs(d.expiresAt - cand.expiresAt) < 0.05)
      if (match) match.prob += cand.prob
      else mergedList.push({ ...cand })
    }
    active = mergedList
    inactive = nextInactive
  }

  return sumArea / (hitCount * hitInterval)
}

type MutableAcc = {
  agility: number
  power: number
  momentum: number
  minPhysAtk: number
  maxPhysAtk: number
  minPathAtk: number
  maxPathAtk: number
  offPathMinAtk: number
  formlessAtk: number
  rawPrecisionPct: number
  effectivePrecisionBonusPct: number
  rawCritPct: number
  effectiveCritBonusPct: number
  directCritPct: number
  rawAffinityPct: number
  effectiveAffinityBonusPct: number
  directAffinityPct: number
  critDmgBonusPct: number
  affinityDmgBonusPct: number
  abrasionDamageBonusPct: number
  physAtkPct: number
  pathAtkPct: number
  weaponDmgBoostPct: number
  innerWayDmgBoostPct: number
  chargedDmgBoostPct: number
  mysticDmgBoostPct: number
  bossDmgBoostPct: number
  physDmgBoostPct: number
  pathDmgBoostPct: number
  hpDmgBoostPct: number
  dotDmgBoostPct: number
  penetration: number
  attunementPhysPen: number
  formlessPenetration: number
  expectedHawkwingStacks: number
}

function emptyAcc(): MutableAcc {
  return {
    agility: 0,
    power: 0,
    momentum: 0,
    minPhysAtk: 0,
    maxPhysAtk: 0,
    minPathAtk: 0,
    maxPathAtk: 0,
    offPathMinAtk: 0,
    formlessAtk: 0,
    rawPrecisionPct: 0,
    effectivePrecisionBonusPct: 0,
    rawCritPct: 0,
    effectiveCritBonusPct: 0,
    directCritPct: 0,
    rawAffinityPct: 0,
    effectiveAffinityBonusPct: 0,
    directAffinityPct: 0,
    critDmgBonusPct: 0,
    affinityDmgBonusPct: 0,
    abrasionDamageBonusPct: 0,
    physAtkPct: 0,
    pathAtkPct: 0,
    weaponDmgBoostPct: 0,
    innerWayDmgBoostPct: 0,
    chargedDmgBoostPct: 0,
    mysticDmgBoostPct: 0,
    bossDmgBoostPct: 0,
    physDmgBoostPct: 0,
    pathDmgBoostPct: 0,
    hpDmgBoostPct: 0,
    dotDmgBoostPct: 0,
    penetration: 0,
    attunementPhysPen: 0,
    formlessPenetration: 0,
    expectedHawkwingStacks: 0,
  }
}

function applyTuningStat(acc: MutableAcc, stat: TuningStatKey, value: number) {
  switch (stat) {
    case "maxPhysAtk":
      acc.maxPhysAtk += value
      break
    case "minPhysAtk":
      acc.minPhysAtk += value
      break
    case "maxPathAtk":
      acc.maxPathAtk += value
      break
    case "minPathAtk":
      acc.minPathAtk += value
      break
    case "offPathMinAtk":
      acc.offPathMinAtk += value
      break
    case "formlessAtk":
      acc.formlessAtk += value
      break
    case "precisionRatePct":
      acc.rawPrecisionPct += value
      break
    case "critRatePct":
      acc.rawCritPct += value
      break
    case "affinityRatePct":
      acc.rawAffinityPct += value
      break
    case "critDmgBonusPct":
      acc.critDmgBonusPct += value
      break
    case "affinityDmgBonusPct":
      acc.affinityDmgBonusPct += value
      break
    case "penetration":
      acc.penetration += value
      break
    case "formlessPenetration":
      acc.formlessPenetration += value
      break
    case "weaponDmgBoostPct":
      acc.weaponDmgBoostPct += value
      break
    case "chargedDmgBoostPct":
      acc.chargedDmgBoostPct += value
      break
    case "mysticDmgBoostPct":
      acc.mysticDmgBoostPct += value
      break
    case "bossDmgBoostPct":
      acc.bossDmgBoostPct += value
      break
    case "agility":
      acc.agility += value
      break
    case "power":
      acc.power += value
      break
    case "momentum":
      acc.momentum += value
      break
  }
}

function isConditionalFourPieceMet(setDef: GearSetDef, cfg: BuildConfig): boolean {
  const desc = setDef.fourPieceEffect.toLowerCase()
  if (desc.includes("shield") && setDef.id !== "rainwhisper" && !cfg.conditions.hasHpShield) return false
  if ((desc.includes("control") || desc.includes("immobilize")) && !cfg.conditions.isTargetControlled) return false
  if (
    (desc.includes("exhaust") || desc.includes("qi")) &&
    setDef.id !== "jadeware" &&
    setDef.id !== "swallowcall" &&
    !cfg.conditions.isTargetExhausted
  ) {
    return false
  }
  return true
}

function applyGearSetBonuses(
  acc: MutableAcc,
  setDef: GearSetDef,
  pieceCount: number,
  cfg: BuildConfig,
  soloLevel: number,
) {
  if (pieceCount < 2) return
  const b = setDef.bonuses
  if (setDef.isWeaponAccessory) {
    if (!cfg.conditions.disableBaseSystemStats) {
      const val2p = soloWeaponSet2PVal(setDef.id, soloLevel)
      if (setDef.id === "ivorybloom") acc.rawCritPct += val2p
      else if (setDef.id === "rainwhisper" || setDef.id === "mistwillow") acc.rawPrecisionPct += val2p
      else if (setDef.id === "hawkwing") acc.rawAffinityPct += val2p
      else if (setDef.id === "jadeware" || setDef.id === "swift-gale" || setDef.id === "hanmang") acc.maxPhysAtk += val2p
      else if (setDef.id === "frostgleam") acc.critDmgBonusPct += 4
      else acc.minPhysAtk += val2p
    } else {
      acc.rawPrecisionPct += b.precisionRatePct ?? 0
      acc.rawCritPct += b.critRatePct ?? 0
      acc.rawAffinityPct += b.affinityRatePct ?? 0
      acc.minPhysAtk += b.minPhysAtkFlat ?? 0
      acc.maxPhysAtk += b.maxPhysAtkFlat ?? 0
    }
  }

  if (pieceCount < 4 || !isConditionalFourPieceMet(setDef, cfg)) return

  if (setDef.id === "rainwhisper") {
    acc.critDmgBonusPct += 10 + (cfg.conditions.hasHpShield ? 15 : 0)
  } else if (setDef.id === "ivorybloom") {
    acc.effectiveCritBonusPct += b.effectiveCritBonusPct ?? 0
    acc.critDmgBonusPct += b.critDmgPct ?? 0
  } else if (setDef.id === "jadeware") {
    acc.affinityDmgBonusPct += b.affinityDmgPct ?? 0
    if (cfg.conditions.isTargetExhausted || cfg.conditions.targetBelow40Qi || cfg.conditions.targetAbove60Qi) {
      acc.directAffinityPct += b.directAffinityRatePct ?? 0
    }
  } else if (setDef.id !== "hawkwing") {
    acc.critDmgBonusPct += b.critDmgPct ?? 0
    acc.affinityDmgBonusPct += b.affinityDmgPct ?? 0
    acc.physAtkPct += b.physAtkPct ?? 0
    acc.pathAtkPct += b.pathAtkPct ?? 0
    acc.weaponDmgBoostPct += (b.dmgBonusPct ?? 0) + (b.lightHeavyDmgPct ?? 0)
    acc.physDmgBoostPct += b.physDmgPct ?? 0
    acc.pathDmgBoostPct += b.pathDmgPct ?? 0
    acc.hpDmgBoostPct += b.hpDmgPct ?? 0
    acc.bossDmgBoostPct += b.bossDmgPct ?? 0
    acc.penetration += b.penetrationFlat ?? 0
  }
}

export function resolveResistanceAdjustedRates(
  rawPrecisionPct: number,
  rawCritPct: number,
  directCritPct: number,
  rawAffinityPct: number,
  directAffinityPct: number,
  judgementResistancePct: number,
  effectivePrecisionBonusPct = 0,
  effectiveCritBonusPct = 0,
  effectiveAffinityBonusPct = 0,
) {
  const judgeFactor = 1 + Math.max(0, judgementResistancePct) / 100
  const uncappedPrecisionPct = (rawPrecisionPct - 65) / judgeFactor + 65 + effectivePrecisionBonusPct
  const effectivePrecisionPct = Math.min(100, Math.max(5, uncappedPrecisionPct))
  const cappedCritPct = Math.min(80, Math.max(0, rawCritPct / judgeFactor + effectiveCritBonusPct))
  const cappedDirectCritPct = Math.min(20, Math.max(0, directCritPct))
  const finalCritPct = Math.min(100, cappedCritPct + cappedDirectCritPct)
  const cappedAffinityPct = Math.min(40, Math.max(0, rawAffinityPct / judgeFactor + effectiveAffinityBonusPct))
  const finalAffinityPct = Math.min(100, Math.max(0, cappedAffinityPct + Math.max(0, directAffinityPct)))

  return {
    uncappedPrecisionPct,
    effectivePrecisionPct,
    cappedCritPct,
    finalCritPct,
    cappedAffinityPct,
    finalAffinityPct,
    cappedDirectCritPct,
  }
}

export function computeConditionBuffAddons(conditions?: CombatConditions): {
  dcHpDmgPct: number
  scCritDmgPct: number
  scAffDmgPct: number
  scAttrDmgPct: number
  scMysticDmgPct: number
} {
  if (!conditions) {
    return { dcHpDmgPct: 0, scCritDmgPct: 0, scAffDmgPct: 0, scAttrDmgPct: 0, scMysticDmgPct: 0 }
  }
  let dcHpDmgPct = 0
  if (["fire", "fireWater", "firePoison"].includes(conditions.divinecraft)) dcHpDmgPct = 1.5
  else if (["waterFire", "poisonFire"].includes(conditions.divinecraft)) dcHpDmgPct = 1.4
  else if (["waterPoison", "poisonWater"].includes(conditions.divinecraft)) dcHpDmgPct = 1.0

  let scCritDmgPct = 0
  let scAffDmgPct = 0
  let scAttrDmgPct = 0
  let scMysticDmgPct = 0
  switch (conditions.script) {
    case "wraithstrike":
      if (conditions.targetBelow40Qi) scCritDmgPct = 10
      break
    case "voidrot":
      if (conditions.targetBelow40Qi) scAffDmgPct = 10
      break
    case "convergence":
      if (conditions.targetAbove60Qi) scAttrDmgPct = 15
      break
    case "opportunity":
      if (conditions.targetBelow40Hp) scCritDmgPct = 10
      break
    case "detachment":
      if (conditions.targetBelow40Hp) scAffDmgPct = 10
      break
    case "insight":
      if (conditions.targetAbove60Hp) scMysticDmgPct = 15
      break
    case "waveborn":
      scCritDmgPct = 10
      break
    case "clearfall":
      scAffDmgPct = 10
      break
    case "voidsky":
      scCritDmgPct = 7
      break
    case "soullink":
      scAffDmgPct = 7
      break
    case "clarity":
      if (conditions.useMedicine) scCritDmgPct = 20
      break
    case "honedBlade":
      if (conditions.useMedicine) scAffDmgPct = 20
      break
    case "dusting":
      if (conditions.useMedicine) scMysticDmgPct = 20
      break
    case "purewrath":
      scMysticDmgPct = 8
      break
    case "none":
      break
  }
  return { dcHpDmgPct, scCritDmgPct, scAffDmgPct, scAttrDmgPct, scMysticDmgPct }
}

export function buildOverrideFromResolved(
  resolved: ResolvedCombatStats,
  weapon: WeaponDef,
  current: BuildConfig["directOverride"],
  conditionsOrIncludeAttr: boolean | CombatConditions = false,
): BuildConfig["directOverride"] {
  const conditions = typeof conditionsOrIncludeAttr === "object" ? conditionsOrIncludeAttr : undefined
  const includeAttrConversions =
    typeof conditionsOrIncludeAttr === "boolean" ? conditionsOrIncludeAttr : conditionsOrIncludeAttr.includeAttributeConversions
  const addons = computeConditionBuffAddons(conditions)

  const r = (n: number, d = 1) => Number(n.toFixed(d))
  // Subtract attribute conversion bonuses if conditions.includeAttributeConversions is active so Eff values match 1:1
  const convMinPhys = includeAttrConversions ? resolved.agility * 0.9 + resolved.power * 0.22 : 0
  const convMaxPhys = includeAttrConversions ? resolved.momentum * 0.9 + resolved.power * 1.36 : 0
  const convCrit = includeAttrConversions ? resolved.agility * 0.076 : 0
  const convAff = includeAttrConversions ? resolved.momentum * 0.038 : 0

  const physScale = Math.max(0.1, 1 + resolved.physicalAttackBonusPct / 100)
  const pathScale = Math.max(0.1, 1 + resolved.pathAttackBonusPct / 100)

  const baseMinPhys = Math.max(0, resolved.minPhysAtk / physScale - convMinPhys)
  const baseMaxPhys = Math.max(0, resolved.maxPhysAtk / physScale - convMaxPhys)
  const baseMinPath = Math.max(0, resolved.minPathAtk / pathScale)
  const baseMaxPath = Math.max(0, resolved.maxPathAtk / pathScale)
  const baseCritDmg = Math.max(0, resolved.critDmgBonusPct - addons.scCritDmgPct)
  const baseAffDmg = Math.max(0, resolved.affinityDmgBonusPct - addons.scAffDmgPct)
  const baseMysticDmg = Math.max(0, resolved.mysticDmgBoostPct - addons.scMysticDmgPct)
  const basePathDmg = Math.max(0, resolved.pathDmgBoostPct - addons.scAttrDmgPct)
  const baseHpDmg = Math.max(0, resolved.hpDmgBoostPct - addons.dcHpDmgPct)

  const pathMinKey = `${weapon.path}MinAtk` as const
  const pathMaxKey = `${weapon.path}MaxAtk` as const
  const pathPenKey = `${weapon.path}Penetration` as const
  const pathDmgKey = `${weapon.path}DmgBoostPct` as const

  return {
    ...current,
    enabled: true,
    agility: r(resolved.agility, 1),
    power: r(resolved.power, 1),
    momentum: r(resolved.momentum, 1),
    minPhysAtk: r(baseMinPhys, 1),
    maxPhysAtk: r(baseMaxPhys, 1),
    minPathAtk: r(baseMinPath, 1),
    maxPathAtk: r(baseMaxPath, 1),
    offPathMinAtk: r(resolved.offPathMinAtk, 1),
    formlessAtk: r(resolved.formlessAtk, 1),
    minFormlessAtk: r(resolved.formlessAtk, 1),
    maxFormlessAtk: r(resolved.formlessAtk, 1),
    bellstrikeMinAtk: 0,
    bellstrikeMaxAtk: 0,
    stonesplitMinAtk: 0,
    stonesplitMaxAtk: 0,
    silkbindMinAtk: 0,
    silkbindMaxAtk: 0,
    bamboocutMinAtk: 0,
    bamboocutMaxAtk: 0,
    [pathMinKey]: r(baseMinPath, 1),
    [pathMaxKey]: r(baseMaxPath, 1),
    precisionRatePct: r(resolved.rawPrecisionPct, 1),
    critRatePct: r(Math.max(0, resolved.rawCritPct - convCrit), 2),
    directCritRatePct: r(resolved.directCritPct, 2),
    affinityRatePct: r(Math.max(0, resolved.rawAffinityPct - convAff), 2),
    directAffinityRatePct: r(resolved.directAffinityPct, 2),
    critDmgBonusPct: r(baseCritDmg, 1),
    affinityDmgBonusPct: r(baseAffDmg, 1),
    weaponDmgBoostPct: r(resolved.weaponDmgBoostPct, 2),
    primaryWeaponDmgBoostPct: 0,
    secondaryWeaponDmgBoostPct: 0,
    chargedDmgBoostPct: r(resolved.chargedDmgBoostPct, 2),
    mysticDmgBoostPct: r(baseMysticDmg, 2),
    bossDmgBoostPct: r(resolved.bossDmgBoostPct, 2),
    penetration: r(resolved.penetration, 1),
    bellstrikePenetration: 0,
    stonesplitPenetration: 0,
    silkbindPenetration: 0,
    bamboocutPenetration: 0,
    [pathPenKey]: r(resolved.penetration, 1),
    effectivePrecisionBonusPct: r(resolved.effectivePrecisionBonusPct, 1),
    effectiveCritBonusPct: r(resolved.effectiveCritBonusPct, 1),
    effectiveAffinityBonusPct: r(resolved.effectiveAffinityBonusPct, 1),
    abrasionDamageBonusPct: r(resolved.abrasionDamageBonusPct, 1),
    physicalAttackBonusPct: r(resolved.physicalAttackBonusPct, 2),
    pathAttackBonusPct: r(resolved.pathAttackBonusPct, 2),
    physDmgBoostPct: r(resolved.physDmgBoostPct, 2),
    pathDmgBoostPct: r(basePathDmg, 2),
    bellstrikeDmgBoostPct: 0,
    stonesplitDmgBoostPct: 0,
    silkbindDmgBoostPct: 0,
    bamboocutDmgBoostPct: 0,
    [pathDmgKey]: r(basePathDmg, 2),
    hpDmgBoostPct: r(baseHpDmg, 2),
    dotDmgBoostPct: r(resolved.dotDmgBoostPct, 2),
    formlessPenetration: r(resolved.formlessPenetration, 1),
  }
}

export function resolveCombatStats(
  cfg: BuildConfig,
  weapon: WeaponDef,
  gearSets: GearSetDef[],
  innerWays: InnerWayDef[],
): ResolvedCombatStats {
  const bt = getBreakthroughBaseline(cfg.conditions.enemyBracket)
  const soloLevel = bt.soloLevel
  const judgeRes = bt.judgementResistancePct

  let dcHpDmgPct = 0
  if (["fire", "fireWater", "firePoison"].includes(cfg.conditions.divinecraft)) dcHpDmgPct = 1.5
  else if (["waterFire", "poisonFire"].includes(cfg.conditions.divinecraft)) dcHpDmgPct = 1.4
  else if (["waterPoison", "poisonWater"].includes(cfg.conditions.divinecraft)) dcHpDmgPct = 1.0

  let scCritDmgPct = 0
  let scAffDmgPct = 0
  let scAttrDmgPct = 0
  let scMysticDmgPct = 0
  switch (cfg.conditions.script) {
    case "wraithstrike":
      if (cfg.conditions.targetBelow40Qi) scCritDmgPct = 10
      break
    case "voidrot":
      if (cfg.conditions.targetBelow40Qi) scAffDmgPct = 10
      break
    case "convergence":
      if (cfg.conditions.targetAbove60Qi) scAttrDmgPct = 15
      break
    case "opportunity":
      if (cfg.conditions.targetBelow40Hp) scCritDmgPct = 10
      break
    case "detachment":
      if (cfg.conditions.targetBelow40Hp) scAffDmgPct = 10
      break
    case "insight":
      if (cfg.conditions.targetAbove60Hp) scMysticDmgPct = 15
      break
    case "waveborn":
      scCritDmgPct = 10
      break
    case "clearfall":
      scAffDmgPct = 10
      break
    case "voidsky":
      scCritDmgPct = 7
      break
    case "soullink":
      scAffDmgPct = 7
      break
    case "clarity":
      if (cfg.conditions.useMedicine) scCritDmgPct = 20
      break
    case "honedBlade":
      if (cfg.conditions.useMedicine) scAffDmgPct = 20
      break
    case "dusting":
      if (cfg.conditions.useMedicine) scMysticDmgPct = 20
      break
    case "purewrath":
      scMysticDmgPct = 8
      break
    case "none":
      break
  }

  const acc = emptyAcc()

  if (cfg.directOverride.enabled) {
    const ov = cfg.directOverride
    const pathMinKey = `${weapon.path}MinAtk` as const
    const pathMaxKey = `${weapon.path}MaxAtk` as const
    const pathPenKey = `${weapon.path}Penetration` as const
    const pathDmgKey = `${weapon.path}DmgBoostPct` as const

    const ovPathMin = ov[pathMinKey] ?? 0
    const ovPathMax = ov[pathMaxKey] ?? 0
    const ovPathPen = ov[pathPenKey] ?? 0
    const ovPathDmg = ov[pathDmgKey] ?? 0
    const flMin = ov.minFormlessAtk ?? ov.formlessAtk
    const flMax = ov.maxFormlessAtk ?? ov.formlessAtk

    acc.agility = ov.agility
    acc.power = ov.power
    acc.momentum = ov.momentum
    acc.minPhysAtk = ov.minPhysAtk
    acc.maxPhysAtk = ov.maxPhysAtk
    acc.minPathAtk = ovPathMin > 0 ? ovPathMin : ov.minPathAtk
    acc.maxPathAtk = ovPathMax > 0 ? ovPathMax : ov.maxPathAtk
    acc.offPathMinAtk = ov.offPathMinAtk
    acc.formlessAtk = flMin > 0 || flMax > 0 ? (flMin + flMax) / 2 : ov.formlessAtk
    acc.rawPrecisionPct = ov.precisionRatePct
    acc.effectivePrecisionBonusPct = ov.effectivePrecisionBonusPct
    acc.rawCritPct = ov.critRatePct
    acc.effectiveCritBonusPct = ov.effectiveCritBonusPct
    acc.directCritPct = ov.directCritRatePct
    acc.rawAffinityPct = ov.affinityRatePct
    acc.effectiveAffinityBonusPct = ov.effectiveAffinityBonusPct
    acc.directAffinityPct = ov.directAffinityRatePct
    acc.critDmgBonusPct = ov.critDmgBonusPct + scCritDmgPct
    acc.affinityDmgBonusPct = ov.affinityDmgBonusPct + scAffDmgPct
    acc.abrasionDamageBonusPct = ov.abrasionDamageBonusPct
    acc.physAtkPct = ov.physicalAttackBonusPct
    acc.pathAtkPct = ov.pathAttackBonusPct
    acc.weaponDmgBoostPct = ov.weaponDmgBoostPct + (ov.primaryWeaponDmgBoostPct ?? 0)
    acc.chargedDmgBoostPct = ov.chargedDmgBoostPct
    acc.mysticDmgBoostPct = ov.mysticDmgBoostPct + scMysticDmgPct
    acc.bossDmgBoostPct = ov.bossDmgBoostPct
    acc.physDmgBoostPct = ov.physDmgBoostPct
    acc.pathDmgBoostPct = (ovPathDmg > 0 ? ovPathDmg : ov.pathDmgBoostPct) + scAttrDmgPct
    acc.hpDmgBoostPct = ov.hpDmgBoostPct + dcHpDmgPct
    acc.dotDmgBoostPct = ov.dotDmgBoostPct ?? 0
    acc.penetration = ovPathPen > 0 ? ovPathPen : ov.penetration
    acc.formlessPenetration = ov.formlessPenetration

    if (cfg.conditions.includeAttributeConversions) {
      acc.minPhysAtk += acc.agility * 0.9 + acc.power * 0.22
      acc.maxPhysAtk += acc.momentum * 0.9 + acc.power * 1.36
      acc.rawCritPct += acc.agility * 0.076
      acc.rawAffinityPct += acc.momentum * 0.038
    }
    const physScale = 1 + acc.physAtkPct / 100
    const pathScale = 1 + acc.pathAtkPct / 100
    acc.minPhysAtk = Math.max(0, acc.minPhysAtk * physScale)
    acc.maxPhysAtk = Math.max(0, acc.maxPhysAtk * physScale)
    acc.minPathAtk = Math.max(0, acc.minPathAtk * pathScale)
    acc.maxPathAtk = Math.max(0, acc.maxPathAtk * pathScale)

    const rates = resolveResistanceAdjustedRates(
      acc.rawPrecisionPct,
      acc.rawCritPct,
      acc.directCritPct,
      acc.rawAffinityPct,
      acc.directAffinityPct,
      judgeRes,
      acc.effectivePrecisionBonusPct,
      acc.effectiveCritBonusPct,
      acc.effectiveAffinityBonusPct,
    )

    return {
      ...acc,
      offPathMinAtk: Math.max(0, acc.offPathMinAtk),
      formlessAtk: Math.max(0, acc.formlessAtk),
      rawPrecisionPct: Math.max(0, acc.rawPrecisionPct),
      uncappedPrecisionPct: rates.uncappedPrecisionPct,
      effectivePrecisionPct: rates.effectivePrecisionPct,
      rawCritPct: Math.max(0, acc.rawCritPct),
      cappedCritPct: rates.cappedCritPct,
      directCritPct: Math.max(0, acc.directCritPct),
      finalCritPct: rates.finalCritPct,
      rawAffinityPct: Math.max(0, acc.rawAffinityPct),
      cappedAffinityPct: rates.cappedAffinityPct,
      directAffinityPct: Math.max(0, acc.directAffinityPct),
      finalAffinityPct: rates.finalAffinityPct,
      physicalAttackBonusPct: acc.physAtkPct,
      pathAttackBonusPct: acc.pathAtkPct,
      activeWeaponSetName: "Direct Override",
      activeArmorSetName: "Direct Override",
      activeWeaponSetCount: 4,
      activeArmorSetCount: 4,
    }
  }

  if (!cfg.conditions.disableBaseSystemStats) {
    const idx = Math.min(8, Math.max(0, soloLevel - 17))
    const kEnhMin = [240, 258, 276, 294, 312, 330, 348, 370, 392]
    const kEnhMax = [480, 516, 552, 588, 624, 660, 696, 738, 780]
    const kTalAttr = [19, 23, 27, 30, 34, 37, 41, 42, 46]
    const kTalMin = [105.6, 105.6, 118.8, 118.8, 132.0, 145.2, 145.2, 158.4, 158.4]
    const kTalMax = [105.6, 105.6, 118.8, 118.8, 132.0, 158.4, 158.4, 184.8, 184.8]
    const kTalVoid = [13.2, 26.4, 39.6, 52.8, 66.0, 66.0, 85.8, 85.8, 105.6]
    const kTalPrec = [16.5, 16.5, 16.5, 18.0, 18.0, 19.5, 19.5, 21.0, 21.0]
    const kTalCrit = [24.0, 24.0, 24.0, 24.0, 24.0, 24.0, 24.0, 28.0, 28.0]
    const kTalAff = [12.0, 12.0, 12.0, 12.0, 12.0, 12.0, 12.0, 14.0, 14.0]
    const kArsMin = [131, 148, 148, 165, 165, 186, 186, 211, 211]
    const kArsMax = [263, 297, 297, 331, 331, 373, 373, 423, 423]
    const kRingPrec = [4.0, 4.7, 4.7, 5.4, 5.4, 6.2, 6.2, 7.2, 7.2]
    const kRingCrit = [4.5, 5.2, 5.2, 6.1, 6.1, 7.0, 7.0, 8.0, 8.0]
    const kRingAff = [2.2, 2.6, 2.6, 3.0, 3.0, 3.5, 3.5, 4.0, 4.0]
    const kFoodMin = [140, 140, 140, 160, 160, 200, 200, 240, 240]
    const kFoodMax = [280, 280, 280, 320, 320, 400, 400, 480, 480]

    acc.agility = kTalAttr[idx]
    acc.power = kTalAttr[idx]
    acc.momentum = kTalAttr[idx]
    acc.minPhysAtk = 263 + kEnhMin[idx] + kTalMin[idx] + cfg.conditions.foodBuffAtk
    acc.maxPhysAtk = 505 + kEnhMax[idx] + kTalMax[idx] + cfg.conditions.foodBuffAtk
    acc.formlessAtk = kTalVoid[idx]
    acc.rawPrecisionPct = 65 + kTalPrec[idx]
    acc.rawCritPct = kTalCrit[idx] + cfg.conditions.foodBuffCritPct
    acc.rawAffinityPct = kTalAff[idx]
    acc.critDmgBonusPct = 50
    acc.affinityDmgBonusPct = 35

    if (cfg.conditions.includeOddities) {
      acc.minPhysAtk += soloLevel >= 18 ? 48 : 44
      acc.maxPhysAtk += soloLevel >= 18 ? 88 : 80
    }
    if (cfg.conditions.includeArsenal) {
      acc.minPhysAtk += kArsMin[idx]
      acc.maxPhysAtk += kArsMax[idx]
      acc.minPathAtk += kArsMin[idx]
      acc.maxPathAtk += kArsMax[idx]
    }
    if (cfg.conditions.bowRingSet === "precision") acc.rawPrecisionPct += kRingPrec[idx]
    else if (cfg.conditions.bowRingSet === "critical") acc.rawCritPct += kRingCrit[idx]
    else if (cfg.conditions.bowRingSet === "affinity") acc.rawAffinityPct += kRingAff[idx]

    if (cfg.conditions.foodBuff === "simmeringFishSlices") {
      acc.minPhysAtk += kFoodMin[idx]
      acc.maxPhysAtk += kFoodMax[idx]
    }
  } else {
    acc.critDmgBonusPct = 35
    acc.affinityDmgBonusPct = 20
  }

  acc.critDmgBonusPct += scCritDmgPct
  acc.affinityDmgBonusPct += scAffDmgPct
  acc.pathDmgBoostPct += scAttrDmgPct
  acc.mysticDmgBoostPct += scMysticDmgPct
  acc.hpDmgBoostPct += dcHpDmgPct

  const setCounts = new Map<string, number>()
  for (const piece of cfg.gearSlots) {
    if (piece.setId) setCounts.set(piece.setId, (setCounts.get(piece.setId) ?? 0) + 1)
    for (const line of piece.lines) applyTuningStat(acc, line.stat, line.value)
    if (piece.hasAttunement) {
      if (piece.attunementStat === "penetration") acc.attunementPhysPen += piece.attunementValue / bt.penDivisor
      else if (piece.attunementStat === "formlessPenetration") {
        acc.formlessPenetration += piece.attunementValue / bt.penDivisor
      } else if (piece.attunementStat === "chargedDmgBoostPct") {
        acc.chargedDmgBoostPct += piece.attunementValue / bt.armorDivisor
      } else applyTuningStat(acc, piece.attunementStat, piece.attunementValue)
    }
  }
  acc.penetration += acc.attunementPhysPen

  const gearSetById = new Map(gearSets.map(s => [s.id, s]))
  const weaponTags: string[] = []
  const armorTags: string[] = []
  let maxWeaponSetCount = 0
  let maxArmorSetCount = 0
  let hasHawkwing4P = false

  for (const [setId, count] of setCounts.entries()) {
    const setDef = gearSetById.get(setId)
    if (!setDef || count < 2) continue
    if (setId === "hawkwing" && count >= 4) hasHawkwing4P = true
    applyGearSetBonuses(acc, setDef, count, cfg, soloLevel)
    const tag = `${setDef.name} (${count >= 4 ? "4pc" : "2pc"})`
    if (setDef.isWeaponAccessory) {
      weaponTags.push(tag)
      maxWeaponSetCount = Math.max(maxWeaponSetCount, count)
    } else {
      armorTags.push(tag)
      maxArmorSetCount = Math.max(maxArmorSetCount, count)
    }
  }

  const innerWayById = new Map(innerWays.map(i => [i.id, i]))
  for (const equipped of cfg.innerWays) {
    if (!equipped.id) continue
    const iw = innerWayById.get(equipped.id)
    if (!iw) continue
    for (const te of iw.tiers) {
      if (te.tier > equipped.tier) continue
      const b = te.bonuses
      acc.minPhysAtk += b.physAtkFlat ?? 0
      acc.maxPhysAtk += (b.physAtkFlat ?? 0) + (b.maxPhysAtkFlat ?? 0)
      acc.minPathAtk += b.pathAtkFlat ?? 0
      acc.maxPathAtk += b.pathAtkFlat ?? 0
      acc.rawPrecisionPct += b.precisionRatePct ?? 0
      acc.rawCritPct += b.critRatePct ?? 0
      acc.directCritPct += b.directCritRatePct ?? 0
      acc.critDmgBonusPct += b.critDmgPct ?? 0
      acc.rawAffinityPct += b.affinityRatePct ?? 0
      acc.directAffinityPct += b.directAffinityRatePct ?? 0
      acc.affinityDmgBonusPct += b.affinityDmgPct ?? 0
      acc.innerWayDmgBoostPct += (b.dmgBonusPct ?? 0) + (b.martialDmgPct ?? 0)
      acc.chargedDmgBoostPct += b.chargedDmgPct ?? 0
      acc.penetration += b.penetrationFlat ?? 0
      acc.dotDmgBoostPct += b.dotDmgPct ?? 0
      acc.bossDmgBoostPct += b.bossDmgPct ?? 0
    }
  }

  if (cfg.conditions.includeAttributeConversions) {
    acc.minPhysAtk += acc.agility * 0.9 + acc.power * 0.22
    acc.maxPhysAtk += acc.momentum * 0.9 + acc.power * 1.36
    acc.rawCritPct += acc.agility * 0.076
    acc.rawAffinityPct += acc.momentum * 0.038
  }

  const rates = resolveResistanceAdjustedRates(
    acc.rawPrecisionPct,
    acc.rawCritPct,
    acc.directCritPct,
    acc.rawAffinityPct,
    acc.directAffinityPct,
    judgeRes,
    acc.effectivePrecisionBonusPct,
    acc.effectiveCritBonusPct,
    acc.effectiveAffinityBonusPct,
  )

  if (hasHawkwing4P) {
    const expStacks = computeExpectedHawkwingStacks(rates.finalAffinityPct / 100, weapon.hitsPerSecond)
    acc.expectedHawkwingStacks = expStacks
    acc.physAtkPct += 1.8 * expStacks
    if (weapon.path === "bellstrike") acc.pathAtkPct += 1.8 * expStacks
  }

  const physScale = 1 + acc.physAtkPct / 100
  const pathScale = 1 + acc.pathAtkPct / 100
  acc.minPhysAtk = Math.max(0, acc.minPhysAtk * physScale)
  acc.maxPhysAtk = Math.max(0, acc.maxPhysAtk * physScale)
  acc.minPathAtk = Math.max(0, acc.minPathAtk * pathScale)
  acc.maxPathAtk = Math.max(0, acc.maxPathAtk * pathScale)

  return {
    agility: acc.agility,
    power: acc.power,
    momentum: acc.momentum,
    minPhysAtk: acc.minPhysAtk,
    maxPhysAtk: acc.maxPhysAtk,
    minPathAtk: acc.minPathAtk,
    maxPathAtk: acc.maxPathAtk,
    offPathMinAtk: Math.max(0, acc.offPathMinAtk),
    formlessAtk: Math.max(0, acc.formlessAtk),
    rawPrecisionPct: Math.max(0, acc.rawPrecisionPct),
    effectivePrecisionBonusPct: acc.effectivePrecisionBonusPct,
    effectivePrecisionPct: rates.effectivePrecisionPct,
    uncappedPrecisionPct: rates.uncappedPrecisionPct,
    rawCritPct: Math.max(0, acc.rawCritPct),
    effectiveCritBonusPct: acc.effectiveCritBonusPct,
    cappedCritPct: rates.cappedCritPct,
    directCritPct: Math.max(0, acc.directCritPct),
    finalCritPct: rates.finalCritPct,
    rawAffinityPct: Math.max(0, acc.rawAffinityPct),
    effectiveAffinityBonusPct: acc.effectiveAffinityBonusPct,
    cappedAffinityPct: rates.cappedAffinityPct,
    directAffinityPct: Math.max(0, acc.directAffinityPct),
    finalAffinityPct: rates.finalAffinityPct,
    critDmgBonusPct: acc.critDmgBonusPct,
    affinityDmgBonusPct: acc.affinityDmgBonusPct,
    abrasionDamageBonusPct: acc.abrasionDamageBonusPct,
    physicalAttackBonusPct: acc.physAtkPct,
    pathAttackBonusPct: acc.pathAtkPct,
    weaponDmgBoostPct: acc.weaponDmgBoostPct + acc.innerWayDmgBoostPct,
    chargedDmgBoostPct: acc.chargedDmgBoostPct,
    mysticDmgBoostPct: acc.mysticDmgBoostPct,
    bossDmgBoostPct: acc.bossDmgBoostPct,
    physDmgBoostPct: acc.physDmgBoostPct,
    pathDmgBoostPct: acc.pathDmgBoostPct,
    hpDmgBoostPct: acc.hpDmgBoostPct,
    dotDmgBoostPct: acc.dotDmgBoostPct,
    penetration: acc.penetration,
    formlessPenetration: acc.formlessPenetration,
    expectedHawkwingStacks: acc.expectedHawkwingStacks,
    activeWeaponSetName: weaponTags.length > 0 ? weaponTags.join(" + ") : "None",
    activeArmorSetName: armorTags.length > 0 ? armorTags.join(" + ") : "None",
    activeWeaponSetCount: maxWeaponSetCount,
    activeArmorSetCount: maxArmorSetCount,
  }
}

export function calculateHitProbabilities(
  effectivePrecisionPct: number,
  finalCritPct: number,
  finalAffinityPct: number,
): HitProbabilities {
  const precPct = clampPct(effectivePrecisionPct)
  const critPct = clampPct(finalCritPct)
  const affPct = clampPct(finalAffinityPct)

  const prec = precPct / 100
  const critRate = critPct / 100
  const aff = affPct / 100

  let crit = 0
  let critSqueezedPct = 0
  if (critPct + affPct > 100) {
    crit = prec * (1 - aff)
    critSqueezedPct = critPct - (100 - affPct)
  } else {
    crit = prec * critRate
  }

  const affinity = aff
  const abrasion = (1 - prec) * (1 - aff)
  const normal = Math.max(0, 1 - affinity - crit - abrasion)
  return { affinity, crit, normal, abrasion, critSqueezedPct }
}

export function calculateDamage(
  cfg: BuildConfig,
  weapon: WeaponDef,
  enemy: EnemyBracketSpec,
  gearSets: GearSetDef[],
  innerWays: InnerWayDef[],
): DamageResult {
  const resolved = resolveCombatStats(cfg, weapon, gearSets, innerWays)
  const typeBonusDiv = enemy.typeBonusDivisor > 0 ? enemy.typeBonusDivisor : 1

  const effectiveMinPhys = Math.max(0, resolved.minPhysAtk)
  const effectiveMaxPhys = Math.max(effectiveMinPhys, resolved.maxPhysAtk)
  const effectiveMinPath = Math.max(0, resolved.minPathAtk)
  const effectiveMaxPath = Math.max(effectiveMinPath, resolved.maxPathAtk)
  const offPathMinAtk = Math.max(0, resolved.offPathMinAtk)
  const formlessAtk = Math.max(0, resolved.formlessAtk)

  const physFloor = effectiveMinPhys * 0.1
  const physRawMin = Math.max(physFloor, effectiveMinPhys - enemy.defense)
  const physRawMax = Math.max(physFloor, effectiveMaxPhys - enemy.defense)
  const physRawAvg = (physRawMin + physRawMax) * 0.5
  const physPenMult = penetrationMultiplier(resolved.penetration, enemy.resistancePct)
  const physChanMult = 1 + resolved.physDmgBoostPct / 100

  const physSettledMin = physRawMin * physPenMult * physChanMult
  const physSettledMax = physRawMax * physPenMult * physChanMult
  const physSettledAvg = physRawAvg * physPenMult * physChanMult

  const pathScale = 1.5 * weapon.pathScalingWeight
  const pathRawMin = (effectiveMinPath + formlessAtk) * pathScale
  const pathRawMax = (effectiveMaxPath + formlessAtk) * pathScale
  const pathRawAvg = (pathRawMin + pathRawMax) * 0.5
  const primaryPathPen = resolved.penetration + resolved.formlessPenetration
  const pathPenMult = penetrationMultiplier(primaryPathPen, enemy.pathResistance)
  const pathChanMult = 1 + resolved.pathDmgBoostPct / 100

  const pathSettledMin = pathRawMin * pathPenMult * pathChanMult
  const pathSettledMax = pathRawMax * pathPenMult * pathChanMult
  const pathSettledAvg = pathRawAvg * pathPenMult * pathChanMult

  const offPathSettled = offPathMinAtk * penetrationMultiplier(0, enemy.pathResistance)

  const combinedMinPreScale = physSettledMin + pathSettledMin + offPathSettled
  const combinedMaxPreScale = physSettledMax + pathSettledMax + offPathSettled
  const combinedAvgPreScale = physSettledAvg + pathSettledAvg + offPathSettled

  const preWeaponAvg = physRawAvg + pathRawAvg + offPathMinAtk
  const baseMin = combinedMinPreScale * weapon.baseScalingMultiplier
  const baseMax = combinedMaxPreScale * weapon.baseScalingMultiplier
  const baseAvg = combinedAvgPreScale * weapon.baseScalingMultiplier

  const critBonus = Math.min(1.5, Math.max(0.35, resolved.critDmgBonusPct / 100))
  const affinityBonus = Math.min(1.3, Math.max(0.2, resolved.affinityDmgBonusPct / 100))
  const abrasionBonus = Math.max(0, resolved.abrasionDamageBonusPct / 100)

  const critMultiplier = 1 + critBonus
  const affinityMultiplier = 1 + affinityBonus
  const abrasionMultiplier = 1 + abrasionBonus

  const bossBonusPct = cfg.conditions.isBossTarget ? resolved.bossDmgBoostPct : 0
  const category1Bonus = (resolved.weaponDmgBoostPct + bossBonusPct) / 100 / typeBonusDiv
  const armorAttBonus = resolved.chargedDmgBoostPct / 100
  const globalHpBonus = resolved.hpDmgBoostPct / 100
  const dmgBonusMultiplier = Math.max(0, (1 + category1Bonus) * (1 + armorAttBonus) * (1 + globalHpBonus))

  const penMultTotal = preWeaponAvg > 0 ? combinedAvgPreScale / preWeaponAvg : physPenMult

  const normalAvg = baseAvg * dmgBonusMultiplier
  const critAvg = baseAvg * critMultiplier * dmgBonusMultiplier
  const affinityHit = baseMax * affinityMultiplier * dmgBonusMultiplier
  const abrasionHit = baseMin * abrasionMultiplier * dmgBonusMultiplier

  const probabilities = calculateHitProbabilities(
    resolved.effectivePrecisionPct,
    resolved.finalCritPct,
    resolved.finalAffinityPct,
  )

  const expectedDph =
    probabilities.affinity * affinityHit +
    probabilities.crit * critAvg +
    probabilities.normal * normalAvg +
    probabilities.abrasion * abrasionHit

  let divinecraftDotDps = 0
  const hasFireDot = ["fire", "fireWater", "firePoison"].includes(cfg.conditions.divinecraft)
  const hasPoisonDot = ["poisonFire", "poisonWater"].includes(cfg.conditions.divinecraft)
  if (hasFireDot || hasPoisonDot) {
    const coef = hasFireDot ? 0.26 : 0.16
    const dotBonusMult = 1 + resolved.dotDmgBoostPct / 100
    const tickPhys = physSettledAvg * coef * (1 + category1Bonus) * (1 + globalHpBonus) * dotBonusMult
    divinecraftDotDps = tickPhys / 1.023
  }

  const dps = expectedDph * weapon.hitsPerSecond + divinecraftDotDps
  const burstDpsCeiling = affinityHit * weapon.hitsPerSecond + divinecraftDotDps

  const step1Base = preWeaponAvg
  const step2Weapon = preWeaponAvg * weapon.baseScalingMultiplier
  const step3Pen = baseAvg
  const step4HitExpected =
    probabilities.affinity * (baseMax * affinityMultiplier) +
    probabilities.crit * (baseAvg * critMultiplier) +
    probabilities.normal * baseAvg +
    probabilities.abrasion * (baseMin * abrasionMultiplier)
  const hitExpectedMult = step3Pen > 0 ? step4HitExpected / step3Pen : 1
  const step5Final = step4HitExpected * dmgBonusMultiplier

  return {
    resolved,
    enemy,
    probabilities,
    critMultiplier,
    affinityMultiplier,
    abrasionMultiplier,
    dmgBonusMultiplier,
    penetrationMultiplier: penMultTotal,
    divinecraftDotDps,
    normalAvg,
    critAvg,
    affinityHit,
    abrasionHit,
    expectedDph,
    dps,
    burstDpsCeiling,
    waterfall: [
      {
        stage: "Base Phys + Path Pool",
        detail: `${Math.round(physRawAvg)} Phys + ${Math.round(pathRawAvg + offPathMinAtk)} Path`,
        value: step1Base,
      },
      { stage: "Weapon Scaling", detail: `×${weapon.baseScalingMultiplier.toFixed(2)}`, value: step2Weapon },
      { stage: "Penetration & Channel", detail: `×${penMultTotal.toFixed(3)}`, value: step3Pen },
      { stage: "Hit Expected Mult", detail: `×${hitExpectedMult.toFixed(3)}`, value: step4HitExpected },
      { stage: "Damage Bonus Zone", detail: `×${dmgBonusMultiplier.toFixed(3)}`, value: step5Final },
    ],
  }
}

export function simulateRotation(
  cfg: BuildConfig,
  dmg: DamageResult,
  weapons: WeaponDef[],
  mystics: MysticSkillDef[],
): RotationResult {
  const resolved = dmg.resolved
  const weaponById = new Map(weapons.map(w => [w.id, w]))
  const mysticById = new Map(mystics.map(m => [m.id, m]))
  const primaryWeapon = weaponById.get(cfg.weaponId)
  const secondaryWeapon = weaponById.get(cfg.secondaryWeaponId)

  const primaryScaleDiv = primaryWeapon && primaryWeapon.baseScalingMultiplier > 0 ? primaryWeapon.baseScalingMultiplier : 1
  const baseDmgBonusDiv = dmg.dmgBonusMultiplier > 0 ? dmg.dmgBonusMultiplier : 1
  const mv1ExpectedPreBonus = dmg.expectedDph / primaryScaleDiv / baseDmgBonusDiv
  const mv1NormalPreBonus = dmg.normalAvg / primaryScaleDiv / baseDmgBonusDiv
  const bossBonusPct = cfg.conditions.isBossTarget ? resolved.bossDmgBoostPct : 0

  const maxVitality = cfg.conditions.includeOddities ? 100 : 40
  let currentVitality = maxVitality
  let passiveVitAccum = 0
  let totalDamage = 0
  let totalDurationSec = 0
  let vitalitySpent = 0
  let vitalityGenerated = 0
  const skills: RotationSkillResult[] = []

  for (const entry of cfg.rotation) {
    if (entry.source === "mystic") {
      const mystic = mysticById.get(entry.skillId)
      if (!mystic) continue
      const hasParryCancel = mystic.parryCancelSec >= 0
      const parryActive = (cfg.conditions.parryCancelMystic || entry.useParryCancel) && hasParryCancel
      const durationSec = Math.max(0, parryActive ? mystic.parryCancelSec : mystic.castSec)
      const dotBoost = mystic.isDotField ? resolved.dotDmgBoostPct : 0
      const mysticDmgMult = Math.max(0, 1 + (resolved.mysticDmgBoostPct + dotBoost + bossBonusPct) / 100)
      const basePerMv = mystic.isDotField ? mv1NormalPreBonus : mv1ExpectedPreBonus
      const cost = Math.max(0, mystic.vitalityCost)
      let vitalityScale = 1
      if (cost > 0) {
        const finalVit = currentVitality - cost
        if (finalVit < 0) {
          vitalityScale = Math.min(1, Math.max(0, (cost + finalVit) / cost))
          currentVitality = 0
        } else {
          currentVitality = finalVit
        }
      }
      const passiveGain = durationSec * 1.0
      passiveVitAccum += passiveGain
      currentVitality = Math.min(maxVitality, currentVitality + passiveGain)

      const skillDamage = basePerMv * mystic.motionValue * mystic.hits * mysticDmgMult * vitalityScale
      vitalitySpent += cost
      totalDamage += skillDamage
      totalDurationSec += durationSec

      const notes: string[] = []
      if (parryActive) notes.push(`Parry-Canceled (${mystic.parryCancelSec.toFixed(2)}s)`)
      if (mystic.isDotField) notes.push("DoT Field")
      if (vitalityScale < 0.999) notes.push(`Vit Scale ${Math.round(vitalityScale * 100)}%`)

      skills.push({
        id: entry.id,
        name: mystic.name,
        source: "mystic",
        durationSec,
        totalDamage: skillDamage,
        vitalityDelta: -cost,
        dpsSharePct: 0,
        notes: notes.join(" · "),
      })
      continue
    }

    const srcWeapon = entry.source === "weapon1" ? primaryWeapon : secondaryWeapon
    const skill = srcWeapon?.skills.find(s => s.id === entry.skillId)
    if (!srcWeapon || !skill) continue

    const durationSec = Math.max(0, skill.durationSec)
    const isBleedDot = skill.category === "bleedDot" || skill.isBleedDot
    const isCharged = skill.category === "charged"
    const skillDmgMult = isBleedDot
      ? Math.max(0, 1 + (resolved.dotDmgBoostPct + bossBonusPct) / 100)
      : Math.max(0, 1 + (resolved.weaponDmgBoostPct + (isCharged ? resolved.chargedDmgBoostPct : 0) + bossBonusPct) / 100)
    const basePerMv = isBleedDot ? mv1NormalPreBonus : mv1ExpectedPreBonus
    const skillDamage = basePerMv * skill.motionValue * skill.hits * skillDmgMult
    const vitGain = Math.max(0, skill.vitalityGain)
    const passiveGain = durationSec * 1.0
    passiveVitAccum += passiveGain
    currentVitality = Math.min(maxVitality, currentVitality + vitGain + passiveGain)

    vitalityGenerated += vitGain
    totalDamage += skillDamage
    totalDurationSec += durationSec

    skills.push({
      id: entry.id,
      name: skill.name,
      source: entry.source,
      durationSec,
      totalDamage: skillDamage,
      vitalityDelta: vitGain,
      dpsSharePct: 0,
      notes: isBleedDot ? `Bleed-DoT (${skill.hits} ticks)` : isCharged ? "Charged" : skill.category,
    })
  }

  vitalityGenerated += passiveVitAccum
  const rotationDps = totalDurationSec > 0 ? totalDamage / totalDurationSec : dmg.dps
  for (const sr of skills) sr.dpsSharePct = totalDamage > 0 ? (sr.totalDamage / totalDamage) * 100 : 0

  return {
    skills,
    totalDamage,
    totalDurationSec,
    rotationDps,
    vitalitySpent,
    vitalityGenerated,
    netVitality: vitalityGenerated - vitalitySpent,
    damagePerVitality: vitalitySpent > 0 ? totalDamage / vitalitySpent : 0,
  }
}

export function computePieceRollPct(piece: GearPiece): number {
  let sum = 0
  let count = 0
  for (const line of piece.lines) {
    const cap = tierAffixAnchor(piece.levelTier, line.stat)
    if (cap > 0) {
      sum += Math.min(1, Math.max(0, line.value / cap))
      count++
    }
  }
  if (piece.hasAttunement && piece.attunementMaxAnchor > 0) {
    const attCap = tierAffixAnchor(piece.levelTier, piece.attunementStat)
    sum += Math.min(1, Math.max(0, piece.attunementValue / Math.max(1, attCap)))
    count++
  }
  return count > 0 ? (sum / count) * 100 : 85
}

function gradeFromPct(pct: number): string {
  if (pct >= 96) return "S+"
  if (pct >= 88) return "S"
  if (pct >= 76) return "A"
  if (pct >= 62) return "B"
  return "C"
}

export function createBisReferenceConfig(
  baseConfig: BuildConfig,
  weapon: WeaponDef,
  enemy: EnemyBracketSpec,
  gearSets: GearSetDef[],
  innerWays: InnerWayDef[],
): BuildConfig {
  const findSetId = (wantWeaponAccessory: boolean) =>
    gearSets.find(s => s.isWeaponAccessory === wantWeaponAccessory && weapon.recommendedGearSets.includes(s.id))?.id ??
    gearSets.find(s => s.isWeaponAccessory === wantWeaponAccessory)?.id ??
    ""

  const weaponSetId = findSetId(true)
  const armorSetId = findSetId(false)
  const isCritHeavy = weapon.recommendedBuild === "crit"
  const slots: GearSlotId[] = ["weapon1", "weapon2", "disc", "pendant", "helmet", "armor", "greaves", "wristguards"]

  const makeLine = (id: string, stat: TuningStatKey, rollQuality: number, isFixedLine1: boolean): TuningLine => {
    const cap = tierAffixAnchor(enemy.gearTier, stat)
    return { id, stat, value: cap * rollQuality, maxAnchor: cap, isFixedLine1 }
  }

  const gearSlots: GearPiece[] = slots.map((slotId, i) => {
    const isWeaponSlot = i <= 3
    const attStat: TuningStatKey =
      slotId === "weapon1" || slotId === "weapon2"
        ? "weaponDmgBoostPct"
        : isWeaponSlot
          ? "penetration"
          : "chargedDmgBoostPct"
    const attCap = tierAffixAnchor(enemy.gearTier, attStat)
    return {
      slotId,
      name: `BiS ${slotId}`,
      levelTier: enemy.gearTier,
      setId: isWeaponSlot ? weaponSetId : armorSetId,
      lines: [
        makeLine(`${slotId}-1`, "maxPhysAtk", 0.95, true),
        makeLine(`${slotId}-2`, isCritHeavy ? "critRatePct" : "affinityRatePct", 0.95, false),
        makeLine(`${slotId}-3`, "precisionRatePct", 0.95, false),
        makeLine(`${slotId}-4`, isCritHeavy ? "critDmgBonusPct" : "affinityDmgBonusPct", 0.95, false),
        makeLine(`${slotId}-5`, "maxPathAtk", 0.95, false),
      ],
      hasAttunement: true,
      attunementStat: attStat,
      attunementValue: attCap * 0.95,
      attunementMaxAnchor: attCap,
    }
  })

  const maxIwTier = enemy.soloLevel >= 19 ? 6 : 5
  const hasEquipped = baseConfig.innerWays.some(i => Boolean(i.id))
  const nextInnerWays = hasEquipped
    ? baseConfig.innerWays.map(iw => ({ ...iw, tier: maxIwTier }))
    : innerWays.slice(0, 4).map(iw => ({ id: iw.id, tier: maxIwTier }))

  return {
    ...baseConfig,
    gearSlots,
    innerWays: nextInnerWays,
    conditions: { ...baseConfig.conditions, enemyBracket: enemy.id, includeAttributeConversions: true },
    directOverride: { ...DEFAULT_DIRECT_OVERRIDE, enabled: false },
  }
}

const RETUNE_CANDIDATES: TuningStatKey[] = [
  "maxPhysAtk",
  "minPhysAtk",
  "maxPathAtk",
  "minPathAtk",
  "formlessAtk",
  "precisionRatePct",
  "critRatePct",
  "affinityRatePct",
  "critDmgBonusPct",
  "affinityDmgBonusPct",
  "penetration",
  "weaponDmgBoostPct",
  "chargedDmgBoostPct",
  "bossDmgBoostPct",
  "agility",
  "power",
  "momentum",
]

export function evaluateGearGraduation(
  cfg: BuildConfig,
  enemy: EnemyBracketSpec,
  weapon: WeaponDef,
  gearSets: GearSetDef[],
  innerWays: InnerWayDef[],
  weapons: WeaponDef[] = [],
  mystics: MysticSkillDef[] = [],
): GraduationSummary {
  const gearEvalConfig: BuildConfig = {
    ...cfg,
    gearSlots: cfg.gearSlots.map(g => ({ ...g, lines: g.lines.map(l => ({ ...l })) })),
    directOverride: { ...cfg.directOverride, enabled: false },
  }
  const baseDamage = calculateDamage(gearEvalConfig, weapon, enemy, gearSets, innerWays)

  const pieceAudits: GearPieceAudit[] = []
  let sumRollPct = 0

  for (let slotIdx = 0; slotIdx < gearEvalConfig.gearSlots.length; slotIdx++) {
    const piece = gearEvalConfig.gearSlots[slotIdx]
    const rollValuePct = computePieceRollPct(piece)
    sumRollPct += rollValuePct

    let bestRetuneLineId = ""
    let bestRetuneCurrentStat = ""
    let suggestedTargetStat: TuningStatKey = "maxPhysAtk"
    let bestGainPct = 0

    for (let lineIdx = 0; lineIdx < piece.lines.length; lineIdx++) {
      const original = piece.lines[lineIdx]
      if (original.isFixedLine1) continue

      for (const cand of RETUNE_CANDIDATES) {
        if (cand === original.stat) continue
        const cap = tierAffixAnchor(piece.levelTier, cand)
        piece.lines[lineIdx] = { ...original, stat: cand, value: cap * 0.85, maxAnchor: cap }
        const swapped = calculateDamage(gearEvalConfig, weapon, enemy, gearSets, innerWays)
        const gainPct = baseDamage.dps > 0 ? ((swapped.dps - baseDamage.dps) / baseDamage.dps) * 100 : 0
        if (gainPct > bestGainPct + 1e-6) {
          bestGainPct = gainPct
          bestRetuneLineId = original.id
          bestRetuneCurrentStat = TUNING_STAT_BY_KEY[original.stat].label
          suggestedTargetStat = cand
        }
      }
      piece.lines[lineIdx] = original
    }

    pieceAudits.push({
      slotId: piece.slotId,
      name: piece.name,
      rollValuePct,
      grade: gradeFromPct(rollValuePct),
      bestRetuneLineId,
      bestRetuneCurrentStat,
      suggestedTargetStat,
      estimatedGainPct: bestGainPct,
    })
  }

  const currentDamage = calculateDamage(cfg, weapon, enemy, gearSets, innerWays)
  const bisConfig = createBisReferenceConfig(cfg, weapon, enemy, gearSets, innerWays)
  const bisDamage = calculateDamage(bisConfig, weapon, enemy, gearSets, innerWays)
  const hasRotation = cfg.rotation.length > 0 && weapons.length > 0
  const currentEffectiveDps = hasRotation
    ? simulateRotation(cfg, currentDamage, weapons, mystics).rotationDps
    : currentDamage.dps
  const bisEffectiveDps = hasRotation
    ? simulateRotation(bisConfig, bisDamage, weapons, mystics).rotationDps
    : bisDamage.dps
  const dpsRatioPct = bisEffectiveDps > 0 ? Math.min(105, Math.max(0, (currentEffectiveDps / bisEffectiveDps) * 100)) : 0
  const avgRollPct = pieceAudits.length > 0 ? sumRollPct / pieceAudits.length : 0
  const rawGraduationPct = cfg.directOverride.enabled ? dpsRatioPct : dpsRatioPct * 0.75 + avgRollPct * 0.25
  const graduationPct = Math.min(100, Math.max(0, rawGraduationPct))
  const grade = gradeFromPct(graduationPct)
  const tierLabel = graduationPct >= 96 ? "Graduated Apex" : graduationPct >= 88 ? "Raid Ready" : graduationPct >= 76 ? "Solid Endgame" : "Upgrading"

  return { graduationPct, grade, tierLabel, bisReferenceDps: bisEffectiveDps, pieceAudits }
}

export function evaluateMarginalUpgrades(
  cfg: BuildConfig,
  weapon: WeaponDef,
  enemy: EnemyBracketSpec,
  gearSets: GearSetDef[],
  innerWays: InnerWayDef[],
): MarginalUpgrade[] {
  const candidates: Array<{ stat: TuningStatKey; delta: number; label: string }> = [
    { stat: "precisionRatePct", delta: tierAffixAnchor(enemy.gearTier, "precisionRatePct"), label: "Precision Rate" },
    { stat: "critRatePct", delta: tierAffixAnchor(enemy.gearTier, "critRatePct"), label: "Crit Rate" },
    { stat: "affinityRatePct", delta: tierAffixAnchor(enemy.gearTier, "affinityRatePct"), label: "Affinity Rate" },
    { stat: "critDmgBonusPct", delta: 14, label: "Crit DMG Bonus" },
    { stat: "affinityDmgBonusPct", delta: 14, label: "Affinity DMG Bonus" },
    { stat: "maxPhysAtk", delta: tierAffixAnchor(enemy.gearTier, "maxPhysAtk"), label: "Max Physical ATK" },
    { stat: "maxPathAtk", delta: tierAffixAnchor(enemy.gearTier, "maxPathAtk"), label: "Max Path ATK" },
    { stat: "penetration", delta: tierAffixAnchor(enemy.gearTier, "penetration"), label: "Physical Penetration" },
    { stat: "weaponDmgBoostPct", delta: tierAffixAnchor(enemy.gearTier, "weaponDmgBoostPct"), label: "Weapon DMG Boost" },
    { stat: "power", delta: tierAffixAnchor(enemy.gearTier, "power"), label: "Power" },
    { stat: "agility", delta: tierAffixAnchor(enemy.gearTier, "agility"), label: "Agility" },
  ]

  const baseResult = calculateDamage(cfg, weapon, enemy, gearSets, innerWays)
  const evaluated = candidates.map(c => {
    const nextCfg: BuildConfig = cfg.directOverride.enabled
      ? {
          ...cfg,
          directOverride: {
            ...cfg.directOverride,
            [c.stat]: ((cfg.directOverride as Record<string, unknown>)[c.stat] as number) + c.delta,
          },
        }
      : {
          ...cfg,
          gearSlots: cfg.gearSlots.map((g, idx) =>
            idx === 0
              ? {
                  ...g,
                  lines: [
                    ...g.lines,
                    { id: `__marginal_${c.stat}`, stat: c.stat, value: c.delta, maxAnchor: c.delta, isFixedLine1: false },
                  ],
                }
              : g,
          ),
        }
    const nextResult = calculateDamage(nextCfg, weapon, enemy, gearSets, innerWays)
    const rawGain = nextResult.dps - baseResult.dps
    const dpsGain = Math.abs(rawGain) < 1e-9 ? 0 : rawGain
    const dpsGainPct = baseResult.dps > 0 ? (dpsGain / baseResult.dps) * 100 : 0
    const squeezed =
      c.stat === "critRatePct" &&
      (nextResult.probabilities.critSqueezedPct > baseResult.probabilities.critSqueezedPct ||
        (baseResult.probabilities.critSqueezedPct > 0 && dpsGain <= 1e-9))

    return { stat: c.stat, delta: c.delta, label: c.label, dpsGain, dpsGainPct, squeezed }
  })

  evaluated.sort((a, b) => b.dpsGainPct - a.dpsGainPct || b.dpsGain - a.dpsGain)
  const topGainPct = evaluated[0]?.dpsGainPct ?? 0

  return evaluated.map(item => ({
    stat: item.stat,
    deltaLabel: `+${Number.isInteger(item.delta) ? item.delta : item.delta.toFixed(1)}${TUNING_STAT_BY_KEY[item.stat].unit} ${item.label}`,
    dpsGain: item.dpsGain,
    dpsGainPct: item.dpsGainPct,
    priority:
      item.squeezed || item.dpsGainPct <= 0 || topGainPct <= 0
        ? "low"
        : item.dpsGainPct >= topGainPct * 0.65
          ? "high"
          : item.dpsGainPct >= topGainPct * 0.3
            ? "medium"
            : "low",
  }))
}

export function generateStatRecommendations(result: DamageResult): StatRecommendation[] {
  const { resolved, enemy, probabilities } = result
  const judgeFactor = 1 + Math.max(0, enemy.judgementResistancePct) / 100
  const rawPrecFor100 = 65 + 35 * judgeFactor

  const recommendations: StatRecommendation[] = []

  recommendations.push({
    id: "precision",
    title: "Effective Precision",
    status: resolved.rawPrecisionPct > rawPrecFor100 + 5 ? "overcapped" : resolved.effectivePrecisionPct >= 95 ? "optimal" : "needs-work",
    currentText: `${resolved.effectivePrecisionPct.toFixed(1)}% (raw ${resolved.rawPrecisionPct.toFixed(1)}%)`,
    targetText: `95%–100% effective (≤${rawPrecFor100.toFixed(0)}% raw at ${enemy.id})`,
    advice:
      resolved.rawPrecisionPct > rawPrecFor100 + 2
        ? `Precision exceeds 100% cap by ${(resolved.uncappedPrecisionPct - 100).toFixed(1)}%. Trade surplus Precision lines for Attack or Crit/Affinity.`
        : resolved.effectivePrecisionPct < 95
          ? "Precision is below 95%, leaving Abrasion miss hits on the table."
          : "Precision sits cleanly at cap with minimal waste.",
  })

  if (probabilities.critSqueezedPct > 0.5) {
    recommendations.push({
      id: "crit-squeeze",
      title: "Crit + Affinity Overflow",
      status: "overcapped",
      currentText: `Squeezing ${probabilities.critSqueezedPct.toFixed(1)}% Crit`,
      targetText: "Crit + Affinity ≤ 100%",
      advice: `Combined Affinity (${resolved.finalAffinityPct.toFixed(1)}%) + Crit (${resolved.finalCritPct.toFixed(1)}%) exceeds 100%. Convert Crit Rate rolls into Crit DMG or Max Phys.`,
    })
  } else {
    recommendations.push({
      id: "crit",
      title: "Effective Crit & Direct Crit",
      status: resolved.finalCritPct >= 65 ? "optimal" : "needs-work",
      currentText: `${resolved.finalCritPct.toFixed(1)}% (${resolved.directCritPct.toFixed(1)}% Direct)`,
      targetText: "65%–80% Crit / 20% Direct Cap",
      advice:
        resolved.directCritPct > 20
          ? `Direct Crit is ${(resolved.directCritPct - 20).toFixed(1)}% over the 20% ceiling.`
          : "Crit conversion is unthrottled.",
    })
  }

  recommendations.push({
    id: "penetration",
    title: "Physical Penetration",
    status: resolved.penetration >= enemy.penTarget ? "optimal" : "needs-work",
    currentText: `${resolved.penetration.toFixed(1)} Phys Pen`,
    targetText: `≥ ${enemy.penTarget.toFixed(0)} vs ${enemy.id}`,
    advice:
      resolved.penetration < enemy.penTarget
        ? `Add Physical Penetration attunements on Disc/Pendant/Weapons to clear ${enemy.resistancePct}% resistance.`
        : "Penetration cleanly clears target resistance into bonus multiplier range.",
  })

  return recommendations
}

export function createDefaultConfigForWeapon(
  primaryWeapon: WeaponDef,
  weapons: WeaponDef[],
  sets: GearSetDef[],
  bracket: EnemyLevelBracket = "BT19",
): BuildConfig {
  const secondary =
    weapons.find(w => w.id === primaryWeapon.bestPairIds[0]) ??
    weapons.find(w => w.id !== primaryWeapon.id && w.path === primaryWeapon.path) ??
    weapons[0]

  const enemy = getBreakthroughBaseline(bracket)
  const wSet = sets.find(s => s.isWeaponAccessory && primaryWeapon.recommendedGearSets.includes(s.id))?.id ?? "ivorybloom"
  const aSet = sets.find(s => !s.isWeaponAccessory && primaryWeapon.recommendedGearSets.includes(s.id))?.id ?? "agile-steps"
  const isCritHeavy = primaryWeapon.recommendedBuild === "crit"
  const slots: GearSlotId[] = ["weapon1", "weapon2", "disc", "pendant", "helmet", "armor", "greaves", "wristguards"]

  const gearSlots: GearPiece[] = slots.map((slotId, i) => {
    const isWeaponSlot = i <= 3
    const stat2: TuningStatKey = isCritHeavy ? "critRatePct" : "affinityRatePct"
    const stat4: TuningStatKey = isCritHeavy ? "critDmgBonusPct" : "affinityDmgBonusPct"
    const attStat: TuningStatKey =
      slotId === "weapon1" || slotId === "weapon2"
        ? "weaponDmgBoostPct"
        : isWeaponSlot
          ? "penetration"
          : "chargedDmgBoostPct"
    const attCap = tierAffixAnchor(enemy.gearTier, attStat)
    return {
      slotId,
      name: `${isWeaponSlot ? primaryWeapon.name.split(" ")[0] : "Endgame"} ${slotId.charAt(0).toUpperCase() + slotId.slice(1)}`,
      levelTier: enemy.gearTier,
      setId: isWeaponSlot ? wSet : aSet,
      lines: [
        { id: `${slotId}-l1`, stat: "maxPhysAtk", value: tierAffixAnchor(enemy.gearTier, "maxPhysAtk") * 0.88, maxAnchor: tierAffixAnchor(enemy.gearTier, "maxPhysAtk"), isFixedLine1: true },
        { id: `${slotId}-l2`, stat: stat2, value: tierAffixAnchor(enemy.gearTier, stat2) * 0.88, maxAnchor: tierAffixAnchor(enemy.gearTier, stat2), isFixedLine1: false },
        { id: `${slotId}-l3`, stat: "precisionRatePct", value: tierAffixAnchor(enemy.gearTier, "precisionRatePct") * 0.88, maxAnchor: tierAffixAnchor(enemy.gearTier, "precisionRatePct"), isFixedLine1: false },
        { id: `${slotId}-l4`, stat: stat4, value: tierAffixAnchor(enemy.gearTier, stat4) * 0.85, maxAnchor: tierAffixAnchor(enemy.gearTier, stat4), isFixedLine1: false },
        { id: `${slotId}-l5`, stat: "maxPathAtk", value: tierAffixAnchor(enemy.gearTier, "maxPathAtk") * 0.86, maxAnchor: tierAffixAnchor(enemy.gearTier, "maxPathAtk"), isFixedLine1: false },
      ],
      hasAttunement: true,
      attunementStat: attStat,
      attunementValue: attCap * 0.88,
      attunementMaxAnchor: attCap,
    }
  })

  const iwList = primaryWeapon.recommendedInnerWays.slice(0, 4).map(id => ({ id, tier: enemy.soloLevel >= 19 ? 5 : 4 }))
  const rotation = [
    ...(primaryWeapon.skills.slice(0, 4).map((s, idx) => ({
      id: `r-w1-${idx}`,
      source: "weapon1" as const,
      skillId: s.id,
      useParryCancel: false,
    }))),
    { id: "r-m1", source: "mystic" as const, skillId: "flute-of-the-tides", useParryCancel: false },
    { id: "r-m2", source: "mystic" as const, skillId: "drunken-poet", useParryCancel: true },
    ...(secondary.skills.slice(1, 3).map((s, idx) => ({
      id: `r-w2-${idx}`,
      source: "weapon2" as const,
      skillId: s.id,
      useParryCancel: false,
    }))),
  ]

  return {
    id: `custom-${primaryWeapon.id}`,
    name: `${primaryWeapon.name} Build`,
    serverRegion: primaryWeapon.releasedGlobal ? "global" : "cn",
    weaponId: primaryWeapon.id,
    secondaryWeaponId: secondary.id,
    gearSlots,
    innerWays: iwList,
    equippedMysticIds: ["flute-of-the-tides", "drunken-poet", "dragons-breath", "soaring-spin"],
    rotation,
    conditions: {
      enemyBracket: bracket,
      isBossTarget: true,
      isTargetExhausted: true,
      isTargetControlled: false,
      hasHpShield: true,
      foodBuffAtk: 0,
      foodBuffCritPct: 0,
      parryCancelMystic: true,
      includeAttributeConversions: true,
      divinecraft: "firePoison",
      script: "wraithstrike",
      bowRingSet: "critical",
      foodBuff: "simmeringFishSlices",
      includeArsenal: true,
      includeOddities: true,
      targetBelow40Qi: false,
      targetAbove60Qi: true,
      targetBelow40Hp: false,
      targetAbove60Hp: true,
      useMedicine: false,
      disableBaseSystemStats: false,
    },
    directOverride: { ...DEFAULT_DIRECT_OVERRIDE },
  }
}

export function autoOptimizeBuild(
  cfg: BuildConfig,
  weapon: WeaponDef,
  enemy: EnemyBracketSpec,
  gearSets: GearSetDef[],
  innerWays: InnerWayDef[],
): BuildConfig {
  const optimized: BuildConfig = {
    ...cfg,
    gearSlots: cfg.gearSlots.map(g => ({ ...g, lines: g.lines.map(l => ({ ...l })) })),
    directOverride: { ...cfg.directOverride, enabled: false },
  }

  for (let pass = 0; pass < 2; pass++) {
    for (let sIdx = 0; sIdx < optimized.gearSlots.length; sIdx++) {
      const piece = optimized.gearSlots[sIdx]
      for (let lIdx = 0; lIdx < piece.lines.length; lIdx++) {
        const line = piece.lines[lIdx]
        if (line.isFixedLine1) continue

        let bestStat = line.stat
        let bestDps = calculateDamage(optimized, weapon, enemy, gearSets, innerWays).dps

        for (const cand of RETUNE_CANDIDATES) {
          if (cand === line.stat) continue
          const cap = tierAffixAnchor(piece.levelTier, cand)
          piece.lines[lIdx] = { ...line, stat: cand, value: Math.max(line.value > 0 ? cap * 0.92 : cap * 0.9, cap * 0.9), maxAnchor: cap }
          const nextDps = calculateDamage(optimized, weapon, enemy, gearSets, innerWays).dps
          if (nextDps > bestDps + 1e-6) {
            bestDps = nextDps
            bestStat = cand
          }
        }
        const finalCap = tierAffixAnchor(piece.levelTier, bestStat)
        piece.lines[lIdx] = { ...line, stat: bestStat, value: finalCap * 0.92, maxAnchor: finalCap }
      }
    }
  }
  return optimized
}
