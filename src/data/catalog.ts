import type {
  BowRingSetId,
  DivinecraftId,
  EnemyBracketSpec,
  EnemyLevelBracket,
  FoodId,
  GearSlotId,
  PathId,
  ScriptId,
  TuningStatKey,
  TuningStatMeta,
} from "@/engine/types"

export const TUNING_STAT_META: TuningStatMeta[] = [
  { key: "maxPhysAtk", label: "Max Physical ATK", shortLabel: "Max Phys", unit: "", maxAnchor: 90.6 },
  { key: "minPhysAtk", label: "Min Physical ATK", shortLabel: "Min Phys", unit: "", maxAnchor: 90.6 },
  { key: "maxPathAtk", label: "Max Matching Path ATK", shortLabel: "Max Path", unit: "", maxAnchor: 51.4 },
  { key: "minPathAtk", label: "Min Matching Path ATK", shortLabel: "Min Path", unit: "", maxAnchor: 51.4 },
  { key: "offPathMinAtk", label: "Off-Path Min ATK", shortLabel: "Off-Path", unit: "", maxAnchor: 51.4 },
  { key: "formlessAtk", label: "Formless (Void) ATK", shortLabel: "Formless", unit: "", maxAnchor: 51.4 },
  { key: "precisionRatePct", label: "Precision Rate", shortLabel: "Precision", unit: "%", maxAnchor: 9.4 },
  { key: "critRatePct", label: "Critical Rate", shortLabel: "Crit Rate", unit: "%", maxAnchor: 10.4 },
  { key: "affinityRatePct", label: "Affinity Rate", shortLabel: "Affinity", unit: "%", maxAnchor: 5.2 },
  { key: "critDmgBonusPct", label: "Critical DMG Bonus", shortLabel: "Crit DMG", unit: "%", maxAnchor: 14.0 },
  { key: "affinityDmgBonusPct", label: "Affinity DMG Bonus", shortLabel: "Aff DMG", unit: "%", maxAnchor: 14.0 },
  { key: "penetration", label: "Physical Penetration", shortLabel: "Phys Pen", unit: "", maxAnchor: 12.8 },
  { key: "weaponDmgBoostPct", label: "Weapon / Martial DMG Boost", shortLabel: "Wpn DMG", unit: "%", maxAnchor: 7.4 },
  { key: "chargedDmgBoostPct", label: "Armor Skill Attunement", shortLabel: "Armor Att", unit: "%", maxAnchor: 7.0 },
  { key: "mysticDmgBoostPct", label: "All Mystic Skill DMG", shortLabel: "Mys DMG", unit: "%", maxAnchor: 11.4 },
  { key: "bossDmgBoostPct", label: "Boss DMG Bonus", shortLabel: "Boss DMG", unit: "%", maxAnchor: 3.8 },
  { key: "agility", label: "Agility", shortLabel: "Agility", unit: "", maxAnchor: 57.4 },
  { key: "power", label: "Power", shortLabel: "Power", unit: "", maxAnchor: 57.4 },
  { key: "momentum", label: "Momentum", shortLabel: "Momentum", unit: "", maxAnchor: 57.4 },
  { key: "formlessPenetration", label: "Formless Penetration", shortLabel: "Form Pen", unit: "", maxAnchor: 15.2 },
]

export const TUNING_STAT_BY_KEY: Record<TuningStatKey, TuningStatMeta> = Object.fromEntries(
  TUNING_STAT_META.map(m => [m.key, m]),
) as Record<TuningStatKey, TuningStatMeta>

export function tierAffixAnchor(gearTier: number, key: TuningStatKey): number {
  let idx = 2
  if (gearTier <= 91) idx = 0
  else if (gearTier <= 96) idx = 1
  else if (gearTier <= 100) idx = 2
  else if (gearTier <= 105) idx = 3
  else if (gearTier <= 110) idx = 4
  else idx = 5

  const phys = [63.8, 77.8, 90.6, 105.6, 121.4, 139.6]
  const path = [36.2, 44.2, 51.4, 59.8, 68.8, 79.2]
  const attr = [40.4, 49.4, 57.4, 66.8, 76.8, 88.4]
  const prec = [6.6, 8.0, 9.4, 10.8, 12.4, 14.4]
  const crit = [7.4, 9.0, 10.4, 12.2, 14.0, 16.2]
  const aff = [4.4, 4.4, 5.2, 6.0, 7.0, 8.1]
  const wpnDmg = [5.2, 6.2, 7.4, 8.6, 9.8, 11.3]
  const armorAtt = [5.0, 6.0, 7.0, 8.0, 9.2, 10.6]
  const mysDmg = [8.0, 9.8, 11.4, 13.4, 15.4, 17.7]
  const bossDmg = [2.6, 3.2, 3.8, 4.4, 5.1, 5.9]
  const physPen = [9.0, 11.0, 12.8, 14.6, 16.8, 19.4]
  const formPen = [10.8, 13.0, 15.2, 17.4, 20.0, 23.0]

  switch (key) {
    case "maxPhysAtk":
    case "minPhysAtk":
      return phys[idx]
    case "maxPathAtk":
    case "minPathAtk":
    case "offPathMinAtk":
    case "formlessAtk":
      return path[idx]
    case "precisionRatePct":
      return prec[idx]
    case "critRatePct":
      return crit[idx]
    case "affinityRatePct":
      return aff[idx]
    case "critDmgBonusPct":
    case "affinityDmgBonusPct":
      return 14.0
    case "penetration":
      return physPen[idx]
    case "formlessPenetration":
      return formPen[idx]
    case "weaponDmgBoostPct":
      return wpnDmg[idx]
    case "chargedDmgBoostPct":
      return armorAtt[idx]
    case "mysticDmgBoostPct":
      return mysDmg[idx]
    case "bossDmgBoostPct":
      return bossDmg[idx]
    case "agility":
    case "power":
    case "momentum":
      return attr[idx]
  }
}

