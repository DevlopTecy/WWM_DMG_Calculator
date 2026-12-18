export type ServerRegion = "global" | "cn"
export type PathId = "bellstrike" | "bamboocut" | "stonesplit" | "silkbind"
export type SubPathId =
  | "splendor"
  | "umbra"
  | "bolt"
  | "jade"
  | "deluge"
  | "wings"
  | "might"
  | "strength"
  | "ascent"
  | "wind"
  | "dust"
  | "kite"
  | "draught"

export type WeaponArchetype =
  | "sword"
  | "spear"
  | "twinblades"
  | "ropeDart"
  | "moBlade"
  | "fan"
  | "umbrella"
  | "hengdao"
  | "gauntlets"
  | "staff"
  | "drum"

export type BuildArchetype = "crit" | "affinity" | "balanced" | "sustain"
export type TierRank = "T0.5" | "S" | "A" | "B" | "C"
export type EnemyLevelBracket = "BT17" | "BT18" | "BT19" | "BT20" | "BT21" | "BT22" | "BT23" | "BT24" | "BT25"

export type DivinecraftId =
  | "none"
  | "fire"
  | "fireWater"
  | "firePoison"
  | "waterFire"
  | "waterPoison"
  | "poisonFire"
  | "poisonWater"

export type ScriptId =
  | "none"
  | "wraithstrike"
  | "voidrot"
  | "convergence"
  | "opportunity"
  | "detachment"
  | "insight"
  | "waveborn"
  | "clearfall"
  | "voidsky"
  | "soullink"
  | "clarity"
  | "honedBlade"
  | "dusting"
  | "purewrath"

export type BowRingSetId = "none" | "precision" | "critical" | "affinity"
export type FoodId = "none" | "simmeringFishSlices" | "swallowsAgility" | "custom"

export type GearSlotId =
  | "weapon1"
  | "weapon2"
  | "disc"
  | "pendant"
  | "helmet"
  | "armor"
  | "greaves"
  | "wristguards"

export type TuningStatKey =
  | "maxPhysAtk"
  | "minPhysAtk"
  | "maxPathAtk"
  | "minPathAtk"
  | "offPathMinAtk"
  | "formlessAtk"
  | "precisionRatePct"
  | "critRatePct"
  | "affinityRatePct"
  | "critDmgBonusPct"
  | "affinityDmgBonusPct"
  | "penetration"
  | "weaponDmgBoostPct"
  | "chargedDmgBoostPct"
  | "mysticDmgBoostPct"
  | "bossDmgBoostPct"
  | "agility"
  | "power"
  | "momentum"
  | "formlessPenetration"

export type SkillCategory = "light" | "heavy" | "charged" | "martial" | "switch" | "bleedDot"
export type RotationSource = "weapon1" | "weapon2" | "mystic"

export type TuningStatMeta = {
  key: TuningStatKey
  label: string
  shortLabel: string
  unit: "%" | ""
  maxAnchor: number
}

export type EnemyBracketSpec = {
  id: EnemyLevelBracket
  label: string
  levelRange: string
  resistancePct: number
  defense: number
  penTarget: number
  physAtkBenchmark: number
  soloLevel: number
  gearTier: number
  talentRank: number
  pathResistance: number
  judgementResistancePct: number
  penDivisor: number
  armorDivisor: number
  typeBonusDivisor: number
}

export type WeaponSkillSpec = {
  id: string
  name: string
  category: SkillCategory
  motionValue: number
  hits: number
  durationSec: number
  vitalityGain: number
  isBleedDot: boolean
}

export type WeaponDef = {
  id: string
  name: string
  cnName: string
  archetype: WeaponArchetype
  path: PathId
  subPath: SubPathId
  subPathLabel: string
  globalTier: TierRank
  cnTier: TierRank
  releasedGlobal: boolean
  role: string
  recommendedBuild: BuildArchetype
  baseScalingMultiplier: number
  hitsPerSecond: number
  pathScalingWeight: number
  bestPairIds: string[]
  recommendedGearSets: string[]
  recommendedInnerWays: string[]
  statPriorities: string[]
  skills: WeaponSkillSpec[]
}

export type GearSetBonuses = {
  precisionRatePct?: number
  critRatePct?: number
  effectiveCritBonusPct?: number
  critDmgPct?: number
  affinityRatePct?: number
  directAffinityRatePct?: number
  affinityDmgPct?: number
  physAtkPct?: number
  pathAtkPct?: number
  minPhysAtkFlat?: number
  maxPhysAtkFlat?: number
  dmgBonusPct?: number
  physDmgPct?: number
  pathDmgPct?: number
  hpDmgPct?: number
  bossDmgPct?: number
  lightHeavyDmgPct?: number
  penetrationFlat?: number
}

