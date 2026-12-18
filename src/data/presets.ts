import type { BuildPreset, DirectStatOverrides } from "@/engine/types"

export const DEFAULT_DIRECT_OVERRIDE: DirectStatOverrides = {
  enabled: false,
  agility: 205,
  power: 745,
  momentum: 529,
  minPhysAtk: 1334,
  maxPhysAtk: 4692,
  minPathAtk: 391,
  maxPathAtk: 832,
  offPathMinAtk: 0,
  formlessAtk: 40,
  minFormlessAtk: 40,
  maxFormlessAtk: 40,
  bellstrikeMinAtk: 391,
  bellstrikeMaxAtk: 832,
  stonesplitMinAtk: 0,
  stonesplitMaxAtk: 0,
  silkbindMinAtk: 0,
  silkbindMaxAtk: 0,
  bamboocutMinAtk: 0,
  bamboocutMaxAtk: 0,
  precisionRatePct: 100.7,
  critRatePct: 39.6,
  directCritRatePct: 0,
  affinityRatePct: 73.7,
  directAffinityRatePct: 4.6,
  critDmgBonusPct: 50,
  affinityDmgBonusPct: 40.2,
  weaponDmgBoostPct: 6.8,
  primaryWeaponDmgBoostPct: 7.0,
  secondaryWeaponDmgBoostPct: 0,
  chargedDmgBoostPct: 0,
  mysticDmgBoostPct: 0,
  bossDmgBoostPct: 7.1,
  penetration: 31.2,
  bellstrikePenetration: 31.2,
  stonesplitPenetration: 0,
  silkbindPenetration: 0,
  bamboocutPenetration: 0,
  effectivePrecisionBonusPct: 0,
  effectiveCritBonusPct: 0,
  effectiveAffinityBonusPct: 0,
  abrasionDamageBonusPct: 0,
  physicalAttackBonusPct: 0,
  pathAttackBonusPct: 0,
  physDmgBoostPct: 0,
  pathDmgBoostPct: 12.6,
  bellstrikeDmgBoostPct: 12.6,
  stonesplitDmgBoostPct: 0,
  silkbindDmgBoostPct: 0,
  bamboocutDmgBoostPct: 0,
  hpDmgBoostPct: 0,
  formlessPenetration: 0,
  maxHp: 254582,
  body: 205,
  physicalDefense: 561,
  defense: 205,
}