export const ENEMY_BRACKETS: EnemyBracketSpec[] = [
  { id: "BT17", label: "BT17 · Lv.96 Gear (Judge 65%)", levelRange: "BT17", resistancePct: 0, defense: 408, penTarget: 15, physAtkBenchmark: 3200, soloLevel: 17, gearTier: 96, talentRank: 13, pathResistance: 0, judgementResistancePct: 65, penDivisor: 1, armorDivisor: 1, typeBonusDivisor: 1 },
  { id: "BT18", label: "BT18 · Lv.100 Gear (Judge 85%)", levelRange: "BT18", resistancePct: 0, defense: 500, penTarget: 20, physAtkBenchmark: 3600, soloLevel: 18, gearTier: 100, talentRank: 14, pathResistance: 0, judgementResistancePct: 85, penDivisor: 1, armorDivisor: 1, typeBonusDivisor: 1 },
  { id: "BT19", label: "BT19 · Lv.100 Global Cap", levelRange: "BT19", resistancePct: 0, defense: 500, penTarget: 20, physAtkBenchmark: 3850, soloLevel: 19, gearTier: 100, talentRank: 15, pathResistance: 0, judgementResistancePct: 85, penDivisor: 1, armorDivisor: 1, typeBonusDivisor: 1 },
  { id: "BT20", label: "BT20 · Lv.105 Trial (Res 20/24)", levelRange: "BT20", resistancePct: 20, defense: 558, penTarget: 28, physAtkBenchmark: 4200, soloLevel: 20, gearTier: 105, talentRank: 16, pathResistance: 24, judgementResistancePct: 115, penDivisor: 1, armorDivisor: 1, typeBonusDivisor: 1 },
  { id: "BT21", label: "BT21 · Lv.105+ Trial (Res 20/24)", levelRange: "BT21", resistancePct: 20, defense: 558, penTarget: 28, physAtkBenchmark: 4400, soloLevel: 21, gearTier: 105, talentRank: 17, pathResistance: 24, judgementResistancePct: 115, penDivisor: 1, armorDivisor: 1, typeBonusDivisor: 1 },
  { id: "BT22", label: "BT22 · Lv.110 CN (Div 1.15x)", levelRange: "BT22", resistancePct: 25, defense: 619, penTarget: 32, physAtkBenchmark: 4700, soloLevel: 22, gearTier: 110, talentRank: 18, pathResistance: 30, judgementResistancePct: 145, penDivisor: 1.15, armorDivisor: 1.15, typeBonusDivisor: 1.15 },
  { id: "BT23", label: "BT23 · Lv.110+ CN (Div 1.15x)", levelRange: "BT23", resistancePct: 25, defense: 619, penTarget: 32, physAtkBenchmark: 4900, soloLevel: 23, gearTier: 110, talentRank: 19, pathResistance: 30, judgementResistancePct: 145, penDivisor: 1.15, armorDivisor: 1.15, typeBonusDivisor: 1.15 },
  { id: "BT24", label: "BT24 · Lv.115 CN (Div 1.32x)", levelRange: "BT24", resistancePct: 25, defense: 500, penTarget: 36, physAtkBenchmark: 5150, soloLevel: 24, gearTier: 115, talentRank: 20, pathResistance: 30, judgementResistancePct: 180, penDivisor: 1.3225, armorDivisor: 1.3225, typeBonusDivisor: 1.3225 },
  { id: "BT25", label: "BT25 · Lv.115 Apex CN (DEF 687)", levelRange: "BT25", resistancePct: 25, defense: 687, penTarget: 36, physAtkBenchmark: 5350, soloLevel: 25, gearTier: 115, talentRank: 21, pathResistance: 30, judgementResistancePct: 180, penDivisor: 1.3225, armorDivisor: 1.3225, typeBonusDivisor: 1.3225 },
]

