import type { WeaponDef } from "@/engine/types"

export const WEAPONS: WeaponDef[] = [
  {
    "id": "nameless-sword",
    "name": "Nameless Sword",
    "cnName": "无名剑法",
    "archetype": "sword",
    "path": "bellstrike",
    "subPath": "splendor",
    "subPathLabel": "Bellstrike - Splendor",
    "globalTier": "S",
    "cnTier": "A",
    "releasedGlobal": true,
    "role": "Charged Sword Waves & Qi Shield",
    "recommendedBuild": "balanced",
    "baseScalingMultiplier": 1.08,
    "hitsPerSecond": 2.05,
    "pathScalingWeight": 1.08,
    "bestPairIds": [
      "nameless-spear",
      "strategic-sword",
      "panacea-fan"
    ],
    "recommendedGearSets": [
      "ivorybloom",
      "hawkwing",
      "formbend"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "sword-morph",
      "battle-anthem",
      "breaking-point"
    ],
    "statPriorities": [
      "Effective Precision (95%+)",
      "Crit Rate + Direct Crit",
      "Max Physical ATK",
      "Charged Skill DMG & Bellstrike ATK"
    ],
    "skills": [
      {
        "id": "ns-light-chain",
        "name": "Vagrant Four-Slash Chain",
        "category": "light",
        "motionValue": 2.1,
        "hits": 4,
        "durationSec": 1.65,
        "vitalityGain": 8,
        "isBleedDot": false
      },
      {
        "id": "ns-charged-waves",
        "name": "Homeless Sword · Triple Wave",
        "category": "charged",
        "motionValue": 4.35,
        "hits": 3,
        "durationSec": 1.85,
        "vitalityGain": 12,
        "isBleedDot": false
      },
      {
        "id": "ns-martial-shadow",
        "name": "Shadowstep Dash Slash",
        "category": "martial",
        "motionValue": 3.1,
        "hits": 2,
        "durationSec": 1.15,
        "vitalityGain": 10,
        "isBleedDot": false
      },
      {
        "id": "ns-switch-thrust",
        "name": "Feathered Qi Shield Draw",
        "category": "switch",
        "motionValue": 1.85,
        "hits": 2,
        "durationSec": 0.75,
        "vitalityGain": 6,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "nameless-spear",
    "name": "Nameless Spear",
    "cnName": "无名枪法",
    "archetype": "spear",
    "path": "bellstrike",
    "subPath": "splendor",
    "subPathLabel": "Bellstrike - Splendor",
    "globalTier": "A",
    "cnTier": "A",
    "releasedGlobal": true,
    "role": "Charged Multi-Thrust & Immobilize",
    "recommendedBuild": "balanced",
    "baseScalingMultiplier": 1.04,
    "hitsPerSecond": 1.9,
    "pathScalingWeight": 1.02,
    "bestPairIds": [
      "nameless-sword",
      "heavenquaker-spear",
      "trialedge-spear"
    ],
    "recommendedGearSets": [
      "ivorybloom",
      "jadeware",
      "formbend"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "battle-anthem",
      "sword-morph",
      "mountains-might"
    ],
    "statPriorities": [
      "Effective Precision (95%+)",
      "Charged Skill DMG Boost",
      "Max Physical ATK",
      "Physical Penetration"
    ],
    "skills": [
      {
        "id": "nsp-light-chain",
        "name": "Stormpierce Spear Combo",
        "category": "light",
        "motionValue": 1.95,
        "hits": 4,
        "durationSec": 1.7,
        "vitalityGain": 8,
        "isBleedDot": false
      },
      {
        "id": "nsp-charged-flurry",
        "name": "Unrivaled Stormthrust",
        "category": "charged",
        "motionValue": 4.15,
        "hits": 6,
        "durationSec": 2.1,
        "vitalityGain": 14,
        "isBleedDot": false
      },
      {
        "id": "nsp-martial-lock",
        "name": "Qiankun's Lock",
        "category": "martial",
        "motionValue": 2.65,
        "hits": 2,
        "durationSec": 1.1,
        "vitalityGain": 12,
        "isBleedDot": false
      },
      {
        "id": "nsp-switch-sweep",
        "name": "Legionbreaker Draw",
        "category": "switch",
        "motionValue": 1.7,
        "hits": 1,
        "durationSec": 0.7,
        "vitalityGain": 6,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "strategic-sword",
    "name": "Strategic Sword",
    "cnName": "积矩九剑",
    "archetype": "sword",
    "path": "bellstrike",
    "subPath": "umbra",
    "subPathLabel": "Bellstrike - Umbra",
    "globalTier": "T0.5",
    "cnTier": "S",
    "releasedGlobal": true,
    "role": "Affinity Bleed Detonator",
    "recommendedBuild": "affinity",
    "baseScalingMultiplier": 1.06,
    "hitsPerSecond": 2.4,
    "pathScalingWeight": 1.14,
    "bestPairIds": [
      "heavenquaker-spear",
      "nameless-sword"
    ],
    "recommendedGearSets": [
      "hawkwing",
      "jadeware",
      "eaglerise"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "sword-horizon",
      "fivefold-bleed",
      "wolfchasers-art"
    ],
    "statPriorities": [
      "Affinity Rate (35–40% capped)",
      "Max Physical ATK",
      "Effective Precision (97%+)",
      "Physical Penetration & Affinity DMG"
    ],
    "skills": [
      {
        "id": "ss-light-chain",
        "name": "Ninefold Edge Chain",
        "category": "light",
        "motionValue": 2.05,
        "hits": 4,
        "durationSec": 1.5,
        "vitalityGain": 9,
        "isBleedDot": false
      },
      {
        "id": "ss-martial-innertrack",
        "name": "Inner Track Slash + Horizon",
        "category": "martial",
        "motionValue": 4.55,
        "hits": 5,
        "durationSec": 1.65,
        "vitalityGain": 14,
        "isBleedDot": false
      },
      {
        "id": "ss-charged-crimson",
        "name": "Second Track Crimson Detonation",
        "category": "charged",
        "motionValue": 3.9,
        "hits": 3,
        "durationSec": 1.45,
        "vitalityGain": 10,
        "isBleedDot": false
      },
      {
        "id": "ss-bleed-tick",
        "name": "5-Stack Bleed & Weeping Blood",
        "category": "bleedDot",
        "motionValue": 3.25,
        "hits": 5,
        "durationSec": 3,
        "vitalityGain": 0,
        "isBleedDot": true
      }
    ]
  },
  {
    "id": "heavenquaker-spear",
    "name": "Heavenquaker Spear",
    "cnName": "九曲惊神枪",
    "archetype": "spear",
    "path": "bellstrike",
    "subPath": "umbra",
    "subPathLabel": "Bellstrike - Umbra",
    "globalTier": "S",
    "cnTier": "S",
    "releasedGlobal": true,
    "role": "Consecutive-Hit Bleed Primer",
    "recommendedBuild": "affinity",
    "baseScalingMultiplier": 1.04,
    "hitsPerSecond": 2.25,
    "pathScalingWeight": 1.12,
    "bestPairIds": [
      "strategic-sword",
      "nameless-spear"
    ],
    "recommendedGearSets": [
      "hawkwing",
      "jadeware",
      "eaglerise"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "wolfchasers-art",
      "fivefold-bleed",
      "sword-horizon"
    ],
    "statPriorities": [
      "Affinity Rate",
      "Max Physical ATK",
      "Affinity DMG Bonus",
      "Physical Penetration"
    ],
    "skills": [
      {
        "id": "hq-light-chain",
        "name": "Nine-Bend Sweep Chain",
        "category": "light",
        "motionValue": 2,
        "hits": 4,
        "durationSec": 1.6,
        "vitalityGain": 8,
        "isBleedDot": false
      },
      {
        "id": "hq-martial-sober",
        "name": "Sober Sorrow · 10-Hit Flurry",
        "category": "martial",
        "motionValue": 4.45,
        "hits": 10,
        "durationSec": 1.9,
        "vitalityGain": 16,
        "isBleedDot": false
      },
      {
        "id": "hq-heavy-sweep",
        "name": "Drifting Cloud Sweep",
        "category": "heavy",
        "motionValue": 2.75,
        "hits": 2,
        "durationSec": 1.15,
        "vitalityGain": 8,
        "isBleedDot": false
      },
      {
        "id": "hq-switch-pierce",
        "name": "Bleed-Render Draw Thrust",
        "category": "switch",
        "motionValue": 2.1,
        "hits": 2,
        "durationSec": 0.8,
        "vitalityGain": 7,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "trialedge-spear",
    "name": "Trialedge Spear",
    "cnName": "决狱悬锋枪",
    "archetype": "spear",
    "path": "bellstrike",
    "subPath": "bolt",
    "subPathLabel": "Bellstrike - Bolt",
    "globalTier": "S",
    "cnTier": "S",
    "releasedGlobal": true,
    "role": "Lightning Mark Burst & Execution",
    "recommendedBuild": "crit",
    "baseScalingMultiplier": 1.11,
    "hitsPerSecond": 2.15,
    "pathScalingWeight": 1.1,
    "bestPairIds": [
      "peakwane-spear",
      "strategic-sword"
    ],
    "recommendedGearSets": [
      "ivorybloom",
      "hawkwing",
      "calmwaters"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "breaking-point",
      "battle-anthem",
      "adaptive-steel"
    ],
    "statPriorities": [
      "Critical Rate & Direct Crit",
      "Critical DMG Bonus",
      "Physical Penetration",
      "Bellstrike Max ATK"
    ],
    "skills": [
      {
        "id": "te-light-chain",
        "name": "Verdict Pike Combo",
        "category": "light",
        "motionValue": 2.15,
        "hits": 4,
        "durationSec": 1.55,
        "vitalityGain": 9,
        "isBleedDot": false
      },
      {
        "id": "te-martial-bolt",
        "name": "Skyfall Judgment Plunge",
        "category": "martial",
        "motionValue": 4.75,
        "hits": 3,
        "durationSec": 1.7,
        "vitalityGain": 14,
        "isBleedDot": false
      },
      {
        "id": "te-charged-pierce",
        "name": "Thunder-Split Piercer",
        "category": "charged",
        "motionValue": 3.85,
        "hits": 2,
        "durationSec": 1.45,
        "vitalityGain": 11,
        "isBleedDot": false
      },
      {
        "id": "te-switch-draw",
        "name": "Execution Seal Draw",
        "category": "switch",
        "motionValue": 2,
        "hits": 2,
        "durationSec": 0.75,
        "vitalityGain": 7,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "peakwane-spear",
    "name": "Peakwane Spear",
    "cnName": "拨山取月枪",
    "archetype": "spear",
    "path": "bellstrike",
    "subPath": "bolt",
    "subPathLabel": "Bellstrike - Bolt",
    "globalTier": "S",
    "cnTier": "S",
    "releasedGlobal": true,
    "role": "Moon-Arc Cleave & Posture Breaker",
    "recommendedBuild": "crit",
    "baseScalingMultiplier": 1.07,
    "hitsPerSecond": 1.95,
    "pathScalingWeight": 1.08,
    "bestPairIds": [
      "trialedge-spear",
      "nameless-sword"
    ],
    "recommendedGearSets": [
      "ivorybloom",
      "jadeware",
      "agile-steps"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "breaking-point",
      "insightful-strike",
      "battle-anthem"
    ],
    "statPriorities": [
      "Critical Rate",
      "Boss DMG Boost",
      "Physical Penetration",
      "Max Physical ATK"
    ],
    "skills": [
      {
        "id": "pw-light-chain",
        "name": "Mountain-Parting Halberd Chain",
        "category": "light",
        "motionValue": 2.05,
        "hits": 4,
        "durationSec": 1.65,
        "vitalityGain": 8,
        "isBleedDot": false
      },
      {
        "id": "pw-martial-moon",
        "name": "Lunar Crescent Vault",
        "category": "martial",
        "motionValue": 4.15,
        "hits": 4,
        "durationSec": 1.65,
        "vitalityGain": 13,
        "isBleedDot": false
      },
      {
        "id": "pw-heavy-slam",
        "name": "Peak-Shatter Slam",
        "category": "heavy",
        "motionValue": 3.15,
        "hits": 2,
        "durationSec": 1.3,
        "vitalityGain": 9,
        "isBleedDot": false
      },
      {
        "id": "pw-switch-hook",
        "name": "Crescent Draw Hook",
        "category": "switch",
        "motionValue": 1.9,
        "hits": 2,
        "durationSec": 0.75,
        "vitalityGain": 6,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "inkwell-fan",
    "name": "Inkwell Fan",
    "cnName": "青山执笔",
    "archetype": "fan",
    "path": "silkbind",
    "subPath": "jade",
    "subPathLabel": "Silkbind - Jade",
    "globalTier": "B",
    "cnTier": "B",
    "releasedGlobal": true,
    "role": "Mid-Range Wind Control & Setup",
    "recommendedBuild": "crit",
    "baseScalingMultiplier": 0.89,
    "hitsPerSecond": 2.05,
    "pathScalingWeight": 0.96,
    "bestPairIds": [
      "vernal-umbrella",
      "panacea-fan"
    ],
    "recommendedGearSets": [
      "mistwillow",
      "ivorybloom",
      "beyond-the-chill"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "blossom-barrage",
      "celestial-vigor",
      "battle-anthem"
    ],
    "statPriorities": [
      "Precision Rate (95%+)",
      "Crit Rate & Crit DMG",
      "Silkbind ATK",
      "Max Physical ATK"
    ],
    "skills": [
      {
        "id": "iw-light-chain",
        "name": "Brushstroke Gale Volleys",
        "category": "light",
        "motionValue": 1.75,
        "hits": 4,
        "durationSec": 1.6,
        "vitalityGain": 8,
        "isBleedDot": false
      },
      {
        "id": "iw-heavy-lift",
        "name": "Greenhill Whirlwind Lift",
        "category": "heavy",
        "motionValue": 2.45,
        "hits": 3,
        "durationSec": 1.25,
        "vitalityGain": 10,
        "isBleedDot": false
      },
      {
        "id": "iw-martial-ink",
        "name": "Scroll of Thousand Peaks",
        "category": "martial",
        "motionValue": 3.35,
        "hits": 5,
        "durationSec": 1.55,
        "vitalityGain": 12,
        "isBleedDot": false
      },
      {
        "id": "iw-switch-snap",
        "name": "Ink-Snap Retreat",
        "category": "switch",
        "motionValue": 1.55,
        "hits": 2,
        "durationSec": 0.7,
        "vitalityGain": 6,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "vernal-umbrella",
    "name": "Vernal Umbrella",
    "cnName": "九重春色",
    "archetype": "umbrella",
    "path": "silkbind",
    "subPath": "jade",
    "subPathLabel": "Silkbind - Jade",
    "globalTier": "B",
    "cnTier": "A",
    "releasedGlobal": true,
    "role": "Aerial Turret & Sustained Zoning",
    "recommendedBuild": "balanced",
    "baseScalingMultiplier": 0.92,
    "hitsPerSecond": 2.25,
    "pathScalingWeight": 0.98,
    "bestPairIds": [
      "inkwell-fan",
      "soulshade-umbrella"
    ],
    "recommendedGearSets": [
      "mistwillow",
      "ivorybloom",
      "beyond-the-chill"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "blossom-barrage",
      "celestial-vigor",
      "adaptive-steel"
    ],
    "statPriorities": [
      "Precision Rate (95%+)",
      "Crit Rate",
      "Silkbind ATK",
      "Weapon / Martial DMG Boost"
    ],
    "skills": [
      {
        "id": "vu-light-chain",
        "name": "Spring-Bloom Dart Volley",
        "category": "light",
        "motionValue": 1.85,
        "hits": 5,
        "durationSec": 1.65,
        "vitalityGain": 9,
        "isBleedDot": false
      },
      {
        "id": "vu-charged-hover",
        "name": "Ninefold Petal Turret",
        "category": "charged",
        "motionValue": 3.6,
        "hits": 8,
        "durationSec": 2.1,
        "vitalityGain": 14,
        "isBleedDot": false
      },
      {
        "id": "vu-martial-spin",
        "name": "Unfurling Canopy Barrage",
        "category": "martial",
        "motionValue": 3.25,
        "hits": 6,
        "durationSec": 1.6,
        "vitalityGain": 11,
        "isBleedDot": false
      },
      {
        "id": "vu-switch-glide",
        "name": "Petal-Drift Draw",
        "category": "switch",
        "motionValue": 1.6,
        "hits": 2,
        "durationSec": 0.7,
        "vitalityGain": 6,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "panacea-fan",
    "name": "Panacea Fan",
    "cnName": "明川药典",
    "archetype": "fan",
    "path": "silkbind",
    "subPath": "deluge",
    "subPathLabel": "Silkbind - Deluge",
    "globalTier": "A",
    "cnTier": "A",
    "releasedGlobal": true,
    "role": "Primary Raid Healer & Revive",
    "recommendedBuild": "sustain",
    "baseScalingMultiplier": 0.8,
    "hitsPerSecond": 1.8,
    "pathScalingWeight": 0.94,
    "bestPairIds": [
      "soulshade-umbrella",
      "willowbend-fan"
    ],
    "recommendedGearSets": [
      "rainwhisper",
      "whirlsnow",
      "eaglerise"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "celestial-vigor",
      "vital-leech",
      "adaptive-steel"
    ],
    "statPriorities": [
      "Silkbind ATK",
      "Crit Rate (Heal Crits)",
      "Crit DMG Bonus (Rainwhisper)",
      "Max Physical ATK"
    ],
    "skills": [
      {
        "id": "pf-light-chain",
        "name": "Herbal Breeze Fan Combo",
        "category": "light",
        "motionValue": 1.55,
        "hits": 4,
        "durationSec": 1.6,
        "vitalityGain": 9,
        "isBleedDot": false
      },
      {
        "id": "pf-martial-dew",
        "name": "Cloudburst Dew Sanctuary",
        "category": "martial",
        "motionValue": 2.35,
        "hits": 4,
        "durationSec": 1.5,
        "vitalityGain": 15,
        "isBleedDot": false
      },
      {
        "id": "pf-heavy-wave",
        "name": "Emerald Pulse Wave",
        "category": "heavy",
        "motionValue": 2.1,
        "hits": 2,
        "durationSec": 1.15,
        "vitalityGain": 8,
        "isBleedDot": false
      },
      {
        "id": "pf-switch-mend",
        "name": "Reviving Gale Draw",
        "category": "switch",
        "motionValue": 1.35,
        "hits": 2,
        "durationSec": 0.75,
        "vitalityGain": 7,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "soulshade-umbrella",
    "name": "Soulshade Umbrella",
    "cnName": "千香引魂蛊",
    "archetype": "umbrella",
    "path": "silkbind",
    "subPath": "deluge",
    "subPathLabel": "Silkbind - Deluge",
    "globalTier": "A",
    "cnTier": "A",
    "releasedGlobal": true,
    "role": "Team Damage Amp & Off-Field HoT",
    "recommendedBuild": "sustain",
    "baseScalingMultiplier": 0.84,
    "hitsPerSecond": 1.85,
    "pathScalingWeight": 0.94,
    "bestPairIds": [
      "panacea-fan",
      "museflow-drum"
    ],
    "recommendedGearSets": [
      "rainwhisper",
      "whirlsnow",
      "formbend"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "celestial-vigor",
      "vital-leech",
      "blossom-barrage"
    ],
    "statPriorities": [
      "Silkbind ATK",
      "Crit Rate",
      "Max Physical ATK",
      "Mystic Skill DMG Boost"
    ],
    "skills": [
      {
        "id": "su-light-chain",
        "name": "Incense Mist Volley",
        "category": "light",
        "motionValue": 1.65,
        "hits": 4,
        "durationSec": 1.6,
        "vitalityGain": 8,
        "isBleedDot": false
      },
      {
        "id": "su-martial-echo",
        "name": "Echoes of a Thousand Tunes",
        "category": "martial",
        "motionValue": 2.75,
        "hits": 5,
        "durationSec": 1.55,
        "vitalityGain": 14,
        "isBleedDot": false
      },
      {
        "id": "su-heavy-bloom",
        "name": "Soul-Tether Canopy",
        "category": "heavy",
        "motionValue": 2.25,
        "hits": 3,
        "durationSec": 1.2,
        "vitalityGain": 9,
        "isBleedDot": false
      },
      {
        "id": "su-switch-drift",
        "name": "Fragrant Gu Draw",
        "category": "switch",
        "motionValue": 1.45,
        "hits": 2,
        "durationSec": 0.75,
        "vitalityGain": 6,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "museflow-drum",
    "name": "Museflow Drum",
    "cnName": "文动霓裳",
    "archetype": "drum",
    "path": "silkbind",
    "subPath": "wings",
    "subPathLabel": "Silkbind - Wings",
    "globalTier": "S",
    "cnTier": "S",
    "releasedGlobal": true,
    "role": "Sonic Resonance Buffer & Pulse DPS",
    "recommendedBuild": "balanced",
    "baseScalingMultiplier": 1.01,
    "hitsPerSecond": 2.3,
    "pathScalingWeight": 1.06,
    "bestPairIds": [
      "willowbend-fan",
      "soulshade-umbrella"
    ],
    "recommendedGearSets": [
      "ivorybloom",
      "mistwillow",
      "eaglerise"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "celestial-vigor",
      "blossom-barrage",
      "breaking-point"
    ],
    "statPriorities": [
      "Silkbind Max ATK",
      "Crit Rate & Direct Crit",
      "Precision Rate (95%+)",
      "Boss DMG Boost"
    ],
    "skills": [
      {
        "id": "md-light-chain",
        "name": "Rainbow Skirt Cadence",
        "category": "light",
        "motionValue": 1.95,
        "hits": 5,
        "durationSec": 1.55,
        "vitalityGain": 10,
        "isBleedDot": false
      },
      {
        "id": "md-martial-chorus",
        "name": "Celestial Resonance Chorus",
        "category": "martial",
        "motionValue": 4.05,
        "hits": 6,
        "durationSec": 1.75,
        "vitalityGain": 15,
        "isBleedDot": false
      },
      {
        "id": "md-charged-beat",
        "name": "Thunder-Pulse Finale",
        "category": "charged",
        "motionValue": 3.45,
        "hits": 3,
        "durationSec": 1.4,
        "vitalityGain": 11,
        "isBleedDot": false
      },
      {
        "id": "md-switch-chime",
        "name": "Silk-Chime Swap Beat",
        "category": "switch",
        "motionValue": 1.75,
        "hits": 2,
        "durationSec": 0.7,
        "vitalityGain": 7,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "willowbend-fan",
    "name": "Willowbend Fan",
    "cnName": "杏游草野",
    "archetype": "fan",
    "path": "silkbind",
    "subPath": "wings",
    "subPathLabel": "Silkbind - Wings",
    "globalTier": "A",
    "cnTier": "A",
    "releasedGlobal": true,
    "role": "Agile Wind-Step Skirmisher & Utility",
    "recommendedBuild": "crit",
    "baseScalingMultiplier": 0.96,
    "hitsPerSecond": 2.2,
    "pathScalingWeight": 1.03,
    "bestPairIds": [
      "museflow-drum",
      "panacea-fan"
    ],
    "recommendedGearSets": [
      "mistwillow",
      "ivorybloom",
      "calmwaters"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "celestial-vigor",
      "blossom-barrage",
      "adaptive-steel"
    ],
    "statPriorities": [
      "Crit Rate & Crit DMG",
      "Precision Rate",
      "Silkbind ATK",
      "Agility / Weapon DMG"
    ],
    "skills": [
      {
        "id": "wf-light-chain",
        "name": "Apricot Meadow Flutter",
        "category": "light",
        "motionValue": 1.85,
        "hits": 4,
        "durationSec": 1.5,
        "vitalityGain": 9,
        "isBleedDot": false
      },
      {
        "id": "wf-martial-gale",
        "name": "Willow-Whirlwind Dance",
        "category": "martial",
        "motionValue": 3.65,
        "hits": 5,
        "durationSec": 1.55,
        "vitalityGain": 13,
        "isBleedDot": false
      },
      {
        "id": "wf-heavy-arc",
        "name": "Verdant Arc Sweep",
        "category": "heavy",
        "motionValue": 2.55,
        "hits": 3,
        "durationSec": 1.15,
        "vitalityGain": 8,
        "isBleedDot": false
      },
      {
        "id": "wf-switch-step",
        "name": "Breeze-Step Draw",
        "category": "switch",
        "motionValue": 1.7,
        "hits": 2,
        "durationSec": 0.7,
        "vitalityGain": 6,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "thundercry-blade",
    "name": "Thundercry Blade",
    "cnName": "嗟夫刀法",
    "archetype": "moBlade",
    "path": "stonesplit",
    "subPath": "might",
    "subPathLabel": "Stonesplit - Might",
    "globalTier": "A",
    "cnTier": "A",
    "releasedGlobal": true,
    "role": "Heavy Mo-Blade Cleave & Shield",
    "recommendedBuild": "affinity",
    "baseScalingMultiplier": 1.68,
    "hitsPerSecond": 1.2,
    "pathScalingWeight": 1.07,
    "bestPairIds": [
      "stormbreaker-spear",
      "phalanxbane-blade"
    ],
    "recommendedGearSets": [
      "rainwhisper",
      "hawkwing",
      "moonflare"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "exquisite-scenery",
      "battle-anthem",
      "blades-will"
    ],
    "statPriorities": [
      "Max Physical ATK",
      "Affinity Rate (35%+)",
      "Charged Skill DMG Boost",
      "Stonesplit ATK"
    ],
    "skills": [
      {
        "id": "tc-light-chain",
        "name": "Heavy Mo-Blade Cleave",
        "category": "light",
        "motionValue": 2.85,
        "hits": 3,
        "durationSec": 2,
        "vitalityGain": 10,
        "isBleedDot": false
      },
      {
        "id": "tc-charged-thunder",
        "name": "Lv3 Thundercry Overhead",
        "category": "charged",
        "motionValue": 6.2,
        "hits": 2,
        "durationSec": 2.15,
        "vitalityGain": 14,
        "isBleedDot": false
      },
      {
        "id": "tc-martial-gale",
        "name": "Sunrush Gale Shield Bash",
        "category": "martial",
        "motionValue": 3.4,
        "hits": 2,
        "durationSec": 1.25,
        "vitalityGain": 12,
        "isBleedDot": false
      },
      {
        "id": "tc-switch-draw",
        "name": "Ironwall Draw Cleave",
        "category": "switch",
        "motionValue": 2.45,
        "hits": 1,
        "durationSec": 0.85,
        "vitalityGain": 7,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "stormbreaker-spear",
    "name": "Stormbreaker Spear",
    "cnName": "八方风雷枪",
    "archetype": "spear",
    "path": "stonesplit",
    "subPath": "might",
    "subPathLabel": "Stonesplit - Might",
    "globalTier": "B",
    "cnTier": "B",
    "releasedGlobal": true,
    "role": "Raid Tank Aggro & Armor Shred",
    "recommendedBuild": "sustain",
    "baseScalingMultiplier": 1.05,
    "hitsPerSecond": 1.7,
    "pathScalingWeight": 0.98,
    "bestPairIds": [
      "thundercry-blade",
      "phalanxbane-blade"
    ],
    "recommendedGearSets": [
      "formbend",
      "moonflare",
      "flawless-defense"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "exquisite-scenery",
      "battle-anthem",
      "vital-leech"
    ],
    "statPriorities": [
      "Physical Penetration",
      "Max Physical ATK",
      "Stonesplit ATK",
      "Precision Rate"
    ],
    "skills": [
      {
        "id": "sb-light-chain",
        "name": "Eight-Direction Pike Combo",
        "category": "light",
        "motionValue": 2.1,
        "hits": 4,
        "durationSec": 1.75,
        "vitalityGain": 9,
        "isBleedDot": false
      },
      {
        "id": "sb-martial-roar",
        "name": "Storm Roar Shockwave",
        "category": "martial",
        "motionValue": 3.35,
        "hits": 3,
        "durationSec": 1.4,
        "vitalityGain": 14,
        "isBleedDot": false
      },
      {
        "id": "sb-charged-fury",
        "name": "Fury Spear Surge",
        "category": "charged",
        "motionValue": 3.9,
        "hits": 4,
        "durationSec": 1.85,
        "vitalityGain": 12,
        "isBleedDot": false
      },
      {
        "id": "sb-switch-brace",
        "name": "Thunder-Brace Draw",
        "category": "switch",
        "motionValue": 1.9,
        "hits": 2,
        "durationSec": 0.8,
        "vitalityGain": 7,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "snowparting-blade",
    "name": "Snowparting Blade",
    "cnName": "斩雪刀法",
    "archetype": "hengdao",
    "path": "stonesplit",
    "subPath": "strength",
    "subPathLabel": "Stonesplit - Strength",
    "globalTier": "S",
    "cnTier": "S",
    "releasedGlobal": true,
    "role": "Hengdao Parry-Draw & iai Burst",
    "recommendedBuild": "affinity",
    "baseScalingMultiplier": 1.24,
    "hitsPerSecond": 1.85,
    "pathScalingWeight": 1.12,
    "bestPairIds": [
      "phalanxbane-blade",
      "heng-blade"
    ],
    "recommendedGearSets": [
      "hawkwing",
      "rainwhisper",
      "agile-steps"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "blades-will",
      "exquisite-scenery",
      "breaking-point"
    ],
    "statPriorities": [
      "Affinity Rate (35–40%)",
      "Max Physical ATK",
      "Affinity DMG & Crit DMG",
      "Physical Penetration"
    ],
    "skills": [
      {
        "id": "spb-light-chain",
        "name": "Frost-Edge Four Cut",
        "category": "light",
        "motionValue": 2.35,
        "hits": 4,
        "durationSec": 1.65,
        "vitalityGain": 9,
        "isBleedDot": false
      },
      {
        "id": "spb-martial-snowsplit",
        "name": "Snowparting Iai Flash",
        "category": "martial",
        "motionValue": 5.05,
        "hits": 3,
        "durationSec": 1.55,
        "vitalityGain": 14,
        "isBleedDot": false
      },
      {
        "id": "spb-charged-moon",
        "name": "Severed Winter Draw",
        "category": "charged",
        "motionValue": 4.5,
        "hits": 2,
        "durationSec": 1.6,
        "vitalityGain": 12,
        "isBleedDot": false
      },
      {
        "id": "spb-switch-counter",
        "name": "Deflect Counter-Sheathe",
        "category": "switch",
        "motionValue": 2.45,
        "hits": 2,
        "durationSec": 0.75,
        "vitalityGain": 8,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "phalanxbane-blade",
    "name": "Phalanxbane Blade",
    "cnName": "十方破阵",
    "archetype": "moBlade",
    "path": "stonesplit",
    "subPath": "strength",
    "subPathLabel": "Stonesplit - Strength",
    "globalTier": "S",
    "cnTier": "S",
    "releasedGlobal": true,
    "role": "Formation-Breaking Mo-Blade Switch",
    "recommendedBuild": "affinity",
    "baseScalingMultiplier": 1.52,
    "hitsPerSecond": 1.35,
    "pathScalingWeight": 1.1,
    "bestPairIds": [
      "snowparting-blade",
      "thundercry-blade"
    ],
    "recommendedGearSets": [
      "hawkwing",
      "rainwhisper",
      "moonflare"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "blades-will",
      "exquisite-scenery",
      "battle-anthem"
    ],
    "statPriorities": [
      "Max Physical ATK",
      "Affinity Rate",
      "Charged Skill DMG Boost",
      "Stonesplit Max ATK"
    ],
    "skills": [
      {
        "id": "pb-light-chain",
        "name": "Vanguard Crusher Chain",
        "category": "light",
        "motionValue": 2.65,
        "hits": 3,
        "durationSec": 1.85,
        "vitalityGain": 10,
        "isBleedDot": false
      },
      {
        "id": "pb-martial-phalanx",
        "name": "Ten-Directions Formation Break",
        "category": "martial",
        "motionValue": 4.8,
        "hits": 3,
        "durationSec": 1.75,
        "vitalityGain": 14,
        "isBleedDot": false
      },
      {
        "id": "pb-charged-quake",
        "name": "Earth-Splitting Overhand",
        "category": "charged",
        "motionValue": 5.55,
        "hits": 2,
        "durationSec": 1.95,
        "vitalityGain": 13,
        "isBleedDot": false
      },
      {
        "id": "pb-switch-slam",
        "name": "Rampart Draw Smash",
        "category": "switch",
        "motionValue": 2.35,
        "hits": 1,
        "durationSec": 0.8,
        "vitalityGain": 8,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "panlong-staff",
    "name": "Panlong Staff",
    "cnName": "九衢龙见",
    "archetype": "staff",
    "path": "stonesplit",
    "subPath": "ascent",
    "subPathLabel": "Stonesplit - Ascent",
    "globalTier": "T0.5",
    "cnTier": "T0.5",
    "releasedGlobal": false,
    "role": "Coiling-Dragon Stance & Aerial Vault",
    "recommendedBuild": "balanced",
    "baseScalingMultiplier": 1.15,
    "hitsPerSecond": 2.35,
    "pathScalingWeight": 1.15,
    "bestPairIds": [
      "heng-blade",
      "snowparting-blade"
    ],
    "recommendedGearSets": [
      "hawkwing",
      "jadeware",
      "agile-steps"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "blades-will",
      "breaking-point",
      "exquisite-scenery"
    ],
    "statPriorities": [
      "Physical Penetration (290+ CN)",
      "Affinity Rate & Crit Rate",
      "Max Physical ATK",
      "Boss DMG Boost"
    ],
    "skills": [
      {
        "id": "pl-light-chain",
        "name": "Nine-Ways Dragon Sweep",
        "category": "light",
        "motionValue": 2.25,
        "hits": 5,
        "durationSec": 1.5,
        "vitalityGain": 10,
        "isBleedDot": false
      },
      {
        "id": "pl-martial-coiling",
        "name": "Panlong Ascending Flurry",
        "category": "martial",
        "motionValue": 5.1,
        "hits": 7,
        "durationSec": 1.7,
        "vitalityGain": 15,
        "isBleedDot": false
      },
      {
        "id": "pl-charged-vault",
        "name": "Sky-Pillar Vault Slam",
        "category": "charged",
        "motionValue": 4.65,
        "hits": 3,
        "durationSec": 1.55,
        "vitalityGain": 12,
        "isBleedDot": false
      },
      {
        "id": "pl-switch-whirl",
        "name": "Dragon-Tail Snap",
        "category": "switch",
        "motionValue": 2.15,
        "hits": 2,
        "durationSec": 0.7,
        "vitalityGain": 8,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "heng-blade",
    "name": "Heng Blade",
    "cnName": "苍江忽渺",
    "archetype": "hengdao",
    "path": "stonesplit",
    "subPath": "ascent",
    "subPathLabel": "Stonesplit - Ascent",
    "globalTier": "S",
    "cnTier": "S",
    "releasedGlobal": false,
    "role": "Misty-River Dash Cut & Bleed Finisher",
    "recommendedBuild": "affinity",
    "baseScalingMultiplier": 1.22,
    "hitsPerSecond": 2,
    "pathScalingWeight": 1.13,
    "bestPairIds": [
      "panlong-staff",
      "snowparting-blade"
    ],
    "recommendedGearSets": [
      "hawkwing",
      "jadeware",
      "eaglerise"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "blades-will",
      "breaking-point",
      "adaptive-steel"
    ],
    "statPriorities": [
      "Affinity Rate",
      "Physical Penetration",
      "Max Physical ATK",
      "Affinity DMG Bonus"
    ],
    "skills": [
      {
        "id": "hb-light-chain",
        "name": "Vast-River Cross Cut",
        "category": "light",
        "motionValue": 2.2,
        "hits": 4,
        "durationSec": 1.55,
        "vitalityGain": 9,
        "isBleedDot": false
      },
      {
        "id": "hb-martial-mist",
        "name": "Fading Tide Horizon Slash",
        "category": "martial",
        "motionValue": 4.85,
        "hits": 4,
        "durationSec": 1.6,
        "vitalityGain": 14,
        "isBleedDot": false
      },
      {
        "id": "hb-heavy-rend",
        "name": "Riverbend Cleave",
        "category": "heavy",
        "motionValue": 3.1,
        "hits": 2,
        "durationSec": 1.2,
        "vitalityGain": 9,
        "isBleedDot": false
      },
      {
        "id": "hb-switch-flash",
        "name": "Misty-Sheathe Switch",
        "category": "switch",
        "motionValue": 2.25,
        "hits": 2,
        "durationSec": 0.72,
        "vitalityGain": 7,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "infernal-twinblades",
    "name": "Infernal Twinblades",
    "cnName": "泥犁三垢",
    "archetype": "twinblades",
    "path": "bamboocut",
    "subPath": "wind",
    "subPathLabel": "Bamboocut - Wind",
    "globalTier": "A",
    "cnTier": "A",
    "releasedGlobal": true,
    "role": "Ultra-Fast Combo Crit Shredder",
    "recommendedBuild": "crit",
    "baseScalingMultiplier": 0.72,
    "hitsPerSecond": 3.45,
    "pathScalingWeight": 1.09,
    "bestPairIds": [
      "mortal-rope-dart",
      "riven-twinblades"
    ],
    "recommendedGearSets": [
      "swallowcall",
      "ivorybloom",
      "calmwaters"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "echoes-of-oblivion",
      "fury-harvest",
      "vendetta"
    ],
    "statPriorities": [
      "Effective Precision (97%+)",
      "Crit Rate + Direct Crit",
      "Crit DMG Bonus",
      "Bamboocut Max ATK"
    ],
    "skills": [
      {
        "id": "it-light-chain",
        "name": "Flamelash 6-Hit Flurry",
        "category": "light",
        "motionValue": 2.15,
        "hits": 6,
        "durationSec": 1.45,
        "vitalityGain": 11,
        "isBleedDot": false
      },
      {
        "id": "it-martial-calamity",
        "name": "Calamity Greed Frenzy",
        "category": "martial",
        "motionValue": 4.35,
        "hits": 9,
        "durationSec": 1.75,
        "vitalityGain": 14,
        "isBleedDot": false
      },
      {
        "id": "it-heavy-spin",
        "name": "Hellfire Scissor Cross",
        "category": "heavy",
        "motionValue": 2.7,
        "hits": 4,
        "durationSec": 1.15,
        "vitalityGain": 9,
        "isBleedDot": false
      },
      {
        "id": "it-switch-dash",
        "name": "Karma-Step Draw",
        "category": "switch",
        "motionValue": 1.8,
        "hits": 3,
        "durationSec": 0.65,
        "vitalityGain": 7,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "mortal-rope-dart",
    "name": "Mortal Rope Dart",
    "cnName": "粟子游尘",
    "archetype": "ropeDart",
    "path": "bamboocut",
    "subPath": "wind",
    "subPathLabel": "Bamboocut - Wind",
    "globalTier": "A",
    "cnTier": "A",
    "releasedGlobal": true,
    "role": "Rodent Swarm & Pursuit Buff",
    "recommendedBuild": "crit",
    "baseScalingMultiplier": 0.84,
    "hitsPerSecond": 2.7,
    "pathScalingWeight": 1.05,
    "bestPairIds": [
      "infernal-twinblades",
      "unfettered-rope-dart"
    ],
    "recommendedGearSets": [
      "swallowcall",
      "jadeware",
      "calmwaters"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "echoes-of-oblivion",
      "vendetta",
      "fury-harvest"
    ],
    "statPriorities": [
      "Crit Rate & Crit DMG",
      "Precision Rate",
      "Bamboocut ATK",
      "Weapon DMG Boost"
    ],
    "skills": [
      {
        "id": "mrd-light-chain",
        "name": "Wandering Dust Whip Chain",
        "category": "light",
        "motionValue": 1.9,
        "hits": 5,
        "durationSec": 1.5,
        "vitalityGain": 10,
        "isBleedDot": false
      },
      {
        "id": "mrd-martial-rodent",
        "name": "Rodent Rampage Swarm",
        "category": "martial",
        "motionValue": 3.85,
        "hits": 7,
        "durationSec": 1.65,
        "vitalityGain": 13,
        "isBleedDot": false
      },
      {
        "id": "mrd-charged-lash",
        "name": "Coiled Viper Snap",
        "category": "charged",
        "motionValue": 3.15,
        "hits": 3,
        "durationSec": 1.3,
        "vitalityGain": 9,
        "isBleedDot": false
      },
      {
        "id": "mrd-switch-reel",
        "name": "Tether-Reel Switch",
        "category": "switch",
        "motionValue": 1.65,
        "hits": 2,
        "durationSec": 0.65,
        "vitalityGain": 6,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "everspring-umbrella",
    "name": "Everspring Umbrella",
    "cnName": "醉梦游春",
    "archetype": "umbrella",
    "path": "bamboocut",
    "subPath": "dust",
    "subPathLabel": "Bamboocut - Dust",
    "globalTier": "S",
    "cnTier": "S",
    "releasedGlobal": true,
    "role": "Drunken-Spring Spin & Multi-Hit Burst",
    "recommendedBuild": "crit",
    "baseScalingMultiplier": 1.03,
    "hitsPerSecond": 2.65,
    "pathScalingWeight": 1.12,
    "bestPairIds": [
      "unfettered-rope-dart",
      "mortal-rope-dart"
    ],
    "recommendedGearSets": [
      "ivorybloom",
      "jadeware",
      "calmwaters"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "fury-harvest",
      "breaking-point",
      "seasonal-edge"
    ],
    "statPriorities": [
      "Effective Precision (97%+)",
      "Crit Rate + Direct Crit",
      "Crit DMG Bonus",
      "Bamboocut Max ATK & Penetration"
    ],
    "skills": [
      {
        "id": "eu-light-chain",
        "name": "Drunken Spring Blade Dance",
        "category": "light",
        "motionValue": 2.2,
        "hits": 5,
        "durationSec": 1.45,
        "vitalityGain": 10,
        "isBleedDot": false
      },
      {
        "id": "eu-martial-dream",
        "name": "Everlasting Dream Whirlwind",
        "category": "martial",
        "motionValue": 4.9,
        "hits": 8,
        "durationSec": 1.65,
        "vitalityGain": 15,
        "isBleedDot": false
      },
      {
        "id": "eu-charged-bloom",
        "name": "Spring-Tempest Concealed Edge",
        "category": "charged",
        "motionValue": 4.2,
        "hits": 5,
        "durationSec": 1.45,
        "vitalityGain": 12,
        "isBleedDot": false
      },
      {
        "id": "eu-switch-twirl",
        "name": "Mist-Canopy Draw",
        "category": "switch",
        "motionValue": 2.05,
        "hits": 3,
        "durationSec": 0.7,
        "vitalityGain": 7,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "unfettered-rope-dart",
    "name": "Unfettered Rope Dart",
    "cnName": "粟子行云",
    "archetype": "ropeDart",
    "path": "bamboocut",
    "subPath": "dust",
    "subPathLabel": "Bamboocut - Dust",
    "globalTier": "S",
    "cnTier": "S",
    "releasedGlobal": true,
    "role": "Cloud-Walk Tether & Crit Primer",
    "recommendedBuild": "crit",
    "baseScalingMultiplier": 0.98,
    "hitsPerSecond": 2.55,
    "pathScalingWeight": 1.1,
    "bestPairIds": [
      "everspring-umbrella",
      "heavenwill-gauntlets"
    ],
    "recommendedGearSets": [
      "ivorybloom",
      "jadeware",
      "calmwaters"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "fury-harvest",
      "vendetta",
      "seasonal-edge"
    ],
    "statPriorities": [
      "Crit Rate & Direct Crit",
      "Crit DMG Bonus",
      "Precision Rate",
      "Bamboocut Max ATK"
    ],
    "skills": [
      {
        "id": "urd-light-chain",
        "name": "Cloud-Drift Whip Combo",
        "category": "light",
        "motionValue": 2.05,
        "hits": 5,
        "durationSec": 1.45,
        "vitalityGain": 9,
        "isBleedDot": false
      },
      {
        "id": "urd-martial-cloud",
        "name": "Unfettered Sky-Bind",
        "category": "martial",
        "motionValue": 4.35,
        "hits": 7,
        "durationSec": 1.6,
        "vitalityGain": 14,
        "isBleedDot": false
      },
      {
        "id": "urd-heavy-arc",
        "name": "Sweeping Dust Ring",
        "category": "heavy",
        "motionValue": 2.85,
        "hits": 3,
        "durationSec": 1.15,
        "vitalityGain": 9,
        "isBleedDot": false
      },
      {
        "id": "urd-switch-snap",
        "name": "Cloud-Pull Switch",
        "category": "switch",
        "motionValue": 1.9,
        "hits": 2,
        "durationSec": 0.65,
        "vitalityGain": 7,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "heavenwill-gauntlets",
    "name": "Heavenwill Gauntlets",
    "cnName": "天志垂象",
    "archetype": "gauntlets",
    "path": "bamboocut",
    "subPath": "kite",
    "subPathLabel": "Bamboocut - Kite",
    "globalTier": "S",
    "cnTier": "T0.5",
    "releasedGlobal": true,
    "role": "Sky-Rending Fist & Mechanism Burst",
    "recommendedBuild": "crit",
    "baseScalingMultiplier": 1.09,
    "hitsPerSecond": 2.9,
    "pathScalingWeight": 1.16,
    "bestPairIds": [
      "skygrasp-rope-dart",
      "unfettered-rope-dart"
    ],
    "recommendedGearSets": [
      "ivorybloom",
      "jadeware",
      "agile-steps"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "fury-harvest",
      "breaking-point",
      "insightful-strike"
    ],
    "statPriorities": [
      "Effective Precision (98%+)",
      "Crit Rate + Direct Crit (80/20 cap)",
      "Physical Penetration",
      "Crit DMG & Bamboocut Max ATK"
    ],
    "skills": [
      {
        "id": "hwg-light-chain",
        "name": "Celestial Brass Fist Chain",
        "category": "light",
        "motionValue": 2.35,
        "hits": 6,
        "durationSec": 1.35,
        "vitalityGain": 11,
        "isBleedDot": false
      },
      {
        "id": "hwg-martial-starfall",
        "name": "Heavenwill Starfall Barrage",
        "category": "martial",
        "motionValue": 5.45,
        "hits": 9,
        "durationSec": 1.6,
        "vitalityGain": 16,
        "isBleedDot": false
      },
      {
        "id": "hwg-charged-breaker",
        "name": "Meteor-Knuckle Overdrive",
        "category": "charged",
        "motionValue": 4.8,
        "hits": 4,
        "durationSec": 1.45,
        "vitalityGain": 13,
        "isBleedDot": false
      },
      {
        "id": "hwg-switch-hook",
        "name": "Kite-Pulse Uppercut",
        "category": "switch",
        "motionValue": 2.25,
        "hits": 3,
        "durationSec": 0.65,
        "vitalityGain": 8,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "skygrasp-rope-dart",
    "name": "Skygrasp Rope Dart",
    "cnName": "千机索天",
    "archetype": "ropeDart",
    "path": "bamboocut",
    "subPath": "kite",
    "subPathLabel": "Bamboocut - Kite",
    "globalTier": "S",
    "cnTier": "T0.5",
    "releasedGlobal": true,
    "role": "Thousand-Mechanism Tether & Buff",
    "recommendedBuild": "crit",
    "baseScalingMultiplier": 1.02,
    "hitsPerSecond": 2.6,
    "pathScalingWeight": 1.12,
    "bestPairIds": [
      "heavenwill-gauntlets",
      "skystrike-gauntlets"
    ],
    "recommendedGearSets": [
      "ivorybloom",
      "jadeware",
      "calmwaters"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "fury-harvest",
      "breaking-point",
      "adaptive-steel"
    ],
    "statPriorities": [
      "Crit Rate & Crit DMG",
      "Physical Penetration",
      "Bamboocut Max ATK",
      "Boss DMG Boost"
    ],
    "skills": [
      {
        "id": "srd-light-chain",
        "name": "Mechanism Silk-Wire Whip",
        "category": "light",
        "motionValue": 2.1,
        "hits": 5,
        "durationSec": 1.4,
        "vitalityGain": 10,
        "isBleedDot": false
      },
      {
        "id": "srd-martial-grasp",
        "name": "Thousand-Mechanism Sky Snare",
        "category": "martial",
        "motionValue": 4.55,
        "hits": 7,
        "durationSec": 1.55,
        "vitalityGain": 15,
        "isBleedDot": false
      },
      {
        "id": "srd-heavy-snap",
        "name": "Gearwheel Ricochet",
        "category": "heavy",
        "motionValue": 2.95,
        "hits": 3,
        "durationSec": 1.1,
        "vitalityGain": 9,
        "isBleedDot": false
      },
      {
        "id": "srd-switch-zip",
        "name": "Grapple-Launch Switch",
        "category": "switch",
        "motionValue": 2.05,
        "hits": 2,
        "durationSec": 0.65,
        "vitalityGain": 8,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "skystrike-gauntlets",
    "name": "Skystrike Gauntlets",
    "cnName": "悬身拳法",
    "archetype": "gauntlets",
    "path": "bamboocut",
    "subPath": "draught",
    "subPathLabel": "Bamboocut - Draught",
    "globalTier": "S",
    "cnTier": "S",
    "releasedGlobal": true,
    "role": "Air-Suspended Dive Fist & Bleed Rush",
    "recommendedBuild": "balanced",
    "baseScalingMultiplier": 1.04,
    "hitsPerSecond": 2.85,
    "pathScalingWeight": 1.1,
    "bestPairIds": [
      "riven-twinblades",
      "skygrasp-rope-dart"
    ],
    "recommendedGearSets": [
      "swallowcall",
      "ivorybloom",
      "agile-steps"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "fury-harvest",
      "fivefold-bleed",
      "seasonal-edge"
    ],
    "statPriorities": [
      "Crit Rate & Affinity Hybrid",
      "Precision Rate (96%+)",
      "Bamboocut Max ATK",
      "Weapon DMG Boost"
    ],
    "skills": [
      {
        "id": "ssg-light-chain",
        "name": "Suspended Gale Jab Combo",
        "category": "light",
        "motionValue": 2.2,
        "hits": 6,
        "durationSec": 1.4,
        "vitalityGain": 10,
        "isBleedDot": false
      },
      {
        "id": "ssg-martial-dive",
        "name": "Cloud-Piercing Elbow Dive",
        "category": "martial",
        "motionValue": 4.7,
        "hits": 6,
        "durationSec": 1.55,
        "vitalityGain": 14,
        "isBleedDot": false
      },
      {
        "id": "ssg-charged-impact",
        "name": "Hollow-Palm Shockwave",
        "category": "charged",
        "motionValue": 4.15,
        "hits": 3,
        "durationSec": 1.4,
        "vitalityGain": 11,
        "isBleedDot": false
      },
      {
        "id": "ssg-switch-kick",
        "name": "Rising Swallow Draw",
        "category": "switch",
        "motionValue": 1.95,
        "hits": 2,
        "durationSec": 0.65,
        "vitalityGain": 7,
        "isBleedDot": false
      }
    ]
  },
  {
    "id": "riven-twinblades",
    "name": "Riven Twinblades",
    "cnName": "断水双诀",
    "archetype": "twinblades",
    "path": "bamboocut",
    "subPath": "draught",
    "subPathLabel": "Bamboocut - Draught",
    "globalTier": "S",
    "cnTier": "S",
    "releasedGlobal": true,
    "role": "Water-Severing Dual Cut & Laceration",
    "recommendedBuild": "affinity",
    "baseScalingMultiplier": 0.86,
    "hitsPerSecond": 3.15,
    "pathScalingWeight": 1.1,
    "bestPairIds": [
      "skystrike-gauntlets",
      "infernal-twinblades"
    ],
    "recommendedGearSets": [
      "hawkwing",
      "swallowcall",
      "calmwaters"
    ],
    "recommendedInnerWays": [
      "morale-chant",
      "fivefold-bleed",
      "echoes-of-oblivion",
      "fury-harvest"
    ],
    "statPriorities": [
      "Affinity Rate & Crit Rate",
      "Max Physical ATK",
      "Bamboocut Max ATK",
      "Physical Penetration"
    ],
    "skills": [
      {
        "id": "rtb-light-chain",
        "name": "Water-Parting Twin Cut",
        "category": "light",
        "motionValue": 2.15,
        "hits": 6,
        "durationSec": 1.4,
        "vitalityGain": 10,
        "isBleedDot": false
      },
      {
        "id": "rtb-martial-cascade",
        "name": "Severed Current Cascade",
        "category": "martial",
        "motionValue": 4.55,
        "hits": 8,
        "durationSec": 1.65,
        "vitalityGain": 14,
        "isBleedDot": false
      },
      {
        "id": "rtb-heavy-cross",
        "name": "Twin-Fang Scissor Rend",
        "category": "heavy",
        "motionValue": 2.8,
        "hits": 4,
        "durationSec": 1.15,
        "vitalityGain": 9,
        "isBleedDot": false
      },
      {
        "id": "rtb-bleed-tick",
        "name": "Severed Current Laceration",
        "category": "bleedDot",
        "motionValue": 2.45,
        "hits": 4,
        "durationSec": 2.8,
        "vitalityGain": 0,
        "isBleedDot": true
      }
    ]
  }
]