const RAW_PRESETS = [
  {
    "id": "cn-bamboocut-kite",
    "name": "Gauntlets + Rope Dart · Burst",
    "subtitle": "Heavenwill Gauntlets + Skygrasp Rope Dart · High-Speed Combo",
    "region": "cn",
    "config": {
      "id": "cn-bamboocut-kite",
      "name": "Gauntlets + Rope Dart · Burst",
      "serverRegion": "cn",
      "weaponId": "heavenwill-gauntlets",
      "secondaryWeaponId": "skygrasp-rope-dart",
      "gearSlots": [
        {
          "slotId": "weapon1",
          "name": "Heavenwill Brass Cestus",
          "levelTier": 115,
          "setId": "ivorybloom",
          "lines": [
            {
              "id": "weapon1-line-1",
              "stat": "minPhysAtk",
              "value": 132,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "weapon1-line-2",
              "stat": "agility",
              "value": 84,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon1-line-3",
              "stat": "precisionRatePct",
              "value": 13.5,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon1-line-4",
              "stat": "critRatePct",
              "value": 15.2,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon1-line-5",
              "stat": "weaponDmgBoostPct",
              "value": 10.6,
              "maxAnchor": 7.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "penetration",
          "attunementValue": 18.4,
          "attunementMaxAnchor": 12.8
        },
        {
          "slotId": "weapon2",
          "name": "Skygrasp Mechanism Dart",
          "levelTier": 115,
          "setId": "ivorybloom",
          "lines": [
            {
              "id": "weapon2-line-1",
              "stat": "minPhysAtk",
              "value": 130,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "weapon2-line-2",
              "stat": "maxPhysAtk",
              "value": 131,
              "maxAnchor": 90.6,
              "isFixedLine1": false
            },
            {
              "id": "weapon2-line-3",
              "stat": "agility",
              "value": 83,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon2-line-4",
              "stat": "critRatePct",
              "value": 15,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon2-line-5",
              "stat": "maxPathAtk",
              "value": 74,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "penetration",
          "attunementValue": 18.2,
          "attunementMaxAnchor": 12.8
        },
        {
          "slotId": "disc",
          "name": "Ivorybloom Jade Disc",
          "levelTier": 115,
          "setId": "ivorybloom",
          "lines": [
            {
              "id": "disc-line-1",
              "stat": "minPhysAtk",
              "value": 131,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "disc-line-2",
              "stat": "agility",
              "value": 82,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            },
            {
              "id": "disc-line-3",
              "stat": "maxPathAtk",
              "value": 75,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            },
            {
              "id": "disc-line-4",
              "stat": "precisionRatePct",
              "value": 13.4,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "disc-line-5",
              "stat": "weaponDmgBoostPct",
              "value": 5.2,
              "maxAnchor": 7.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "penetration",
          "attunementValue": 18.3,
          "attunementMaxAnchor": 12.8
        },
        {
          "slotId": "pendant",
          "name": "Ivorybloom Star Pendant",
          "levelTier": 115,
          "setId": "ivorybloom",
          "lines": [
            {
              "id": "pendant-line-1",
              "stat": "minPhysAtk",
              "value": 130,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "pendant-line-2",
              "stat": "agility",
              "value": 81,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            },
            {
              "id": "pendant-line-3",
              "stat": "maxPathAtk",
              "value": 73,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            },
            {
              "id": "pendant-line-4",
              "stat": "critRatePct",
              "value": 15.1,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "pendant-line-5",
              "stat": "bossDmgBoostPct",
              "value": 5.5,
              "maxAnchor": 3.8,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "penetration",
          "attunementValue": 18,
          "attunementMaxAnchor": 12.8
        },
        {
          "slotId": "helmet",
          "name": "Agile Steps Crown",
          "levelTier": 115,
          "setId": "agile-steps",
          "lines": [
            {
              "id": "helmet-line-1",
              "stat": "critRatePct",
              "value": 15.2,
              "maxAnchor": 10.4,
              "isFixedLine1": true
            },
            {
              "id": "helmet-line-2",
              "stat": "minPhysAtk",
              "value": 131,
              "maxAnchor": 90.6,
              "isFixedLine1": false
            },
            {
              "id": "helmet-line-3",
              "stat": "agility",
              "value": 82,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            },
            {
              "id": "helmet-line-4",
              "stat": "precisionRatePct",
              "value": 13.6,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "helmet-line-5",
              "stat": "maxPathAtk",
              "value": 74,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "chargedDmgBoostPct",
          "attunementValue": 10,
          "attunementMaxAnchor": 7
        },
        {
          "slotId": "armor",
          "name": "Agile Steps Cuirass",
          "levelTier": 115,
          "setId": "agile-steps",
          "lines": [
            {
              "id": "armor-line-1",
              "stat": "critRatePct",
              "value": 15,
              "maxAnchor": 10.4,
              "isFixedLine1": true
            },
            {
              "id": "armor-line-2",
              "stat": "maxPhysAtk",
              "value": 132,
              "maxAnchor": 90.6,
              "isFixedLine1": false
            },
            {
              "id": "armor-line-3",
              "stat": "minPhysAtk",
              "value": 129,
              "maxAnchor": 90.6,
              "isFixedLine1": false
            },
            {
              "id": "armor-line-4",
              "stat": "precisionRatePct",
              "value": 13.5,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "armor-line-5",
              "stat": "agility",
              "value": 83,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "chargedDmgBoostPct",
          "attunementValue": 10,
          "attunementMaxAnchor": 7
        },
        {
          "slotId": "greaves",
          "name": "Agile Steps Greaves",
          "levelTier": 115,
          "setId": "agile-steps",
          "lines": [
            {
              "id": "greaves-line-1",
              "stat": "precisionRatePct",
              "value": 13.6,
              "maxAnchor": 9.4,
              "isFixedLine1": true
            },
            {
              "id": "greaves-line-2",
              "stat": "minPhysAtk",
              "value": 130,
              "maxAnchor": 90.6,
              "isFixedLine1": false
            },
            {
              "id": "greaves-line-3",
              "stat": "agility",
              "value": 82,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            },
            {
              "id": "greaves-line-4",
              "stat": "critRatePct",
              "value": 15.1,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "greaves-line-5",
              "stat": "maxPathAtk",
              "value": 73,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "chargedDmgBoostPct",
          "attunementValue": 10,
          "attunementMaxAnchor": 7
        },
        {
          "slotId": "wristguards",
          "name": "Agile Steps Bracers",
          "levelTier": 115,
          "setId": "agile-steps",
          "lines": [
            {
              "id": "wristguards-line-1",
              "stat": "formlessAtk",
              "value": 74,
              "maxAnchor": 51.4,
              "isFixedLine1": true
            },
            {
              "id": "wristguards-line-2",
              "stat": "critRatePct",
              "value": 14.9,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "wristguards-line-3",
              "stat": "precisionRatePct",
              "value": 13.4,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "wristguards-line-4",
              "stat": "bossDmgBoostPct",
              "value": 5.4,
              "maxAnchor": 3.8,
              "isFixedLine1": false
            },
            {
              "id": "wristguards-line-5",
              "stat": "mysticDmgBoostPct",
              "value": 16.5,
              "maxAnchor": 11.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "chargedDmgBoostPct",
          "attunementValue": 10,
          "attunementMaxAnchor": 7
        }
      ],
      "innerWays": [
        {
          "id": "morale-chant",
          "tier": 6
        },
        {
          "id": "fury-harvest",
          "tier": 5
        },
        {
          "id": "breaking-point",
          "tier": 5
        },
        {
          "id": "insightful-strike",
          "tier": 5
        }
      ],
      "equippedMysticIds": [
        "flute-of-the-tides",
        "drunken-poet",
        "dragons-breath",
        "soaring-spin"
      ],
      "rotation": [
        {
          "id": "rot-1",
          "source": "mystic",
          "skillId": "flute-of-the-tides",
          "useParryCancel": false
        },
        {
          "id": "rot-2",
          "source": "weapon2",
          "skillId": "srd-martial-grasp",
          "useParryCancel": false
        },
        {
          "id": "rot-3",
          "source": "weapon1",
          "skillId": "hwg-switch-hook",
          "useParryCancel": false
        },
        {
          "id": "rot-4",
          "source": "weapon1",
          "skillId": "hwg-martial-starfall",
          "useParryCancel": false
        },
        {
          "id": "rot-5",
          "source": "mystic",
          "skillId": "dragons-breath",
          "useParryCancel": false
        },
        {
          "id": "rot-6",
          "source": "mystic",
          "skillId": "drunken-poet",
          "useParryCancel": true
        },
        {
          "id": "rot-7",
          "source": "weapon1",
          "skillId": "hwg-light-chain",
          "useParryCancel": false
        },
        {
          "id": "rot-8",
          "source": "weapon1",
          "skillId": "hwg-charged-breaker",
          "useParryCancel": false
        },
        {
          "id": "rot-9",
          "source": "mystic",
          "skillId": "soaring-spin",
          "useParryCancel": false
        }
      ],
      "conditions": {
        "enemyBracket": "BT25",
        "isBossTarget": true,
        "isTargetExhausted": true,
        "isTargetControlled": false,
        "hasHpShield": false,
        "foodBuffAtk": 0,
        "foodBuffCritPct": 0,
        "parryCancelMystic": true,
        "includeAttributeConversions": true,
        "divinecraft": "firePoison",
        "script": "wraithstrike",
        "bowRingSet": "critical",
        "foodBuff": "simmeringFishSlices",
        "includeArsenal": true,
        "includeOddities": true,
        "targetBelow40Qi": false,
        "targetAbove60Qi": true,
        "targetBelow40Hp": false,
        "targetAbove60Hp": true,
        "useMedicine": false,
        "disableBaseSystemStats": false
      }
    }
  },
  {
    "id": "global-bamboocut-dust",
    "name": "Umbrella + Rope Dart · Ranged",
    "subtitle": "Everspring Umbrella + Unfettered Rope Dart · Fast Crit Hits",
    "region": "global",
    "config": {
      "id": "global-bamboocut-dust",
      "name": "Umbrella + Rope Dart · Ranged",
      "serverRegion": "global",
      "weaponId": "everspring-umbrella",
      "secondaryWeaponId": "unfettered-rope-dart",
      "gearSlots": [
        {
          "slotId": "weapon1",
          "name": "Everspring Crimson Canopy",
          "levelTier": 100,
          "setId": "ivorybloom",
          "lines": [
            {
              "id": "weapon1-line-1",
              "stat": "maxPhysAtk",
              "value": 85,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "weapon1-line-2",
              "stat": "precisionRatePct",
              "value": 8.8,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon1-line-3",
              "stat": "critRatePct",
              "value": 9.7,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon1-line-4",
              "stat": "agility",
              "value": 53,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon1-line-5",
              "stat": "weaponDmgBoostPct",
              "value": 6.9,
              "maxAnchor": 7.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "penetration",
          "attunementValue": 12.1,
          "attunementMaxAnchor": 12.8
        },
        {
          "slotId": "weapon2",
          "name": "Unfettered Cloud Tether",
          "levelTier": 100,
          "setId": "ivorybloom",
          "lines": [
            {
              "id": "weapon2-line-1",
              "stat": "maxPhysAtk",
              "value": 84,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "weapon2-line-2",
              "stat": "precisionRatePct",
              "value": 8.7,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon2-line-3",
              "stat": "critRatePct",
              "value": 9.6,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon2-line-4",
              "stat": "maxPathAtk",
              "value": 48,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon2-line-5",
              "stat": "power",
              "value": 53,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "penetration",
          "attunementValue": 12,
          "attunementMaxAnchor": 12.8
        },
        {
          "slotId": "disc",
          "name": "Ivorybloom Wind Disc",
          "levelTier": 100,
          "setId": "ivorybloom",
          "lines": [
            {
              "id": "disc-line-1",
              "stat": "maxPhysAtk",
              "value": 85,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "disc-line-2",
              "stat": "precisionRatePct",
              "value": 8.6,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "disc-line-3",
              "stat": "critRatePct",
              "value": 9.8,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "disc-line-4",
              "stat": "maxPathAtk",
              "value": 48,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            },
            {
              "id": "disc-line-5",
              "stat": "bossDmgBoostPct",
              "value": 3.5,
              "maxAnchor": 3.8,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "penetration",
          "attunementValue": 12.1,
          "attunementMaxAnchor": 12.8
        },
        {
          "slotId": "pendant",
          "name": "Ivorybloom Cloud Pendant",
          "levelTier": 100,
          "setId": "ivorybloom",
          "lines": [
            {
              "id": "pendant-line-1",
              "stat": "maxPhysAtk",
              "value": 84,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "pendant-line-2",
              "stat": "precisionRatePct",
              "value": 8.7,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "pendant-line-3",
              "stat": "critRatePct",
              "value": 9.6,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "pendant-line-4",
              "stat": "minPhysAtk",
              "value": 83,
              "maxAnchor": 90.6,
              "isFixedLine1": false
            },
            {
              "id": "pendant-line-5",
              "stat": "bossDmgBoostPct",
              "value": 3.6,
              "maxAnchor": 3.8,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "penetration",
          "attunementValue": 12,
          "attunementMaxAnchor": 12.8
        },
        {
          "slotId": "helmet",
          "name": "Calmwaters Silk Crown",
          "levelTier": 100,
          "setId": "calmwaters",
          "lines": [
            {
              "id": "helmet-line-1",
              "stat": "critRatePct",
              "value": 9.8,
              "maxAnchor": 10.4,
              "isFixedLine1": true
            },
            {
              "id": "helmet-line-2",
              "stat": "minPhysAtk",
              "value": 83,
              "maxAnchor": 90.6,
              "isFixedLine1": false
            },
            {
              "id": "helmet-line-3",
              "stat": "precisionRatePct",
              "value": 8.7,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "helmet-line-4",
              "stat": "maxPathAtk",
              "value": 47,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            },
            {
              "id": "helmet-line-5",
              "stat": "maxPhysAtk",
              "value": 85,
              "maxAnchor": 90.6,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "chargedDmgBoostPct",
          "attunementValue": 6.5,
          "attunementMaxAnchor": 7
        },
        {
          "slotId": "armor",
          "name": "Calmwaters Mist Robe",
          "levelTier": 100,
          "setId": "calmwaters",
          "lines": [
            {
              "id": "armor-line-1",
              "stat": "critRatePct",
              "value": 9.7,
              "maxAnchor": 10.4,
              "isFixedLine1": true
            },
            {
              "id": "armor-line-2",
              "stat": "maxPhysAtk",
              "value": 86,
              "maxAnchor": 90.6,
              "isFixedLine1": false
            },
            {
              "id": "armor-line-3",
              "stat": "precisionRatePct",
              "value": 8.8,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "armor-line-4",
              "stat": "agility",
              "value": 53,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            },
            {
              "id": "armor-line-5",
              "stat": "bossDmgBoostPct",
              "value": 3.5,
              "maxAnchor": 3.8,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "chargedDmgBoostPct",
          "attunementValue": 6.5,
          "attunementMaxAnchor": 7
        },
        {
          "slotId": "greaves",
          "name": "Calmwaters Swift Boots",
          "levelTier": 100,
          "setId": "calmwaters",
          "lines": [
            {
              "id": "greaves-line-1",
              "stat": "precisionRatePct",
              "value": 8.8,
              "maxAnchor": 9.4,
              "isFixedLine1": true
            },
            {
              "id": "greaves-line-2",
              "stat": "minPhysAtk",
              "value": 84,
              "maxAnchor": 90.6,
              "isFixedLine1": false
            },
            {
              "id": "greaves-line-3",
              "stat": "critRatePct",
              "value": 9.8,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "greaves-line-4",
              "stat": "agility",
              "value": 54,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            },
            {
              "id": "greaves-line-5",
              "stat": "maxPathAtk",
              "value": 48,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "chargedDmgBoostPct",
          "attunementValue": 6.6,
          "attunementMaxAnchor": 7
        },
        {
          "slotId": "wristguards",
          "name": "Calmwaters Wristwraps",
          "levelTier": 100,
          "setId": "calmwaters",
          "lines": [
            {
              "id": "wristguards-line-1",
              "stat": "formlessAtk",
              "value": 48,
              "maxAnchor": 51.4,
              "isFixedLine1": true
            },
            {
              "id": "wristguards-line-2",
              "stat": "precisionRatePct",
              "value": 8.7,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "wristguards-line-3",
              "stat": "critRatePct",
              "value": 9.6,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "wristguards-line-4",
              "stat": "maxPhysAtk",
              "value": 84,
              "maxAnchor": 90.6,
              "isFixedLine1": false
            },
            {
              "id": "wristguards-line-5",
              "stat": "mysticDmgBoostPct",
              "value": 10.6,
              "maxAnchor": 11.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "chargedDmgBoostPct",
          "attunementValue": 6.5,
          "attunementMaxAnchor": 7
        }
      ],
      "innerWays": [
        {
          "id": "morale-chant",
          "tier": 5
        },
        {
          "id": "fury-harvest",
          "tier": 5
        },
        {
          "id": "breaking-point",
          "tier": 5
        },
        {
          "id": "seasonal-edge",
          "tier": 5
        }
      ],
      "equippedMysticIds": [
        "drunken-poet",
        "soaring-spin",
        "dragons-breath",
        "free-morph"
      ],
      "rotation": [
        {
          "id": "rot-1",
          "source": "weapon2",
          "skillId": "urd-martial-cloud",
          "useParryCancel": false
        },
        {
          "id": "rot-2",
          "source": "weapon1",
          "skillId": "eu-switch-twirl",
          "useParryCancel": false
        },
        {
          "id": "rot-3",
          "source": "weapon1",
          "skillId": "eu-martial-dream",
          "useParryCancel": false
        },
        {
          "id": "rot-4",
          "source": "mystic",
          "skillId": "dragons-breath",
          "useParryCancel": false
        },
        {
          "id": "rot-5",
          "source": "mystic",
          "skillId": "drunken-poet",
          "useParryCancel": true
        },
        {
          "id": "rot-6",
          "source": "weapon1",
          "skillId": "eu-charged-bloom",
          "useParryCancel": false
        },
        {
          "id": "rot-7",
          "source": "weapon1",
          "skillId": "eu-light-chain",
          "useParryCancel": false
        },
        {
          "id": "rot-8",
          "source": "mystic",
          "skillId": "soaring-spin",
          "useParryCancel": false
        }
      ],
      "conditions": {
        "enemyBracket": "BT19",
        "isBossTarget": true,
        "isTargetExhausted": true,
        "isTargetControlled": false,
        "hasHpShield": false,
        "foodBuffAtk": 0,
        "foodBuffCritPct": 0,
        "parryCancelMystic": true,
        "includeAttributeConversions": true,
        "divinecraft": "firePoison",
        "script": "wraithstrike",
        "bowRingSet": "critical",
        "foodBuff": "simmeringFishSlices",
        "includeArsenal": true,
        "includeOddities": true,
        "targetBelow40Qi": false,
        "targetAbove60Qi": true,
        "targetBelow40Hp": false,
        "targetAbove60Hp": true,
        "useMedicine": false,
        "disableBaseSystemStats": false
      }
    }
  },
  {
    "id": "bellstrike-umbra-bleed",
    "name": "Sword + Spear · Bleed Build",
    "subtitle": "Strategic Sword + Heavenquaker Spear · Stack Bleed & Detonate",
    "region": "global",
    "config": {
      "id": "bellstrike-umbra-bleed",
      "name": "Sword + Spear · Bleed Build",
      "serverRegion": "global",
      "weaponId": "strategic-sword",
      "secondaryWeaponId": "heavenquaker-spear",
      "gearSlots": [
        {
          "slotId": "weapon1",
          "name": "Ninefold Strategy Jian",
          "levelTier": 100,
          "setId": "hawkwing",
          "lines": [
            {
              "id": "weapon1-line-1",
              "stat": "maxPhysAtk",
              "value": 86,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "weapon1-line-2",
              "stat": "affinityRatePct",
              "value": 4.9,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "weapon1-line-3",
              "stat": "precisionRatePct",
              "value": 8.7,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon1-line-4",
              "stat": "weaponDmgBoostPct",
              "value": 6.9,
              "maxAnchor": 7.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon1-line-5",
              "stat": "maxPathAtk",
              "value": 48,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "penetration",
          "attunementValue": 12.1,
          "attunementMaxAnchor": 12.8
        },
        {
          "slotId": "weapon2",
          "name": "Heavenquaker Longspear",
          "levelTier": 100,
          "setId": "hawkwing",
          "lines": [
            {
              "id": "weapon2-line-1",
              "stat": "maxPhysAtk",
              "value": 85,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "weapon2-line-2",
              "stat": "affinityRatePct",
              "value": 4.8,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "weapon2-line-3",
              "stat": "precisionRatePct",
              "value": 8.6,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon2-line-4",
              "stat": "momentum",
              "value": 53,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon2-line-5",
              "stat": "power",
              "value": 53,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "penetration",
          "attunementValue": 12,
          "attunementMaxAnchor": 12.8
        },
        {
          "slotId": "disc",
          "name": "Hawkwing Obsidian Disc",
          "levelTier": 100,
          "setId": "hawkwing",
          "lines": [
            {
              "id": "disc-line-1",
              "stat": "maxPhysAtk",
              "value": 85,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "disc-line-2",
              "stat": "affinityRatePct",
              "value": 4.9,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "disc-line-3",
              "stat": "precisionRatePct",
              "value": 8.6,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "disc-line-4",
              "stat": "maxPathAtk",
              "value": 48,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            },
            {
              "id": "disc-line-5",
              "stat": "bossDmgBoostPct",
              "value": 3.5,
              "maxAnchor": 3.8,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "penetration",
          "attunementValue": 12,
          "attunementMaxAnchor": 12.8
        },
        {
          "slotId": "pendant",
          "name": "Hawkwing Crimson Pendant",
          "levelTier": 100,
          "setId": "hawkwing",
          "lines": [
            {
              "id": "pendant-line-1",
              "stat": "maxPhysAtk",
              "value": 84,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "pendant-line-2",
              "stat": "affinityRatePct",
              "value": 4.8,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "pendant-line-3",
              "stat": "precisionRatePct",
              "value": 8.7,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "pendant-line-4",
              "stat": "momentum",
              "value": 54,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            },
            {
              "id": "pendant-line-5",
              "stat": "bossDmgBoostPct",
              "value": 3.5,
              "maxAnchor": 3.8,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "penetration",
          "attunementValue": 11.9,
          "attunementMaxAnchor": 12.8
        },
        {
          "slotId": "helmet",
          "name": "Eaglerise Iron Helm",
          "levelTier": 100,
          "setId": "eaglerise",
          "lines": [
            {
              "id": "helmet-line-1",
              "stat": "critRatePct",
              "value": 9.5,
              "maxAnchor": 10.4,
              "isFixedLine1": true
            },
            {
              "id": "helmet-line-2",
              "stat": "precisionRatePct",
              "value": 8.7,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "helmet-line-3",
              "stat": "affinityRatePct",
              "value": 4.9,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "helmet-line-4",
              "stat": "maxPathAtk",
              "value": 48,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            },
            {
              "id": "helmet-line-5",
              "stat": "maxPhysAtk",
              "value": 85,
              "maxAnchor": 90.6,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "chargedDmgBoostPct",
          "attunementValue": 6.5,
          "attunementMaxAnchor": 7
        },
        {
          "slotId": "armor",
          "name": "Eaglerise Scale Plate",
          "levelTier": 100,
          "setId": "eaglerise",
          "lines": [
            {
              "id": "armor-line-1",
              "stat": "maxPhysAtk",
              "value": 86,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "armor-line-2",
              "stat": "precisionRatePct",
              "value": 8.6,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "armor-line-3",
              "stat": "affinityRatePct",
              "value": 4.8,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "armor-line-4",
              "stat": "power",
              "value": 54,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            },
            {
              "id": "armor-line-5",
              "stat": "momentum",
              "value": 53,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "chargedDmgBoostPct",
          "attunementValue": 6.5,
          "attunementMaxAnchor": 7
        },
        {
          "slotId": "greaves",
          "name": "Eaglerise Stride Greaves",
          "levelTier": 100,
          "setId": "eaglerise",
          "lines": [
            {
              "id": "greaves-line-1",
              "stat": "precisionRatePct",
              "value": 8.7,
              "maxAnchor": 9.4,
              "isFixedLine1": true
            },
            {
              "id": "greaves-line-2",
              "stat": "maxPathAtk",
              "value": 48,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            },
            {
              "id": "greaves-line-3",
              "stat": "affinityRatePct",
              "value": 4.9,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "greaves-line-4",
              "stat": "power",
              "value": 53,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            },
            {
              "id": "greaves-line-5",
              "stat": "maxPhysAtk",
              "value": 84,
              "maxAnchor": 90.6,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "chargedDmgBoostPct",
          "attunementValue": 6.5,
          "attunementMaxAnchor": 7
        },
        {
          "slotId": "wristguards",
          "name": "Eaglerise Vambraces",
          "levelTier": 100,
          "setId": "eaglerise",
          "lines": [
            {
              "id": "wristguards-line-1",
              "stat": "formlessAtk",
              "value": 48,
              "maxAnchor": 51.4,
              "isFixedLine1": true
            },
            {
              "id": "wristguards-line-2",
              "stat": "precisionRatePct",
              "value": 8.7,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "wristguards-line-3",
              "stat": "affinityRatePct",
              "value": 4.8,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "wristguards-line-4",
              "stat": "momentum",
              "value": 53,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            },
            {
              "id": "wristguards-line-5",
              "stat": "mysticDmgBoostPct",
              "value": 10.6,
              "maxAnchor": 11.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "chargedDmgBoostPct",
          "attunementValue": 6.5,
          "attunementMaxAnchor": 7
        }
      ],
      "innerWays": [
        {
          "id": "morale-chant",
          "tier": 5
        },
        {
          "id": "sword-horizon",
          "tier": 5
        },
        {
          "id": "fivefold-bleed",
          "tier": 5
        },
        {
          "id": "wolfchasers-art",
          "tier": 5
        }
      ],
      "equippedMysticIds": [
        "dragons-breath",
        "drunken-poet",
        "flute-of-the-tides",
        "wolflike-frenzy"
      ],
      "rotation": [
        {
          "id": "rot-1",
          "source": "weapon2",
          "skillId": "hq-martial-sober",
          "useParryCancel": false
        },
        {
          "id": "rot-2",
          "source": "weapon1",
          "skillId": "ss-light-chain",
          "useParryCancel": false
        },
        {
          "id": "rot-3",
          "source": "weapon1",
          "skillId": "ss-martial-innertrack",
          "useParryCancel": false
        },
        {
          "id": "rot-4",
          "source": "weapon1",
          "skillId": "ss-bleed-tick",
          "useParryCancel": false
        },
        {
          "id": "rot-5",
          "source": "mystic",
          "skillId": "flute-of-the-tides",
          "useParryCancel": false
        },
        {
          "id": "rot-6",
          "source": "mystic",
          "skillId": "dragons-breath",
          "useParryCancel": false
        },
        {
          "id": "rot-7",
          "source": "mystic",
          "skillId": "drunken-poet",
          "useParryCancel": true
        },
        {
          "id": "rot-8",
          "source": "weapon1",
          "skillId": "ss-charged-crimson",
          "useParryCancel": false
        },
        {
          "id": "rot-9",
          "source": "weapon2",
          "skillId": "hq-switch-pierce",
          "useParryCancel": false
        }
      ],
      "conditions": {
        "enemyBracket": "BT19",
        "isBossTarget": true,
        "isTargetExhausted": false,
        "isTargetControlled": false,
        "hasHpShield": false,
        "foodBuffAtk": 0,
        "foodBuffCritPct": 0,
        "parryCancelMystic": true,
        "includeAttributeConversions": true,
        "divinecraft": "firePoison",
        "script": "wraithstrike",
        "bowRingSet": "critical",
        "foodBuff": "simmeringFishSlices",
        "includeArsenal": true,
        "includeOddities": true,
        "targetBelow40Qi": false,
        "targetAbove60Qi": true,
        "targetBelow40Hp": false,
        "targetAbove60Hp": true,
        "useMedicine": false,
        "disableBaseSystemStats": false
      }
    }
  },
  {
    "id": "stonesplit-strength-hengdao",
    "name": "Hengdao + Mo Blade · Deflect",
    "subtitle": "Snowparting Blade + Phalanxbane Blade · Counter & Heavy Slash",
    "region": "global",
    "config": {
      "id": "stonesplit-strength-hengdao",
      "name": "Hengdao + Mo Blade · Deflect",
      "serverRegion": "global",
      "weaponId": "snowparting-blade",
      "secondaryWeaponId": "phalanxbane-blade",
      "gearSlots": [
        {
          "slotId": "weapon1",
          "name": "Snowparting Frost Hengdao",
          "levelTier": 100,
          "setId": "hawkwing",
          "lines": [
            {
              "id": "weapon1-line-1",
              "stat": "minPhysAtk",
              "value": 86,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "weapon1-line-2",
              "stat": "affinityRatePct",
              "value": 4.9,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "weapon1-line-3",
              "stat": "precisionRatePct",
              "value": 8.7,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon1-line-4",
              "stat": "weaponDmgBoostPct",
              "value": 6.9,
              "maxAnchor": 7.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon1-line-5",
              "stat": "maxPathAtk",
              "value": 48,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "penetration",
          "attunementValue": 12.1,
          "attunementMaxAnchor": 12.8
        },
        {
          "slotId": "weapon2",
          "name": "Phalanxbane Heavy Mo-Blade",
          "levelTier": 100,
          "setId": "hawkwing",
          "lines": [
            {
              "id": "weapon2-line-1",
              "stat": "minPhysAtk",
              "value": 85,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "weapon2-line-2",
              "stat": "affinityRatePct",
              "value": 4.8,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "weapon2-line-3",
              "stat": "precisionRatePct",
              "value": 8.6,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon2-line-4",
              "stat": "momentum",
              "value": 53,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon2-line-5",
              "stat": "power",
              "value": 53,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "penetration",
          "attunementValue": 12,
          "attunementMaxAnchor": 12.8
        },
        {
          "slotId": "disc",
          "name": "Hawkwing Granite Disc",
          "levelTier": 100,
          "setId": "hawkwing",
          "lines": [
            {
              "id": "disc-line-1",
              "stat": "minPhysAtk",
              "value": 85,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "disc-line-2",
              "stat": "affinityRatePct",
              "value": 4.9,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "disc-line-3",
              "stat": "precisionRatePct",
              "value": 8.6,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "disc-line-4",
              "stat": "maxPathAtk",
              "value": 48,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            },
            {
              "id": "disc-line-5",
              "stat": "bossDmgBoostPct",
              "value": 3.5,
              "maxAnchor": 3.8,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "penetration",
          "attunementValue": 12,
          "attunementMaxAnchor": 12.8
        },
        {
          "slotId": "pendant",
          "name": "Hawkwing Vanguard Seal",
          "levelTier": 100,
          "setId": "hawkwing",
          "lines": [
            {
              "id": "pendant-line-1",
              "stat": "minPhysAtk",
              "value": 84,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "pendant-line-2",
              "stat": "affinityRatePct",
              "value": 4.8,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "pendant-line-3",
              "stat": "precisionRatePct",
              "value": 8.7,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "pendant-line-4",
              "stat": "momentum",
              "value": 53,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            },
            {
              "id": "pendant-line-5",
              "stat": "bossDmgBoostPct",
              "value": 3.5,
              "maxAnchor": 3.8,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "penetration",
          "attunementValue": 12,
          "attunementMaxAnchor": 12.8
        },
        {
          "slotId": "helmet",
          "name": "Agile Steps Warhelm",
          "levelTier": 100,
          "setId": "agile-steps",
          "lines": [
            {
              "id": "helmet-line-1",
              "stat": "critRatePct",
              "value": 9.6,
              "maxAnchor": 10.4,
              "isFixedLine1": true
            },
            {
              "id": "helmet-line-2",
              "stat": "minPhysAtk",
              "value": 85,
              "maxAnchor": 90.6,
              "isFixedLine1": false
            },
            {
              "id": "helmet-line-3",
              "stat": "precisionRatePct",
              "value": 8.7,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "helmet-line-4",
              "stat": "affinityRatePct",
              "value": 4.8,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "helmet-line-5",
              "stat": "maxPathAtk",
              "value": 48,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "chargedDmgBoostPct",
          "attunementValue": 6.5,
          "attunementMaxAnchor": 7
        },
        {
          "slotId": "armor",
          "name": "Agile Steps Brigandine",
          "levelTier": 100,
          "setId": "agile-steps",
          "lines": [
            {
              "id": "armor-line-1",
              "stat": "maxPhysAtk",
              "value": 85,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "armor-line-2",
              "stat": "precisionRatePct",
              "value": 8.7,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "armor-line-3",
              "stat": "affinityRatePct",
              "value": 4.9,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "armor-line-4",
              "stat": "momentum",
              "value": 54,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            },
            {
              "id": "armor-line-5",
              "stat": "power",
              "value": 53,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "chargedDmgBoostPct",
          "attunementValue": 6.5,
          "attunementMaxAnchor": 7
        },
        {
          "slotId": "greaves",
          "name": "Agile Steps Steel Greaves",
          "levelTier": 100,
          "setId": "agile-steps",
          "lines": [
            {
              "id": "greaves-line-1",
              "stat": "precisionRatePct",
              "value": 8.8,
              "maxAnchor": 9.4,
              "isFixedLine1": true
            },
            {
              "id": "greaves-line-2",
              "stat": "maxPathAtk",
              "value": 48,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            },
            {
              "id": "greaves-line-3",
              "stat": "affinityRatePct",
              "value": 4.8,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "greaves-line-4",
              "stat": "momentum",
              "value": 53,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            },
            {
              "id": "greaves-line-5",
              "stat": "minPhysAtk",
              "value": 84,
              "maxAnchor": 90.6,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "chargedDmgBoostPct",
          "attunementValue": 6.5,
          "attunementMaxAnchor": 7
        },
        {
          "slotId": "wristguards",
          "name": "Agile Steps Gauntlet Wraps",
          "levelTier": 100,
          "setId": "agile-steps",
          "lines": [
            {
              "id": "wristguards-line-1",
              "stat": "formlessAtk",
              "value": 48,
              "maxAnchor": 51.4,
              "isFixedLine1": true
            },
            {
              "id": "wristguards-line-2",
              "stat": "precisionRatePct",
              "value": 8.7,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "wristguards-line-3",
              "stat": "affinityRatePct",
              "value": 4.8,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "wristguards-line-4",
              "stat": "maxPhysAtk",
              "value": 84,
              "maxAnchor": 90.6,
              "isFixedLine1": false
            },
            {
              "id": "wristguards-line-5",
              "stat": "mysticDmgBoostPct",
              "value": 10.6,
              "maxAnchor": 11.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "chargedDmgBoostPct",
          "attunementValue": 6.5,
          "attunementMaxAnchor": 7
        }
      ],
      "innerWays": [
        {
          "id": "morale-chant",
          "tier": 5
        },
        {
          "id": "blades-will",
          "tier": 5
        },
        {
          "id": "exquisite-scenery",
          "tier": 5
        },
        {
          "id": "breaking-point",
          "tier": 5
        }
      ],
      "equippedMysticIds": [
        "guardian-palm",
        "drunken-poet",
        "free-morph",
        "lions-roar"
      ],
      "rotation": [
        {
          "id": "rot-1",
          "source": "weapon2",
          "skillId": "pb-martial-phalanx",
          "useParryCancel": false
        },
        {
          "id": "rot-2",
          "source": "weapon1",
          "skillId": "spb-switch-counter",
          "useParryCancel": false
        },
        {
          "id": "rot-3",
          "source": "weapon1",
          "skillId": "spb-martial-snowsplit",
          "useParryCancel": false
        },
        {
          "id": "rot-4",
          "source": "mystic",
          "skillId": "guardian-palm",
          "useParryCancel": false
        },
        {
          "id": "rot-5",
          "source": "weapon1",
          "skillId": "spb-charged-moon",
          "useParryCancel": false
        },
        {
          "id": "rot-6",
          "source": "mystic",
          "skillId": "drunken-poet",
          "useParryCancel": true
        },
        {
          "id": "rot-7",
          "source": "mystic",
          "skillId": "free-morph",
          "useParryCancel": true
        },
        {
          "id": "rot-8",
          "source": "weapon1",
          "skillId": "spb-light-chain",
          "useParryCancel": false
        }
      ],
      "conditions": {
        "enemyBracket": "BT19",
        "isBossTarget": true,
        "isTargetExhausted": true,
        "isTargetControlled": false,
        "hasHpShield": false,
        "foodBuffAtk": 0,
        "foodBuffCritPct": 0,
        "parryCancelMystic": true,
        "includeAttributeConversions": true,
        "divinecraft": "firePoison",
        "script": "wraithstrike",
        "bowRingSet": "critical",
        "foodBuff": "simmeringFishSlices",
        "includeArsenal": true,
        "includeOddities": true,
        "targetBelow40Qi": false,
        "targetAbove60Qi": true,
        "targetBelow40Hp": false,
        "targetAbove60Hp": true,
        "useMedicine": false,
        "disableBaseSystemStats": false
      }
    }
  },
  {
    "id": "lv81-unoptimized-drop",
    "name": "Nameless Sword + Spear · Starter",
    "subtitle": "Practice tuning low gear rolls up for instant DPS gains",
    "region": "global",
    "config": {
      "id": "lv81-unoptimized-drop",
      "name": "Nameless Sword + Spear · Starter",
      "serverRegion": "global",
      "weaponId": "nameless-sword",
      "secondaryWeaponId": "nameless-spear",
      "gearSlots": [
        {
          "slotId": "weapon1",
          "name": "Dropped Vagrant Sword",
          "levelTier": 81,
          "setId": "jadeware",
          "lines": [
            {
              "id": "weapon1-line-1",
              "stat": "minPhysAtk",
              "value": 38,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "weapon1-line-2",
              "stat": "offPathMinAtk",
              "value": 24,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon1-line-3",
              "stat": "critRatePct",
              "value": 5.8,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon1-line-4",
              "stat": "affinityRatePct",
              "value": 4.9,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "weapon1-line-5",
              "stat": "agility",
              "value": 21,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "critRatePct",
          "attunementValue": 5.5,
          "attunementMaxAnchor": 10.4
        },
        {
          "slotId": "weapon2",
          "name": "Dropped Iron Spear",
          "levelTier": 81,
          "setId": "jadeware",
          "lines": [
            {
              "id": "weapon2-line-1",
              "stat": "minPhysAtk",
              "value": 36,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "weapon2-line-2",
              "stat": "offPathMinAtk",
              "value": 22,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon2-line-3",
              "stat": "critRatePct",
              "value": 5.9,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "weapon2-line-4",
              "stat": "affinityRatePct",
              "value": 4.8,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "weapon2-line-5",
              "stat": "power",
              "value": 20,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "affinityRatePct",
          "attunementValue": 4.7,
          "attunementMaxAnchor": 5.2
        },
        {
          "slotId": "disc",
          "name": "Cracked Jade Disc",
          "levelTier": 81,
          "setId": "ivorybloom",
          "lines": [
            {
              "id": "disc-line-1",
              "stat": "offPathMinAtk",
              "value": 26,
              "maxAnchor": 51.4,
              "isFixedLine1": true
            },
            {
              "id": "disc-line-2",
              "stat": "critRatePct",
              "value": 5.6,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "disc-line-3",
              "stat": "affinityRatePct",
              "value": 4.8,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "disc-line-4",
              "stat": "minPhysAtk",
              "value": 34,
              "maxAnchor": 90.6,
              "isFixedLine1": false
            },
            {
              "id": "disc-line-5",
              "stat": "agility",
              "value": 19,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "critRatePct",
          "attunementValue": 5.4,
          "attunementMaxAnchor": 10.4
        },
        {
          "slotId": "pendant",
          "name": "Worn Silk Pendant",
          "levelTier": 81,
          "setId": "ivorybloom",
          "lines": [
            {
              "id": "pendant-line-1",
              "stat": "offPathMinAtk",
              "value": 25,
              "maxAnchor": 51.4,
              "isFixedLine1": true
            },
            {
              "id": "pendant-line-2",
              "stat": "precisionRatePct",
              "value": 4.1,
              "maxAnchor": 9.4,
              "isFixedLine1": false
            },
            {
              "id": "pendant-line-3",
              "stat": "critRatePct",
              "value": 5.7,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "pendant-line-4",
              "stat": "affinityRatePct",
              "value": 4.7,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "pendant-line-5",
              "stat": "momentum",
              "value": 18,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "critRatePct",
          "attunementValue": 5.3,
          "attunementMaxAnchor": 10.4
        },
        {
          "slotId": "helmet",
          "name": "Battered Scout Helm",
          "levelTier": 81,
          "setId": "eaglerise",
          "lines": [
            {
              "id": "helmet-line-1",
              "stat": "minPhysAtk",
              "value": 35,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "helmet-line-2",
              "stat": "offPathMinAtk",
              "value": 23,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            },
            {
              "id": "helmet-line-3",
              "stat": "critRatePct",
              "value": 5.6,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "helmet-line-4",
              "stat": "affinityRatePct",
              "value": 4.6,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "helmet-line-5",
              "stat": "agility",
              "value": 20,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "critRatePct",
          "attunementValue": 5.2,
          "attunementMaxAnchor": 10.4
        },
        {
          "slotId": "armor",
          "name": "Battered Brigandine",
          "levelTier": 81,
          "setId": "eaglerise",
          "lines": [
            {
              "id": "armor-line-1",
              "stat": "maxPhysAtk",
              "value": 42,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "armor-line-2",
              "stat": "offPathMinAtk",
              "value": 21,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            },
            {
              "id": "armor-line-3",
              "stat": "critRatePct",
              "value": 5.7,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "armor-line-4",
              "stat": "affinityRatePct",
              "value": 4.8,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "armor-line-5",
              "stat": "power",
              "value": 19,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "affinityRatePct",
          "attunementValue": 4.6,
          "attunementMaxAnchor": 5.2
        },
        {
          "slotId": "greaves",
          "name": "Dusty Campaign Greaves",
          "levelTier": 81,
          "setId": "formbend",
          "lines": [
            {
              "id": "greaves-line-1",
              "stat": "minPhysAtk",
              "value": 33,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "greaves-line-2",
              "stat": "offPathMinAtk",
              "value": 22,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            },
            {
              "id": "greaves-line-3",
              "stat": "critRatePct",
              "value": 5.5,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "greaves-line-4",
              "stat": "critDmgBonusPct",
              "value": 7.2,
              "maxAnchor": 14,
              "isFixedLine1": false
            },
            {
              "id": "greaves-line-5",
              "stat": "agility",
              "value": 18,
              "maxAnchor": 57.4,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "critRatePct",
          "attunementValue": 5.1,
          "attunementMaxAnchor": 10.4
        },
        {
          "slotId": "wristguards",
          "name": "Dusty Leather Wraps",
          "levelTier": 81,
          "setId": "formbend",
          "lines": [
            {
              "id": "wristguards-line-1",
              "stat": "maxPhysAtk",
              "value": 40,
              "maxAnchor": 90.6,
              "isFixedLine1": true
            },
            {
              "id": "wristguards-line-2",
              "stat": "offPathMinAtk",
              "value": 20,
              "maxAnchor": 51.4,
              "isFixedLine1": false
            },
            {
              "id": "wristguards-line-3",
              "stat": "critRatePct",
              "value": 5.4,
              "maxAnchor": 10.4,
              "isFixedLine1": false
            },
            {
              "id": "wristguards-line-4",
              "stat": "affinityRatePct",
              "value": 4.5,
              "maxAnchor": 5.2,
              "isFixedLine1": false
            },
            {
              "id": "wristguards-line-5",
              "stat": "penetration",
              "value": 6.4,
              "maxAnchor": 12.8,
              "isFixedLine1": false
            }
          ],
          "hasAttunement": true,
          "attunementStat": "offPathMinAtk",
          "attunementValue": 19,
          "attunementMaxAnchor": 51.4
        }
      ],
      "innerWays": [
        {
          "id": "morale-chant",
          "tier": 3
        },
        {
          "id": "sword-morph",
          "tier": 2
        },
        {
          "id": "battle-anthem",
          "tier": 2
        },
        {
          "id": "vital-leech",
          "tier": 2
        }
      ],
      "equippedMysticIds": [
        "talon-strike",
        "meridian-touch",
        "honking-havoc",
        "ghost-bind"
      ],
      "rotation": [
        {
          "id": "rot-1",
          "source": "weapon2",
          "skillId": "nsp-martial-lock",
          "useParryCancel": false
        },
        {
          "id": "rot-2",
          "source": "weapon1",
          "skillId": "ns-switch-thrust",
          "useParryCancel": false
        },
        {
          "id": "rot-3",
          "source": "weapon1",
          "skillId": "ns-charged-waves",
          "useParryCancel": false
        },
        {
          "id": "rot-4",
          "source": "mystic",
          "skillId": "talon-strike",
          "useParryCancel": false
        },
        {
          "id": "rot-5",
          "source": "weapon1",
          "skillId": "ns-light-chain",
          "useParryCancel": false
        },
        {
          "id": "rot-6",
          "source": "mystic",
          "skillId": "meridian-touch",
          "useParryCancel": false
        },
        {
          "id": "rot-7",
          "source": "mystic",
          "skillId": "honking-havoc",
          "useParryCancel": false
        }
      ],
      "conditions": {
        "enemyBracket": "BT17",
        "isBossTarget": true,
        "isTargetExhausted": false,
        "isTargetControlled": false,
        "hasHpShield": true,
        "foodBuffAtk": 0,
        "foodBuffCritPct": 0,
        "parryCancelMystic": false,
        "includeAttributeConversions": true,
        "divinecraft": "firePoison",
        "script": "wraithstrike",
        "bowRingSet": "critical",
        "foodBuff": "simmeringFishSlices",
        "includeArsenal": true,
        "includeOddities": true,
        "targetBelow40Qi": false,
        "targetAbove60Qi": true,
        "targetBelow40Hp": false,
        "targetAbove60Hp": true,
        "useMedicine": false,
        "disableBaseSystemStats": false
      }
    }
  }
] as const

export const BUILD_PRESETS: BuildPreset[] = RAW_PRESETS.map(p => ({
  ...p,
  config: {
    ...p.config,
    gearSlots: p.config.gearSlots.map(g => ({ ...g, lines: g.lines.map(l => ({ ...l })) })),
    innerWays: p.config.innerWays.map(i => ({ ...i })),
    equippedMysticIds: [...p.config.equippedMysticIds],
    rotation: p.config.rotation.map(r => ({ ...r })),
    conditions: { ...p.config.conditions },
    directOverride: { ...DEFAULT_DIRECT_OVERRIDE },
  },
})) as unknown as BuildPreset[]