export const ENEMY_BRACKET_BY_ID: Record<EnemyLevelBracket, EnemyBracketSpec> = Object.fromEntries(
  ENEMY_BRACKETS.map(b => [b.id, b]),
) as Record<EnemyLevelBracket, EnemyBracketSpec>

export const PATH_LABELS: Record<PathId, string> = {
  bellstrike: "Bellstrike",
  bamboocut: "Bamboocut",
  stonesplit: "Stonesplit",
  silkbind: "Silkbind",
}

export const SLOT_ORDER: GearSlotId[] = [
  "weapon1",
  "weapon2",
  "disc",
  "pendant",
  "helmet",
  "armor",
  "greaves",
  "wristguards",
]

export const SLOT_LABELS: Record<GearSlotId, string> = {
  weapon1: "Primary Weapon",
  weapon2: "Offhand Weapon",
  disc: "Disc",
  pendant: "Pendant",
  helmet: "Helmet",
  armor: "Chestpiece",
  greaves: "Greaves",
  wristguards: "Bracer",
}

export const DIVINECRAFT_OPTIONS: Array<{ id: DivinecraftId; label: string; note: string }> = [
  { id: "none", label: "None", note: "No Divinecraft infusion" },
  { id: "fire", label: "Fire (Burn)", note: "+1.5% HP DMG + 0.26 Fire DoT/s" },
  { id: "fireWater", label: "Fire + Water", note: "+1.5% HP DMG + Fire DoT" },
  { id: "firePoison", label: "Fire + Poison", note: "+1.5% HP DMG + Fire DoT" },
  { id: "waterFire", label: "Water + Fire", note: "+1.4% HP DMG" },
  { id: "waterPoison", label: "Water + Poison", note: "+1.0% HP DMG" },
  { id: "poisonFire", label: "Poison + Fire", note: "+1.4% HP DMG + 0.16 Poison DoT/s" },
  { id: "poisonWater", label: "Poison + Water", note: "+1.0% HP DMG + Poison DoT" },
]

export const SCRIPT_OPTIONS: Array<{ id: ScriptId; label: string; note: string }> = [
  { id: "none", label: "None", note: "No tactical script" },
  { id: "wraithstrike", label: "Wraithstrike", note: "+10% Crit DMG when Target <40% Qi" },
  { id: "voidrot", label: "Voidrot", note: "+10% Affinity DMG when Target <40% Qi" },
  { id: "convergence", label: "Convergence", note: "+15% Path DMG when Target >60% Qi" },
  { id: "opportunity", label: "Opportunity", note: "+10% Crit DMG when Target <40% HP" },
  { id: "detachment", label: "Detachment", note: "+10% Affinity DMG when Target <40% HP" },
  { id: "insight", label: "Insight", note: "+15% Mystic DMG when Target >60% HP" },
  { id: "waveborn", label: "Waveborn", note: "+10% unconditional Crit DMG" },
  { id: "clearfall", label: "Clearfall", note: "+10% unconditional Affinity DMG" },
  { id: "voidsky", label: "Voidsky", note: "+7% unconditional Crit DMG" },
  { id: "soullink", label: "Soullink", note: "+7% unconditional Affinity DMG" },
  { id: "clarity", label: "Clarity", note: "+20% Crit DMG with Medicine" },
  { id: "honedBlade", label: "Honed Blade", note: "+20% Affinity DMG with Medicine" },
  { id: "dusting", label: "Dusting", note: "+20% Mystic DMG with Medicine" },
  { id: "purewrath", label: "Purewrath", note: "+8% Mystic DMG" },
]

export const BOW_RING_OPTIONS: Array<{ id: BowRingSetId; label: string; note: string }> = [
  { id: "none", label: "None", note: "No Bow/Ring passive" },
  { id: "precision", label: "Precision Ring", note: "+4.0%..7.2% Precision by Solo Lv" },
  { id: "critical", label: "Critical Ring", note: "+4.5%..8.0% Crit Rate by Solo Lv" },
  { id: "affinity", label: "Affinity Ring", note: "+2.2%..4.0% Affinity Rate by Solo Lv" },
]

export const FOOD_OPTIONS: Array<{ id: FoodId; label: string; note: string }> = [
  { id: "none", label: "None", note: "No combat food" },
  { id: "simmeringFishSlices", label: "Simmering Fish Slices", note: "+140..240 Min / +280..480 Max Phys" },
  { id: "swallowsAgility", label: "Swallow's Agility", note: "Custom Agility food" },
  { id: "custom", label: "Custom Food Buff", note: "Manual +ATK & +Crit %" },
]
