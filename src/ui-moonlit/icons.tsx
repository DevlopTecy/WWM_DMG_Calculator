import {
  Activity,
  Award,
  BookOpen,
  Compass,
  Crosshair,
  Droplets,
  Feather,
  Flame,
  FlaskConical,
  Gauge,
  Gem,
  Layers,
  Mountain,
  ScrollText,
  Shield,
  ShieldAlert,
  Sparkles,
  Sword,
  Swords,
  Target,
  Utensils,
  Wand2,
  Wind,
  Zap,
} from "lucide-react"

import type { GearSlotId, PathId, TuningStatKey } from "@/engine/types"

const BASE = import.meta.env.BASE_URL

const WEAPON_SPRITE_IDS = new Set([
  "everspring-umbrella",
  "heavenquaker-spear",
  "heavenwill-gauntlets",
  "heng-blade",
  "infernal-twinblades",
  "inkwell-fan",
  "mortal-rope-dart",
  "museflow-drum",
  "nameless-spear",
  "nameless-sword",
  "panacea-fan",
  "panlong-staff",
  "peakwane-spear",
  "phalanxbane-blade",
  "riven-twinblades",
  "skygrasp-rope-dart",
  "skystrike-gauntlets",
  "snowparting-blade",
  "soulshade-umbrella",
  "stormbreaker-spear",
  "strategic-sword",
  "thundercry-blade",
  "trialedge-spear",
  "unfettered-rope-dart",
  "vernal-umbrella",
  "willowbend-fan",
])

const GEAR_SET_SPRITE_IDS = new Set([
  "agile-steps",
  "beyond-the-chill",
  "calmwaters",
  "cleftpeak",
  "cloudshear",
  "eaglerise",
  "etherwrath",
  "flawless-defense",
  "formbend",
  "frostgleam",
  "hawkwing",
  "ivorybloom",
  "jadeware",
  "mistwillow",
  "moonflare",
  "rainwhisper",
  "starweave",
  "swallowcall",
  "swaying-heights",
  "swift-gale",
  "tiltrim",
  "whirlsnow",
])

export function weaponIconUrl(weaponId: string | undefined): string | undefined {
  if (!weaponId || !WEAPON_SPRITE_IDS.has(weaponId)) return undefined
  return `${BASE}icons/weapons/${weaponId}.png`
}

export function setIconUrl(setId: string | undefined): string | undefined {
  if (!setId || !GEAR_SET_SPRITE_IDS.has(setId)) return undefined
  return `${BASE}icons/sets/${setId}.png`
}

/** Custom crisp SVG slot silhouettes so Weapon/Disc/Pendant/Helmet/Armor/Greaves/Bracer look distinct. */
export function SlotIcon({ slotId, className = "h-4 w-4" }: { slotId: GearSlotId; className?: string }) {
  switch (slotId) {
    case "weapon1":
      return <Sword className={className} />
    case "weapon2":
      return <Swords className={className} />
    case "disc":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="2.8" />
          <path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3" strokeLinecap="round" />
        </svg>
      )
    case "pendant":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M8 3h8l-2 4h-4L8 3Z" strokeLinejoin="round" />
          <path d="M12 7l4.5 5.2L12 18.5 7.5 12.2 12 7Z" strokeLinejoin="round" />
          <path d="M12 18.5V22" strokeLinecap="round" />
        </svg>
      )
    case "helmet":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M5 14a7 7 0 0 1 14 0v4.5l-2.5 1.5h-9L5 18.5V14Z" strokeLinejoin="round" />
          <path d="M12 4v6M8 14h8" strokeLinecap="round" />
        </svg>
      )
    case "armor":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M8 4l4 2.5L16 4l4 3-2 4.5V20H6v-8.5L4 7l4-3Z" strokeLinejoin="round" />
          <path d="M12 6.5V20" strokeLinecap="round" />
        </svg>
      )
    case "greaves":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M7 4h4l1 9-1.5 7H6l1-7V4ZM13 4h4l1 9-1 7h-4.5l-.5-7V4Z" strokeLinejoin="round" />
        </svg>
      )
    case "wristguards":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M7 5h10l1.5 7-1.5 7H7l-1.5-7L7 5Z" strokeLinejoin="round" />
          <path d="M6.5 10h11M6.5 14h11" strokeLinecap="round" />
        </svg>
      )
  }
}