export type GearSetDef = {
  id: string
  name: string
  isWeaponAccessory: boolean
  twoPieceEffect: string
  fourPieceEffect: string
  bonuses: GearSetBonuses
}

export type InnerWayBonuses = {
  physAtkFlat?: number
  maxPhysAtkFlat?: number
  pathAtkFlat?: number
  precisionRatePct?: number
  critRatePct?: number
  directCritRatePct?: number
  critDmgPct?: number
  affinityRatePct?: number
  directAffinityRatePct?: number
  affinityDmgPct?: number
  dmgBonusPct?: number
  chargedDmgPct?: number
  martialDmgPct?: number
  penetrationFlat?: number
  dotDmgPct?: number
  bossDmgPct?: number
}

export type InnerWayTierEffect = {
  tier: number
  note: string
  bonuses: InnerWayBonuses
}

export type InnerWayDef = {
  id: string
  name: string
  pathScope: number
  tierRank: TierRank
  summary: string
  tiers: InnerWayTierEffect[]
}

export type EquippedInnerWay = {
  id: string
  tier: number
}

export type MysticSkillDef = {
  id: string
  name: string
  cnName: string
  tierRank: TierRank
  vitalityCost: number
  cooldownSec: number
  castSec: number
  parryCancelSec: number
  motionValue: number
  hits: number
  isDotField: boolean
  summary: string
}

export type TuningLine = {
  id: string
  stat: TuningStatKey
  value: number
  maxAnchor: number
  isFixedLine1: boolean
}

export type GearPiece = {
  slotId: GearSlotId
  name: string
  levelTier: number
  setId: string
  lines: TuningLine[]
  hasAttunement: boolean
  attunementStat: TuningStatKey
  attunementValue: number
  attunementMaxAnchor: number
}

export type CombatConditions = {
  enemyBracket: EnemyLevelBracket
  isBossTarget: boolean
  isTargetExhausted: boolean
  isTargetControlled: boolean
  hasHpShield: boolean
  foodBuffAtk: number
  foodBuffCritPct: number
  parryCancelMystic: boolean
  includeAttributeConversions: boolean
  divinecraft: DivinecraftId
  script: ScriptId
  bowRingSet: BowRingSetId
  foodBuff: FoodId
  includeArsenal: boolean
  includeOddities: boolean
  targetBelow40Qi: boolean
  targetAbove60Qi: boolean
  targetBelow40Hp: boolean
  targetAbove60Hp: boolean
  useMedicine: boolean
  disableBaseSystemStats: boolean
}

export type RotationEntry = {
  id: string
  source: RotationSource
  skillId: string
  useParryCancel: boolean
}

export type DirectStatOverrides = {
  enabled: boolean
  agility: number
  power: number
  momentum: number
  minPhysAtk: number
  maxPhysAtk: number
  minPathAtk: number
  maxPathAtk: number
  offPathMinAtk: number
  formlessAtk: number
  minFormlessAtk: number
  maxFormlessAtk: number
  bellstrikeMinAtk: number
  bellstrikeMaxAtk: number
  stonesplitMinAtk: number
  stonesplitMaxAtk: number
  silkbindMinAtk: number
  silkbindMaxAtk: number
  bamboocutMinAtk: number
  bamboocutMaxAtk: number
  precisionRatePct: number
  critRatePct: number
  directCritRatePct: number
  affinityRatePct: number
  directAffinityRatePct: number
  critDmgBonusPct: number
  affinityDmgBonusPct: number
  weaponDmgBoostPct: number
  primaryWeaponDmgBoostPct: number
  secondaryWeaponDmgBoostPct: number
  chargedDmgBoostPct: number
  mysticDmgBoostPct: number
  bossDmgBoostPct: number
  penetration: number
  bellstrikePenetration: number
  stonesplitPenetration: number
  silkbindPenetration: number
  bamboocutPenetration: number
  effectivePrecisionBonusPct: number
  effectiveCritBonusPct: number
  effectiveAffinityBonusPct: number
  abrasionDamageBonusPct: number
  physicalAttackBonusPct: number
  pathAttackBonusPct: number
  physDmgBoostPct: number
  pathDmgBoostPct: number
  bellstrikeDmgBoostPct: number
  stonesplitDmgBoostPct: number
  silkbindDmgBoostPct: number
  bamboocutDmgBoostPct: number
  hpDmgBoostPct: number
  dotDmgBoostPct?: number
  formlessPenetration: number
  maxHp: number
  body: number
  physicalDefense: number
  defense: number
}

