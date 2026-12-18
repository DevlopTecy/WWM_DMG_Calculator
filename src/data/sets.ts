import type { GearSetDef } from "@/engine/types"

export const GEAR_SETS: GearSetDef[] = [
  {
    "id": "hawkwing",
    "name": "Hawkwing",
    "isWeaponAccessory": true,
    "twoPieceEffect": "Affinity Rate +4.5%..8.0% (by Solo Level).",
    "fourPieceEffect": "Affinity hits grant 1 Hawk stack for 5s (max 5): +1.8% Physical & Bellstrike ATK per stack (+9.0% at 5 stacks).",
    "bonuses": {
      "affinityRatePct": 5.2,
      "physAtkPct": 9,
      "pathAtkPct": 9
    }
  },
  {
    "id": "ivorybloom",
    "name": "Ivorybloom",
    "isWeaponAccessory": true,
    "twoPieceEffect": "Critical Rate +9.0%..16.1% (by Solo Level).",
    "fourPieceEffect": "At 100% HP (retained 3s after Crit Heal): +5% Effective Crit Rate (post-Judgement) and +15% Critical DMG.",
    "bonuses": {
      "critRatePct": 10.4,
      "effectiveCritBonusPct": 5,
      "critDmgPct": 15
    }
  },
  {
    "id": "jadeware",
    "name": "Jadeware",
    "isWeaponAccessory": true,
    "twoPieceEffect": "Max Physical Attack +77.8..139.6 (by Solo Level).",
    "fourPieceEffect": "Martial Art grants 12s Jadeware: +10% Affinity DMG, plus +7.5% Direct Affinity when target Qi < 100% or Imbalanced.",
    "bonuses": {
      "directAffinityRatePct": 7.5,
      "affinityDmgPct": 10,
      "maxPhysAtkFlat": 90.6
    }
  },
  {
    "id": "mistwillow",
    "name": "Mistwillow",
    "isWeaponAccessory": true,
    "twoPieceEffect": "Precision Rate +8.0%..14.3% (by Solo Level).",
    "fourPieceEffect": "Refreshes on pursuit (2s CD) for 15s: +10% Physical & Silkbind DMG on Light, Ballistic, and Heavy attacks.",
    "bonuses": {
      "precisionRatePct": 9.3,
      "physDmgPct": 10,
      "pathDmgPct": 10
    }
  },
  {
    "id": "cleftpeak",
    "name": "Cleftpeak",
    "isWeaponAccessory": true,
    "twoPieceEffect": "Min Physical Attack +77.8..139.6 (by Solo Level).",
    "fourPieceEffect": "Hits stack Cleftpeak (5s, max 5): +1% HP DMG per stack (+5%), plus +8% HP DMG at 5 stacks for VC/Anxi.",
    "bonuses": {
      "minPhysAtkFlat": 90.6,
      "hpDmgPct": 8.5
    }
  },
  {
    "id": "starweave",
    "name": "Starweave",
    "isWeaponAccessory": true,
    "twoPieceEffect": "Min Physical Attack +77.8..139.6 (by Solo Level).",
    "fourPieceEffect": "Hits stack Stars Align up to 5x (+3% Martial Art / HP DMG per stack, +15% at 5 stacks).",
    "bonuses": {
      "minPhysAtkFlat": 90.6,
      "dmgBonusPct": 12
    }
  },
  {
    "id": "etherwrath",
    "name": "Etherwrath",
    "isWeaponAccessory": true,
    "twoPieceEffect": "Min Physical Attack +77.8..139.6 (by Solo Level).",
    "fourPieceEffect": "Direct damage stacks Etherwrath (8s, max 5): +1.2% all ATK per stack (+6%), plus +6 Penetration at 5 stacks.",
    "bonuses": {
      "physAtkPct": 6,
      "pathAtkPct": 6,
      "minPhysAtkFlat": 90.6,
      "penetrationFlat": 6
    }
  },
  {
    "id": "swift-gale",
    "name": "Swift Gale",
    "isWeaponAccessory": true,
    "twoPieceEffect": "Max Physical Attack +77.8..139.6 (by Solo Level).",
    "fourPieceEffect": "Airborne Heavy Attacks deal +10% damage and trigger knockdown (10s CD).",
    "bonuses": {
      "maxPhysAtkFlat": 90.6,
      "lightHeavyDmgPct": 10
    }
  },
  {
    "id": "cloudshear",
    "name": "Cloudshear",
    "isWeaponAccessory": true,
    "twoPieceEffect": "Min Physical Attack +77.8..139.6 (by Solo Level).",
    "fourPieceEffect": "Cloudshear: Wings (+6% Physical & all Attribute DMG Bonus, +6% Healing for 15s).",
    "bonuses": {
      "minPhysAtkFlat": 90.6,
      "physDmgPct": 6,
      "pathDmgPct": 6
    }
  },
  {
    "id": "swaying-heights",
    "name": "Swaying Heights",
    "isWeaponAccessory": true,
    "twoPieceEffect": "Min Physical Attack +77.8..139.6 (by Solo Level).",
    "fourPieceEffect": "Target HP > 50%: +5% HP DMG, +1% per 5% HP above 50% up to +10% HP DMG at >=75% HP.",
    "bonuses": {
      "minPhysAtkFlat": 90.6,
      "hpDmgPct": 10
    }
  },
  {
    "id": "frostgleam",
    "name": "Frostgleam",
    "isWeaponAccessory": true,
    "twoPieceEffect": "Critical DMG +4.0%.",
    "fourPieceEffect": "High-tier trial set adding +8% Crit DMG and +4% Boss DMG on sustained combo chains.",
    "bonuses": {
      "critDmgPct": 12,
      "bossDmgPct": 4
    }
  },
  {
    "id": "tiltrim",
    "name": "Tiltrim",
    "isWeaponAccessory": true,
    "twoPieceEffect": "Min Physical Attack +77.8..139.6 (by Solo Level).",
    "fourPieceEffect": "Grants Tiltrim stacks amplifying Charged/Affinity bursts (+12% Affinity DMG, +42 Max Phys equivalent).",
    "bonuses": {
      "affinityDmgPct": 12,
      "minPhysAtkFlat": 90.6
    }
  },
  {
    "id": "swallowcall",
    "name": "Swallowcall",
    "isWeaponAccessory": true,
    "twoPieceEffect": "Min Physical Attack +77.8..139.6 (by Solo Level).",
    "fourPieceEffect": "Light attacks +12% HP DMG; +6% Physical & Bamboocut DMG against depleted Qi.",
    "bonuses": {
      "minPhysAtkFlat": 90.6,
      "physDmgPct": 6,
      "pathDmgPct": 6,
      "hpDmgPct": 6
    }
  },
  {
    "id": "rainwhisper",
    "name": "Rainwhisper",
    "isWeaponAccessory": true,
    "twoPieceEffect": "Precision Rate +8.0%..14.3% (by Solo Level).",
    "fourPieceEffect": "+10% Critical DMG (+15% extra with active Shield -> +25% Crit DMG total).",
    "bonuses": {
      "precisionRatePct": 9.3,
      "critDmgPct": 25
    }
  },
  {
    "id": "eaglerise",
    "name": "Eaglerise",
    "isWeaponAccessory": false,
    "twoPieceEffect": "Physical Defense +39..69.8 (by Solo Level).",
    "fourPieceEffect": "Physical Defense +39..69.8; reduces incoming DoT damage and grants Eagle Guard stacks.",
    "bonuses": {}
  },
  {
    "id": "formbend",
    "name": "Formbend",
    "isWeaponAccessory": false,
    "twoPieceEffect": "Physical Defense +39..69.8 (by Solo Level).",
    "fourPieceEffect": "Physical Defense +39..69.8; gain 20% damage reduction above 85% Qi and Shield extension.",
    "bonuses": {}
  },
  {
    "id": "calmwaters",
    "name": "Calmwaters",
    "isWeaponAccessory": false,
    "twoPieceEffect": "Physical Defense +39..69.8 (by Solo Level).",
    "fourPieceEffect": "Physical Defense +39..69.8; Perfect Dodge chance to restore 3% Max HP and 10 Endurance.",
    "bonuses": {}
  },
  {
    "id": "beyond-the-chill",
    "name": "Beyond the Chill",
    "isWeaponAccessory": false,
    "twoPieceEffect": "Max HP +2,960..5,300 (by Solo Level).",
    "fourPieceEffect": "Max HP +2,960..5,300; Chillward reduces next burst hit by 40%.",
    "bonuses": {}
  },
  {
    "id": "moonflare",
    "name": "Moonflare",
    "isWeaponAccessory": false,
    "twoPieceEffect": "Max HP +2,960..5,300 (by Solo Level).",
    "fourPieceEffect": "Max HP +2,960..5,300; guarding attacks have 30% chance to grant a 10% Max HP Shield.",
    "bonuses": {}
  },
  {
    "id": "whirlsnow",
    "name": "Whirlsnow",
    "isWeaponAccessory": false,
    "twoPieceEffect": "Physical Defense +39..69.8 (by Solo Level).",
    "fourPieceEffect": "Physical Defense +39..69.8; amplifies emergency recovery heals by +25% Max HP.",
    "bonuses": {}
  },
  {
    "id": "agile-steps",
    "name": "Agile Steps",
    "isWeaponAccessory": false,
    "twoPieceEffect": "Max HP +2,960..5,300 (by Solo Level).",
    "fourPieceEffect": "Max HP +2,960..5,300; Deflection reduces incoming damage by 20% for 2s (up to 3 stacks).",
    "bonuses": {}
  },
  {
    "id": "flawless-defense",
    "name": "Flawless Defense",
    "isWeaponAccessory": false,
    "twoPieceEffect": "Physical Defense +39..69.8 (by Solo Level).",
    "fourPieceEffect": "Physical Defense +39..69.8; flat 5% damage reduction scaling up to +5% below 60% HP.",
    "bonuses": {}
  }
]