export function PathBadgeIcon({ pathId, className = "h-4 w-4" }: { pathId: PathId; className?: string }) {
  switch (pathId) {
    case "bellstrike":
      return <Zap className={`${className} text-mist`} />
    case "bamboocut":
      return <Wind className={`${className} text-rose`} />
    case "stonesplit":
      return <Mountain className={`${className} text-sand`} />
    case "silkbind":
      return <Feather className={`${className} text-sage`} />
  }
}

export function StatIcon({ stat, className = "h-4 w-4" }: { stat: TuningStatKey; className?: string }) {
  switch (stat) {
    case "maxPhysAtk":
    case "minPhysAtk":
      return <Sword className={`${className} text-sand`} />
    case "maxPathAtk":
    case "minPathAtk":
    case "offPathMinAtk":
    case "formlessAtk":
      return <Sparkles className={`${className} text-mist`} />
    case "precisionRatePct":
      return <Crosshair className={`${className} text-sage`} />
    case "critRatePct":
      return <Target className={`${className} text-sand`} />
    case "affinityRatePct":
      return <Gem className={`${className} text-mist`} />
    case "critDmgBonusPct":
    case "affinityDmgBonusPct":
      return <Flame className={`${className} text-sand`} />
    case "penetration":
    case "formlessPenetration":
      return <Shield className={`${className} text-rose`} />
    case "weaponDmgBoostPct":
    case "chargedDmgBoostPct":
      return <Swords className={`${className} text-sand`} />
    case "mysticDmgBoostPct":
      return <Wand2 className={`${className} text-mist`} />
    case "bossDmgBoostPct":
      return <Award className={`${className} text-rose`} />
    case "agility":
    case "power":
    case "momentum":
      return <Activity className={`${className} text-sage`} />
  }
}

export function ConditionGlyph({
  kind,
  id,
  className = "h-4 w-4",
}: {
  kind: "divinecraft" | "script" | "bowRing" | "food" | "innerWay" | "tier" | "bracket"
  id?: string
  className?: string
}) {
  if (kind === "divinecraft") {
    if (id?.startsWith("fire")) return <Flame className={`${className} text-sand`} />
    if (id?.startsWith("water")) return <Droplets className={`${className} text-mist`} />
    if (id?.startsWith("poison")) return <FlaskConical className={`${className} text-sage`} />
    return <Sparkles className={`${className} text-ink-muted`} />
  }
  if (kind === "script") return <ScrollText className={`${className} text-mist`} />
  if (kind === "bowRing") return <Compass className={`${className} text-sand`} />
  if (kind === "food") return <Utensils className={`${className} text-sage`} />
  if (kind === "innerWay") return <BookOpen className={`${className} text-sand`} />
  if (kind === "tier") return <Layers className={`${className} text-sand`} />
  return <ShieldAlert className={`${className} text-mist`} />
}

export function MetricGlyph({
  metric,
  className = "h-4 w-4",
}: {
  metric: "precision" | "crit" | "affinity" | "attack" | "abrasion" | "normal" | "gauge"
  className?: string
}) {
  switch (metric) {
    case "precision":
      return <Crosshair className={`${className} text-sage`} />
    case "crit":
      return <Target className={`${className} text-sand`} />
    case "affinity":
      return <Gem className={`${className} text-mist`} />
    case "attack":
      return <Swords className={`${className} text-sand`} />
    case "abrasion":
      return <ShieldAlert className={`${className} text-rose`} />
    case "normal":
      return <Sword className={`${className} text-ink-muted`} />
    case "gauge":
      return <Gauge className={`${className} text-sand`} />
  }
}
