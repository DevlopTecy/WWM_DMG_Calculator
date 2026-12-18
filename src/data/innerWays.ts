import type { InnerWayDef } from "@/engine/types"

export const INNER_WAYS: InnerWayDef[] = [
  {
    "id": "morale-chant",
    "name": "Morale Chant",
    "pathScope": -1,
    "tierRank": "T0.5",
    "summary": "Universal Yi River staple. Attacking or healing grants up to 5 Yi River stacks for Physical DMG, Penetration, and T5 Direct Crit Rate.",
    "tiers": [
      {
        "tier": 0,
        "note": "Base Yi River: 80% chance on hit/heal to gain +1% Physical DMG (5 stacks = +5% DMG).",
        "bonuses": {
          "dmgBonusPct": 5
        }
      },
      {
        "tier": 1,
        "note": "T1: Yi River stacks add +8 Physical Penetration at max stacks.",
        "bonuses": {
          "penetrationFlat": 8
        }
      },
      {
        "tier": 2,
        "note": "T2: Faster stack ramp and +1% Physical DMG.",
        "bonuses": {
          "dmgBonusPct": 1
        }
      },
      {
        "tier": 3,
        "note": "T3: +6 Physical Penetration on Yi River uptime.",
        "bonuses": {
          "penetrationFlat": 6
        }
      },
      {
        "tier": 4,
        "note": "T4: +1% Physical DMG amplification at 5 stacks (+7% total).",
        "bonuses": {
          "dmgBonusPct": 1
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +4.6% Direct Crit Rate (bypasses Resistance divisor).",
        "bonuses": {
          "directCritRatePct": 4.6
        }
      },
      {
        "tier": 6,
        "note": "Max T6: Pre-stacked in boss pulls; +0.8% Direct Crit Rate and +6 Phys Pen.",
        "bonuses": {
          "directCritRatePct": 0.8,
          "penetrationFlat": 6
        }
      }
    ]
  },
  {
    "id": "sword-horizon",
    "name": "Sword Horizon",
    "pathScope": 0,
    "tierRank": "S",
    "summary": "Strategic Sword keystone. Triggers Crisscrossing / Crosswind follow-up slashes that detonate 5 Bleed stacks and add Direct Phys Pen.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: Enables Crosswind Blade follow-up after Strategic Sword skills (+8% Bleed/DoT DMG).",
        "bonuses": {
          "dotDmgPct": 8
        }
      },
      {
        "tier": 1,
        "note": "T1: Crosswind consumes 5 Bleed stacks for burst (+4% Affinity DMG).",
        "bonuses": {
          "affinityDmgPct": 4
        }
      },
      {
        "tier": 2,
        "note": "T2: +4% Bleed/DoT DMG scaling.",
        "bonuses": {
          "dotDmgPct": 4
        }
      },
      {
        "tier": 3,
        "note": "T3: Refunds Endurance on Bleed detonation (+4% Affinity DMG).",
        "bonuses": {
          "affinityDmgPct": 4
        }
      },
      {
        "tier": 4,
        "note": "T4: Crosswind AoE widens (+4% Bleed/DoT DMG).",
        "bonuses": {
          "dotDmgPct": 4
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +5.6 Phys Pen on Strategic Sword follow-ups.",
        "bonuses": {
          "penetrationFlat": 5.6
        }
      },
      {
        "tier": 6,
        "note": "Max T6: Retains 1 Bleed stack on detonation; +2.4 Phys Pen and +4% DoT DMG.",
        "bonuses": {
          "penetrationFlat": 2.4,
          "dotDmgPct": 4
        }
      }
    ]
  },
  {
    "id": "sword-morph",
    "name": "Sword Morph",
    "pathScope": 0,
    "tierRank": "S",
    "summary": "Nameless Sword signature. Unleashes triple sword-energy waves while shielded and grants +2.3% Direct Affinity Rate at T5.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: With Qi Shield active, Lv2 Charged Vagrant Sword fires triple waves (+10% Charged DMG).",
        "bonuses": {
          "chargedDmgPct": 10
        }
      },
      {
        "tier": 1,
        "note": "T1: Spend extra Endurance for +4% Charged Skill DMG.",
        "bonuses": {
          "chargedDmgPct": 4
        }
      },
      {
        "tier": 2,
        "note": "T2: Energy wave pierce adds +2% DMG Bonus.",
        "bonuses": {
          "dmgBonusPct": 2
        }
      },
      {
        "tier": 3,
        "note": "T3: Faster charge cadence (+4% Charged DMG).",
        "bonuses": {
          "chargedDmgPct": 4
        }
      },
      {
        "tier": 4,
        "note": "T4: +2% DMG Bonus while Qi Shield persists.",
        "bonuses": {
          "dmgBonusPct": 2
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +2.3% Direct Affinity Rate.",
        "bonuses": {
          "directAffinityRatePct": 2.3
        }
      },
      {
        "tier": 6,
        "note": "Max T6: Triple waves fire without full shield lock; +0.6% Direct Affinity and +4% Charged DMG.",
        "bonuses": {
          "directAffinityRatePct": 0.6,
          "chargedDmgPct": 4
        }
      }
    ]
  },
  {
    "id": "bitter-seasons",
    "name": "Bitter Seasons",
    "pathScope": -1,
    "tierRank": "S",
    "summary": "Applies stacking Poison & Armor-Shred debuffs on rapid strikes, boosting effective Penetration and DoT damage on raid bosses.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: Attacks inflict Poison shredding target defense (+6 Phys Pen, +4% DoT DMG).",
        "bonuses": {
          "penetrationFlat": 6,
          "dotDmgPct": 4
        }
      },
      {
        "tier": 1,
        "note": "T1: Increases max Poison stacks (+4 Phys Pen, +2% DoT DMG).",
        "bonuses": {
          "penetrationFlat": 4,
          "dotDmgPct": 2
        }
      },
      {
        "tier": 2,
        "note": "T2: Poison ticks extend Bleed windows (+4 Phys Pen, +2% DoT DMG).",
        "bonuses": {
          "penetrationFlat": 4,
          "dotDmgPct": 2
        }
      },
      {
        "tier": 3,
        "note": "T3: Deepens armor shred at 5 stacks (+4 Phys Pen, +2% DMG Bonus).",
        "bonuses": {
          "dmgBonusPct": 2,
          "penetrationFlat": 4
        }
      },
      {
        "tier": 4,
        "note": "T4: Higher proc cadence (+4 Phys Pen, +2% DoT DMG).",
        "bonuses": {
          "penetrationFlat": 4,
          "dotDmgPct": 2
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +5 Phys Pen shred and +2% DMG Bonus (+27 Phys Pen total).",
        "bonuses": {
          "dmgBonusPct": 2,
          "penetrationFlat": 5
        }
      },
      {
        "tier": 6,
        "note": "Max T6: Instant max-stack Poison burst on Martial cast (+5 Phys Pen, +4% DoT DMG).",
        "bonuses": {
          "penetrationFlat": 5,
          "dotDmgPct": 4
        }
      }
    ]
  },
  {
    "id": "echoes-of-oblivion",
    "name": "Echoes of Oblivion",
    "pathScope": 1,
    "tierRank": "S",
    "summary": "Bamboocut - Wind pursuit keystone. Light attacks apply Sin & Karma debuffs that bypass defense and amplify Critical bursts.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: Flamelash light attacks apply Sin & Karma stacks (+2.5% Crit Rate, +5% Crit DMG).",
        "bonuses": {
          "critRatePct": 2.5,
          "critDmgPct": 5
        }
      },
      {
        "tier": 1,
        "note": "T1: Sin & Karma bypass partial armor (+5 Phys Pen, +2% Crit DMG).",
        "bonuses": {
          "critDmgPct": 2,
          "penetrationFlat": 5
        }
      },
      {
        "tier": 2,
        "note": "T2: Extended Karma burst window (+1.5% Crit Rate, +3% Crit DMG).",
        "bonuses": {
          "critRatePct": 1.5,
          "critDmgPct": 3
        }
      },
      {
        "tier": 3,
        "note": "T3: Faster Sin buildup on multi-hit flurries (+4 Phys Pen, +2% Crit DMG).",
        "bonuses": {
          "critDmgPct": 2,
          "penetrationFlat": 4
        }
      },
      {
        "tier": 4,
        "note": "T4: Adds +1.5% Crit Rate and +3% Crit DMG.",
        "bonuses": {
          "critRatePct": 1.5,
          "critDmgPct": 3
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +3.0% Direct Crit Rate and +5 Phys Pen.",
        "bonuses": {
          "directCritRatePct": 3,
          "penetrationFlat": 5
        }
      },
      {
        "tier": 6,
        "note": "Max T6: Sin/Karma auto-detonate on switch (+0.8% Direct Crit, +3% Crit DMG, +4 Phys Pen).",
        "bonuses": {
          "directCritRatePct": 0.8,
          "critDmgPct": 3,
          "penetrationFlat": 4
        }
      }
    ]
  },
  {
    "id": "battle-anthem",
    "name": "Battle Anthem",
    "pathScope": -1,
    "tierRank": "S",
    "summary": "Empowers Charged Skills across all weapon paths, adding Boss DMG and Charged Crit follow-through.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: Charged Skills deal +8% bonus DMG and +2% Boss DMG.",
        "bonuses": {
          "chargedDmgPct": 8,
          "bossDmgPct": 2
        }
      },
      {
        "tier": 1,
        "note": "T1: +2% Charged Skill DMG and +1% Boss DMG.",
        "bonuses": {
          "chargedDmgPct": 2,
          "bossDmgPct": 1
        }
      },
      {
        "tier": 2,
        "note": "T2: +4% Crit DMG on Charged follow-through.",
        "bonuses": {
          "critDmgPct": 4
        }
      },
      {
        "tier": 3,
        "note": "T3: +3% Charged Skill DMG and +1.5% Boss DMG.",
        "bonuses": {
          "chargedDmgPct": 3,
          "bossDmgPct": 1.5
        }
      },
      {
        "tier": 4,
        "note": "T4: +3% Crit DMG and +2% Charged Skill DMG.",
        "bonuses": {
          "critDmgPct": 3,
          "chargedDmgPct": 2
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +3% Charged DMG, +2.5% Boss DMG, +3% Crit DMG.",
        "bonuses": {
          "critDmgPct": 3,
          "chargedDmgPct": 3,
          "bossDmgPct": 2.5
        }
      },
      {
        "tier": 6,
        "note": "Max T6: +3% Charged DMG, +1.5% Boss DMG, +3% Crit DMG.",
        "bonuses": {
          "critDmgPct": 3,
          "chargedDmgPct": 3,
          "bossDmgPct": 1.5
        }
      }
    ]
  },
  {
    "id": "fivefold-bleed",
    "name": "Fivefold Bleed",
    "pathScope": -1,
    "tierRank": "S",
    "summary": "Adds a secondary Weeping Blood DoT layer that stacks to 5 and erupts for Piercing burst damage.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: Hits apply Weeping Blood; 5 stacks burst for Piercing DMG (+6% DoT DMG).",
        "bonuses": {
          "dotDmgPct": 6
        }
      },
      {
        "tier": 1,
        "note": "T1: Higher proc rate (+3% Affinity DMG, +2% DoT DMG).",
        "bonuses": {
          "affinityDmgPct": 3,
          "dotDmgPct": 2
        }
      },
      {
        "tier": 2,
        "note": "T2: Burst scales with Physical ATK (+25 Max Phys ATK, +2% DoT DMG).",
        "bonuses": {
          "maxPhysAtkFlat": 25,
          "dotDmgPct": 2
        }
      },
      {
        "tier": 3,
        "note": "T3: Expired stacks still trigger partial burst (+3% Affinity DMG, +2% DoT DMG).",
        "bonuses": {
          "affinityDmgPct": 3,
          "dotDmgPct": 2
        }
      },
      {
        "tier": 4,
        "note": "T4: Eruption can Crit/Affinity (+20 Max Phys ATK, +2% DoT DMG).",
        "bonuses": {
          "maxPhysAtkFlat": 20,
          "dotDmgPct": 2
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +4% Affinity DMG, +4% DoT DMG, +25 Max Phys ATK.",
        "bonuses": {
          "maxPhysAtkFlat": 25,
          "affinityDmgPct": 4,
          "dotDmgPct": 4
        }
      },
      {
        "tier": 6,
        "note": "Max T6: Dual Weeping Blood procs on Martial skills (+4% DoT DMG, +25 Max Phys ATK).",
        "bonuses": {
          "maxPhysAtkFlat": 25,
          "dotDmgPct": 4
        }
      }
    ]
  },
  {
    "id": "wolfchasers-art",
    "name": "Wolfchaser's Art",
    "pathScope": 0,
    "tierRank": "S",
    "summary": "Heavenquaker Spear cornerstone. Multi-hit flurries extend Bleed timers and ramp +5.2% Affinity DMG at T5.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: Sober Sorrow reaches max Springless/Riverflow stacks faster (+4% Martial DMG).",
        "bonuses": {
          "martialDmgPct": 4
        }
      },
      {
        "tier": 1,
        "note": "T1: Consecutive hits add +2% Martial DMG.",
        "bonuses": {
          "martialDmgPct": 2
        }
      },
      {
        "tier": 2,
        "note": "T2: Extends Bleed duration on target (+2% Boss DMG).",
        "bonuses": {
          "bossDmgPct": 2
        }
      },
      {
        "tier": 3,
        "note": "T3: Flurry finishers gain +2% Martial DMG.",
        "bonuses": {
          "martialDmgPct": 2
        }
      },
      {
        "tier": 4,
        "note": "T4: Faster stack ramp (+2% Martial DMG, +2% Boss DMG).",
        "bonuses": {
          "martialDmgPct": 2,
          "bossDmgPct": 2
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +5.2% Affinity DMG.",
        "bonuses": {
          "affinityDmgPct": 5.2
        }
      },
      {
        "tier": 6,
        "note": "Max T6: Instant max stacks on Spear Martial cast (+2.0% Affinity DMG, +2% Martial DMG).",
        "bonuses": {
          "affinityDmgPct": 2,
          "martialDmgPct": 2
        }
      }
    ]
  },
  {
    "id": "adaptive-steel",
    "name": "Adaptive Steel",
    "pathScope": -1,
    "tierRank": "A",
    "summary": "Weapon-switch specialist. Grants Physical Penetration and Path ATK buffs immediately after swapping between primary and secondary weapons.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: Switching weapons grants +40 Path ATK for 6s.",
        "bonuses": {
          "pathAtkFlat": 40
        }
      },
      {
        "tier": 1,
        "note": "T1: Switch buff extends to 8s (+20 Path ATK, +4 Phys Pen).",
        "bonuses": {
          "pathAtkFlat": 20,
          "penetrationFlat": 4
        }
      },
      {
        "tier": 2,
        "note": "T2: +2.5% Martial DMG after weapon switch.",
        "bonuses": {
          "martialDmgPct": 2.5
        }
      },
      {
        "tier": 3,
        "note": "T3: Switch attacks refund Endurance (+20 Path ATK, +4 Phys Pen).",
        "bonuses": {
          "pathAtkFlat": 20,
          "penetrationFlat": 4
        }
      },
      {
        "tier": 4,
        "note": "T4: +2% Martial DMG and +20 Path ATK.",
        "bonuses": {
          "pathAtkFlat": 20,
          "martialDmgPct": 2
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +20 Path ATK, +5 Phys Pen, +2% Martial DMG.",
        "bonuses": {
          "pathAtkFlat": 20,
          "martialDmgPct": 2,
          "penetrationFlat": 5
        }
      },
      {
        "tier": 6,
        "note": "Max T6: Dual-weapon buff persists across swaps (+20 Path ATK, +4 Phys Pen).",
        "bonuses": {
          "pathAtkFlat": 20,
          "penetrationFlat": 4
        }
      }
    ]
  },
  {
    "id": "insightful-strike",
    "name": "Insightful Strike",
    "pathScope": -1,
    "tierRank": "A",
    "summary": "Rewards precision timing and weak-spot hits with elevated Precision Rate, Crit consistency, and Martial Art damage.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: Precision Rate +2.5% and Martial DMG +2%.",
        "bonuses": {
          "precisionRatePct": 2.5,
          "martialDmgPct": 2
        }
      },
      {
        "tier": 1,
        "note": "T1: Precision Rate +1.5% and Crit Rate +1.5%.",
        "bonuses": {
          "precisionRatePct": 1.5,
          "critRatePct": 1.5
        }
      },
      {
        "tier": 2,
        "note": "T2: Precision Rate +1.5% and Martial DMG +1.5%.",
        "bonuses": {
          "precisionRatePct": 1.5,
          "martialDmgPct": 1.5
        }
      },
      {
        "tier": 3,
        "note": "T3: Direct Crit Rate +1.4% and Crit Rate +1.0%.",
        "bonuses": {
          "critRatePct": 1,
          "directCritRatePct": 1.4
        }
      },
      {
        "tier": 4,
        "note": "T4: Precision Rate +1.0% and Martial DMG +1.5%.",
        "bonuses": {
          "precisionRatePct": 1,
          "martialDmgPct": 1.5
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +1.5% Direct Crit Rate, +1.5% Precision, +2% Martial DMG.",
        "bonuses": {
          "precisionRatePct": 1.5,
          "directCritRatePct": 1.5,
          "martialDmgPct": 2
        }
      },
      {
        "tier": 6,
        "note": "Max T6: +1.0% Direct Crit Rate, +1.5% Precision, +1.5% Crit Rate.",
        "bonuses": {
          "precisionRatePct": 1.5,
          "critRatePct": 1.5,
          "directCritRatePct": 1
        }
      }
    ]
  },
  {
    "id": "breaking-point",
    "name": "Breaking Point",
    "pathScope": -1,
    "tierRank": "S",
    "summary": "Exhaustion-window burst powerhouse. Critical hits on Exhausted bosses stack Disintegration for Crit DMG, Phys Pen, and +4.1% T5 Direct Crit.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: Crits on Exhausted targets stack Disintegration (+9% Crit DMG, +12 Phys Pen).",
        "bonuses": {
          "critDmgPct": 9,
          "penetrationFlat": 12
        }
      },
      {
        "tier": 1,
        "note": "T1: +2% Crit DMG and +4 Phys Pen on Disintegration.",
        "bonuses": {
          "critDmgPct": 2,
          "penetrationFlat": 4
        }
      },
      {
        "tier": 2,
        "note": "T2: +2% Crit DMG and +4 Phys Pen.",
        "bonuses": {
          "critDmgPct": 2,
          "penetrationFlat": 4
        }
      },
      {
        "tier": 3,
        "note": "T3: Disintegration stacks persist 5s (+2% Crit DMG, +4 Phys Pen).",
        "bonuses": {
          "critDmgPct": 2,
          "penetrationFlat": 4
        }
      },
      {
        "tier": 4,
        "note": "T4: +6 Phys Pen during Exhaustion burst.",
        "bonuses": {
          "penetrationFlat": 6
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +4.1% Direct Crit Rate on Exhaustion.",
        "bonuses": {
          "directCritRatePct": 4.1
        }
      },
      {
        "tier": 6,
        "note": "Max T6: Triggers early at 50% Qi break (+0.8% Direct Crit, +3% Crit DMG, +4 Phys Pen).",
        "bonuses": {
          "directCritRatePct": 0.8,
          "critDmgPct": 3,
          "penetrationFlat": 4
        }
      }
    ]
  },
  {
    "id": "mountains-might",
    "name": "Mountain's Might",
    "pathScope": 0,
    "tierRank": "A",
    "summary": "Nameless Spear enabler. Refunds Endurance on Qiankun’s Lock and boosts Charged Spear flurry damage and Physical ATK.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: Qiankun's Lock restores Endurance and grants +6% Charged DMG.",
        "bonuses": {
          "chargedDmgPct": 6
        }
      },
      {
        "tier": 1,
        "note": "T1: +25 Physical ATK during Endless Thrusts (+2% Charged DMG).",
        "bonuses": {
          "physAtkFlat": 25,
          "chargedDmgPct": 2
        }
      },
      {
        "tier": 2,
        "note": "T2: +20 Physical ATK and +2% Charged DMG.",
        "bonuses": {
          "physAtkFlat": 20,
          "chargedDmgPct": 2
        }
      },
      {
        "tier": 3,
        "note": "T3: Posture shred adds +2% Boss DMG and +2% Charged DMG.",
        "bonuses": {
          "chargedDmgPct": 2,
          "bossDmgPct": 2
        }
      },
      {
        "tier": 4,
        "note": "T4: +20 Physical ATK and +2% Charged DMG.",
        "bonuses": {
          "physAtkFlat": 20,
          "chargedDmgPct": 2
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +25 Physical ATK, +2% Charged DMG, +2% Boss DMG.",
        "bonuses": {
          "physAtkFlat": 25,
          "chargedDmgPct": 2,
          "bossDmgPct": 2
        }
      },
      {
        "tier": 6,
        "note": "Max T6: Zero Endurance drain for 4s after Lock (+25 Phys ATK, +2% Charged DMG).",
        "bonuses": {
          "physAtkFlat": 25,
          "chargedDmgPct": 2
        }
      }
    ]
  },
  {
    "id": "fury-harvest",
    "name": "Fury Harvest",
    "pathScope": 1,
    "tierRank": "S",
    "summary": "Bamboocut endgame DPS engine. Converts rapid multi-hit combos into stacking Crit DMG, Direct Crit, and Vitality generation.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: Every 6 hits builds Fury Harvest (+5% Crit DMG, +2% Martial DMG).",
        "bonuses": {
          "critDmgPct": 5,
          "martialDmgPct": 2
        }
      },
      {
        "tier": 1,
        "note": "T1: Faster stack threshold (+3% Crit DMG, +1% Martial DMG).",
        "bonuses": {
          "critDmgPct": 3,
          "martialDmgPct": 1
        }
      },
      {
        "tier": 2,
        "note": "T2: +2% Crit DMG and +1.2% Direct Crit Rate.",
        "bonuses": {
          "directCritRatePct": 1.2,
          "critDmgPct": 2
        }
      },
      {
        "tier": 3,
        "note": "T3: Max stacks add +2% Boss DMG and +1.5% Martial DMG.",
        "bonuses": {
          "martialDmgPct": 1.5,
          "bossDmgPct": 2
        }
      },
      {
        "tier": 4,
        "note": "T4: +3% Crit DMG and +1.5% Martial DMG.",
        "bonuses": {
          "critDmgPct": 3,
          "martialDmgPct": 1.5
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +2.0% Direct Crit Rate (+3.2% total), +2% Crit DMG, +2% Boss DMG.",
        "bonuses": {
          "directCritRatePct": 2,
          "critDmgPct": 2,
          "bossDmgPct": 2
        }
      },
      {
        "tier": 6,
        "note": "Max T6: Grants bonus Vitality on max Fury stacks (+0.8% Direct Crit, +3% Crit DMG).",
        "bonuses": {
          "directCritRatePct": 0.8,
          "critDmgPct": 3
        }
      }
    ]
  },
  {
    "id": "vital-leech",
    "name": "Vital Leech",
    "pathScope": -1,
    "tierRank": "A",
    "summary": "Sustain-oriented Inner Way that restores HP on Execution/Martial hits while maintaining steady Physical ATK and DMG Bonus.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: Restores 3% Max HP on Executions (+2% DMG Bonus).",
        "bonuses": {
          "dmgBonusPct": 2
        }
      },
      {
        "tier": 1,
        "note": "T1: +25 Physical ATK above 70% HP (+1% DMG Bonus).",
        "bonuses": {
          "physAtkFlat": 25,
          "dmgBonusPct": 1
        }
      },
      {
        "tier": 2,
        "note": "T2: Leech triggers on Martial finishers (+20 Phys ATK, +1% DMG Bonus).",
        "bonuses": {
          "physAtkFlat": 20,
          "dmgBonusPct": 1
        }
      },
      {
        "tier": 3,
        "note": "T3: +20 Physical ATK.",
        "bonuses": {
          "physAtkFlat": 20
        }
      },
      {
        "tier": 4,
        "note": "T4: +1% DMG Bonus and +15 Phys ATK.",
        "bonuses": {
          "physAtkFlat": 15,
          "dmgBonusPct": 1
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +2% Precision Rate, +1% DMG Bonus, +15 Phys ATK.",
        "bonuses": {
          "physAtkFlat": 15,
          "precisionRatePct": 2,
          "dmgBonusPct": 1
        }
      },
      {
        "tier": 6,
        "note": "Max T6: Full raid sustain synergy (+1% Precision, +1% DMG Bonus, +20 Phys ATK).",
        "bonuses": {
          "physAtkFlat": 20,
          "precisionRatePct": 1,
          "dmgBonusPct": 1
        }
      }
    ]
  },
  {
    "id": "blossom-barrage",
    "name": "Blossom Barrage",
    "pathScope": 3,
    "tierRank": "A",
    "summary": "Silkbind ranged & aerial amplifier. Boosts projectile fan/umbrella/drum damage and applies petal vulnerability stacks.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: Ranged & aerial Silkbind attacks gain +4% Martial DMG.",
        "bonuses": {
          "martialDmgPct": 4
        }
      },
      {
        "tier": 1,
        "note": "T1: +35 Silkbind Path ATK and +1% Martial DMG.",
        "bonuses": {
          "pathAtkFlat": 35,
          "martialDmgPct": 1
        }
      },
      {
        "tier": 2,
        "note": "T2: +2.0% Crit Rate on ranged volleys.",
        "bonuses": {
          "critRatePct": 2
        }
      },
      {
        "tier": 3,
        "note": "T3: Applies Petal Vulnerability (+25 Path ATK, +2% Martial DMG).",
        "bonuses": {
          "pathAtkFlat": 25,
          "martialDmgPct": 2
        }
      },
      {
        "tier": 4,
        "note": "T4: +4% Crit DMG and +1.5% Crit Rate.",
        "bonuses": {
          "critRatePct": 1.5,
          "critDmgPct": 4
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +40 Path ATK, +4% Crit DMG, +2% Martial DMG.",
        "bonuses": {
          "pathAtkFlat": 40,
          "critDmgPct": 4,
          "martialDmgPct": 2
        }
      },
      {
        "tier": 6,
        "note": "Max T6: Extra blossom volley on every 3rd skill (+25 Path ATK, +2% Martial DMG, +1.5% Crit Rate).",
        "bonuses": {
          "pathAtkFlat": 25,
          "critRatePct": 1.5,
          "martialDmgPct": 2
        }
      }
    ]
  },
  {
    "id": "vendetta",
    "name": "Vendetta",
    "pathScope": 1,
    "tierRank": "A",
    "summary": "Rope-Dart & pursuit marker. Extends Vendetta debuff duration so Bamboocut light chains deal elevated Boss DMG.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: Extends Vendetta mark duration (+3% Boss DMG).",
        "bonuses": {
          "bossDmgPct": 3
        }
      },
      {
        "tier": 1,
        "note": "T1: Marked targets take +30 Bamboocut Path ATK (+1% Boss DMG).",
        "bonuses": {
          "pathAtkFlat": 30,
          "bossDmgPct": 1
        }
      },
      {
        "tier": 2,
        "note": "T2: +2.0% Crit Rate against marked targets.",
        "bonuses": {
          "critRatePct": 2
        }
      },
      {
        "tier": 3,
        "note": "T3: Pursuit attacks gain +25 Path ATK and +1.5% Boss DMG.",
        "bonuses": {
          "pathAtkFlat": 25,
          "bossDmgPct": 1.5
        }
      },
      {
        "tier": 4,
        "note": "T4: Reduced tether cooldown (+1.5% Crit Rate, +1.5% Boss DMG).",
        "bonuses": {
          "critRatePct": 1.5,
          "bossDmgPct": 1.5
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +35 Path ATK, +5% Crit DMG, +1% Boss DMG.",
        "bonuses": {
          "pathAtkFlat": 35,
          "critDmgPct": 5,
          "bossDmgPct": 1
        }
      },
      {
        "tier": 6,
        "note": "Max T6: Mark refreshes on weapon switch (+25 Path ATK, +3% Crit DMG).",
        "bonuses": {
          "pathAtkFlat": 25,
          "critDmgPct": 3
        }
      }
    ]
  },
  {
    "id": "seasonal-edge",
    "name": "Seasonal Edge",
    "pathScope": -1,
    "tierRank": "A",
    "summary": "Rotating seasonal cadence passive that cycles between Crit, Affinity, and Path ATK amps across extended raid fights.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: Cycles seasonal stance every 8s (+2% DMG Bonus).",
        "bonuses": {
          "dmgBonusPct": 2
        }
      },
      {
        "tier": 1,
        "note": "T1: +1.8% Crit Rate and +1.4% Affinity Rate.",
        "bonuses": {
          "critRatePct": 1.8,
          "affinityRatePct": 1.4
        }
      },
      {
        "tier": 2,
        "note": "T2: +35 Path ATK during active seasons.",
        "bonuses": {
          "pathAtkFlat": 35
        }
      },
      {
        "tier": 3,
        "note": "T3: +1.5% DMG Bonus and +25 Path ATK.",
        "bonuses": {
          "pathAtkFlat": 25,
          "dmgBonusPct": 1.5
        }
      },
      {
        "tier": 4,
        "note": "T4: +3% Crit DMG and +3% Affinity DMG.",
        "bonuses": {
          "critDmgPct": 3,
          "affinityDmgPct": 3
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +1.5% Crit, +1.5% Affinity, +30 Path ATK, +1.5% DMG.",
        "bonuses": {
          "pathAtkFlat": 30,
          "critRatePct": 1.5,
          "affinityRatePct": 1.5,
          "dmgBonusPct": 1.5
        }
      },
      {
        "tier": 6,
        "note": "Max T6: Overlapping seasonal stances (+25 Path ATK, +3% Crit DMG, +3% Affinity DMG).",
        "bonuses": {
          "pathAtkFlat": 25,
          "critDmgPct": 3,
          "affinityDmgPct": 3
        }
      }
    ]
  },
  {
    "id": "exquisite-scenery",
    "name": "Exquisite Scenery",
    "pathScope": 2,
    "tierRank": "S",
    "summary": "Stonesplit guard-counter keystone. Deflecting or blocking enables instant Lv3 Charged Mo-Blade / Hengdao slashes with high Affinity payoff.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: Blocking grants a token for instant Lv3 Charged strike (+6% Charged DMG).",
        "bonuses": {
          "chargedDmgPct": 6
        }
      },
      {
        "tier": 1,
        "note": "T1: +3% Charged DMG and +2.0% Affinity Rate.",
        "bonuses": {
          "affinityRatePct": 2,
          "chargedDmgPct": 3
        }
      },
      {
        "tier": 2,
        "note": "T2: +1.2% Direct Affinity Rate on counter slashes.",
        "bonuses": {
          "directAffinityRatePct": 1.2
        }
      },
      {
        "tier": 3,
        "note": "T3: +4% Affinity DMG and +3% Charged DMG.",
        "bonuses": {
          "affinityDmgPct": 4,
          "chargedDmgPct": 3
        }
      },
      {
        "tier": 4,
        "note": "T4: Reduced internal cooldown (+3% Charged DMG, +2% Affinity DMG).",
        "bonuses": {
          "affinityDmgPct": 2,
          "chargedDmgPct": 3
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +1.3% Direct Affinity (+2.5% total), +3% Charged DMG, +3% Affinity DMG.",
        "bonuses": {
          "directAffinityRatePct": 1.3,
          "affinityDmgPct": 3,
          "chargedDmgPct": 3
        }
      },
      {
        "tier": 6,
        "note": "Max T6: Dual counter charges stored (+0.6% Direct Affinity, +3% Charged DMG).",
        "bonuses": {
          "directAffinityRatePct": 0.6,
          "chargedDmgPct": 3
        }
      }
    ]
  },
  {
    "id": "celestial-vigor",
    "name": "Celestial Vigor",
    "pathScope": 3,
    "tierRank": "A",
    "summary": "Silkbind resonance & Vitality booster. Enhances Drum, Fan, and Umbrella skill scaling while accelerating Mystic Skill Vitality uptime.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: Silkbind Path ATK +35 and Martial DMG +2%.",
        "bonuses": {
          "pathAtkFlat": 35,
          "martialDmgPct": 2
        }
      },
      {
        "tier": 1,
        "note": "T1: +20 Path ATK and +1.5% Martial DMG.",
        "bonuses": {
          "pathAtkFlat": 20,
          "martialDmgPct": 1.5
        }
      },
      {
        "tier": 2,
        "note": "T2: +2.0% Crit Rate and +20 Path ATK.",
        "bonuses": {
          "pathAtkFlat": 20,
          "critRatePct": 2
        }
      },
      {
        "tier": 3,
        "note": "T3: Faster Vitality regen (+20 Path ATK, +1.5% Martial DMG).",
        "bonuses": {
          "pathAtkFlat": 20,
          "martialDmgPct": 1.5
        }
      },
      {
        "tier": 4,
        "note": "T4: +1.6% Direct Crit Rate and +1.5% Crit Rate.",
        "bonuses": {
          "critRatePct": 1.5,
          "directCritRatePct": 1.6
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +25 Path ATK, +2% Martial DMG, +0.8% Direct Crit.",
        "bonuses": {
          "pathAtkFlat": 25,
          "directCritRatePct": 0.8,
          "martialDmgPct": 2
        }
      },
      {
        "tier": 6,
        "note": "Max T6: Resonance aura persists on swap (+25 Path ATK, +1.5% Martial DMG).",
        "bonuses": {
          "pathAtkFlat": 25,
          "martialDmgPct": 1.5
        }
      }
    ]
  },
  {
    "id": "blades-will",
    "name": "Blade's Will",
    "pathScope": 2,
    "tierRank": "S",
    "summary": "Stonesplit - Strength & Ascent carry Inner Way. Amplifies Hengdao iai draws, Panlong Staff vaults, Max Phys ATK, and Affinity DMG.",
    "tiers": [
      {
        "tier": 0,
        "note": "T0: Iai & heavy Stonesplit draws gain +40 Max Physical ATK and +3% DMG Bonus.",
        "bonuses": {
          "maxPhysAtkFlat": 40,
          "dmgBonusPct": 3
        }
      },
      {
        "tier": 1,
        "note": "T1: +4% Affinity DMG and +20 Max Physical ATK.",
        "bonuses": {
          "maxPhysAtkFlat": 20,
          "affinityDmgPct": 4
        }
      },
      {
        "tier": 2,
        "note": "T2: +1.4% Direct Affinity Rate.",
        "bonuses": {
          "directAffinityRatePct": 1.4
        }
      },
      {
        "tier": 3,
        "note": "T3: +3% Boss DMG and +20 Max Physical ATK.",
        "bonuses": {
          "maxPhysAtkFlat": 20,
          "bossDmgPct": 3
        }
      },
      {
        "tier": 4,
        "note": "T4: Iai & Staff finishers gain +3% Affinity DMG and +2% DMG Bonus.",
        "bonuses": {
          "affinityDmgPct": 3,
          "dmgBonusPct": 2
        }
      },
      {
        "tier": 5,
        "note": "Breakthrough T5: +1.3% Direct Affinity (+2.7% total), +35 Max Phys ATK, +2% Boss DMG.",
        "bonuses": {
          "maxPhysAtkFlat": 35,
          "directAffinityRatePct": 1.3,
          "bossDmgPct": 2
        }
      },
      {
        "tier": 6,
        "note": "Max T6: Instant max-intent on switch (+30 Max Phys ATK, +3% Affinity DMG, +1% Boss DMG).",
        "bonuses": {
          "maxPhysAtkFlat": 30,
          "affinityDmgPct": 3,
          "bossDmgPct": 1
        }
      }
    ]
  }
]