export type BuildConfig = {
  id: string
  name: string
  serverRegion: ServerRegion
  weaponId: string
  secondaryWeaponId: string
  gearSlots: GearPiece[]
  innerWays: EquippedInnerWay[]
  equippedMysticIds: string[]
  rotation: RotationEntry[]
  conditions: CombatConditions
  directOverride: DirectStatOverrides
}

export type BuildPreset = {
  id: string
  name: string
  subtitle: string
  region: ServerRegion
  config: BuildConfig
}

export type ResolvedCombatStats = {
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
  effectivePrecisionPct: number
  uncappedPrecisionPct: number
  rawCritPct: number
  effectiveCritBonusPct: number
  cappedCritPct: number
  directCritPct: number
  finalCritPct: number
  rawAffinityPct: number
  effectiveAffinityBonusPct: number
  cappedAffinityPct: number
  directAffinityPct: number
  finalAffinityPct: number
  critDmgBonusPct: number
  affinityDmgBonusPct: number
  abrasionDamageBonusPct: number
  physicalAttackBonusPct: number
  pathAttackBonusPct: number
  weaponDmgBoostPct: number
  chargedDmgBoostPct: number
  mysticDmgBoostPct: number
  bossDmgBoostPct: number
  physDmgBoostPct: number
  pathDmgBoostPct: number
  hpDmgBoostPct: number
  dotDmgBoostPct: number
  penetration: number
  formlessPenetration: number
  expectedHawkwingStacks: number
  activeWeaponSetName: string
  activeArmorSetName: string
  activeWeaponSetCount: number
  activeArmorSetCount: number
}

export type HitProbabilities = {
  affinity: number
  crit: number
  normal: number
  abrasion: number
  critSqueezedPct: number
}

export type WaterfallStage = {
  stage: string
  detail: string
  value: number
}

export type DamageResult = {
  resolved: ResolvedCombatStats
  enemy: EnemyBracketSpec
  probabilities: HitProbabilities
  critMultiplier: number
  affinityMultiplier: number
  abrasionMultiplier: number
  dmgBonusMultiplier: number
  penetrationMultiplier: number
  divinecraftDotDps: number
  normalAvg: number
  critAvg: number
  affinityHit: number
  abrasionHit: number
  expectedDph: number
  dps: number
  burstDpsCeiling: number
  waterfall: WaterfallStage[]
}

export type RotationSkillResult = {
  id: string
  name: string
  source: RotationSource
  durationSec: number
  totalDamage: number
  vitalityDelta: number
  dpsSharePct: number
  notes: string
}

export type RotationResult = {
  skills: RotationSkillResult[]
  totalDamage: number
  totalDurationSec: number
  rotationDps: number
  vitalitySpent: number
  vitalityGenerated: number
  netVitality: number
  damagePerVitality: number
}

export type GearPieceAudit = {
  slotId: GearSlotId
  name: string
  rollValuePct: number
  grade: string
  bestRetuneLineId: string
  bestRetuneCurrentStat: string
  suggestedTargetStat: TuningStatKey
  estimatedGainPct: number
}

export type GraduationSummary = {
  graduationPct: number
  grade: string
  tierLabel: string
  bisReferenceDps: number
  pieceAudits: GearPieceAudit[]
}

export type MarginalUpgrade = {
  stat: TuningStatKey
  deltaLabel: string
  dpsGain: number
  dpsGainPct: number
  priority: "high" | "medium" | "low"
}

export type StatRecommendation = {
  id: string
  title: string
  status: "optimal" | "needs-work" | "overcapped"
  currentText: string
  targetText: string
  advice: string
}

export type MonteCarloSummary = {
  runCount: number
  durationSec: number
  minDps: number
  maxDps: number
  meanDps: number
  p5Dps: number
  p50Dps: number
  p75Dps: number
  p90Dps: number
  p95Dps: number
  p99Dps: number
  bestDps: number
  bins: Array<{ id: string; count: number; pct: number; midpoint: number }>
  outcomeShares: {
    abrasionPct: number
    normalPct: number
    critPct: number
    affinityPct: number
  }
}
