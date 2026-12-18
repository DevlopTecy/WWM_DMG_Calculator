const BASE = import.meta.env.BASE_URL

const WEAPON_SPRITE_IDS = new Set([
  "everspring-umbrella",
  "heavenquaker-spear",
  "heavenwill-gauntlets",
  "infernal-twinblades",
  "inkwell-fan",
  "mortal-rope-dart",
  "museflow-drum",
  "nameless-spear",
  "nameless-sword",
  "panacea-fan",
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
  "cleftpeak",
  "cloudshear",
  "etherwrath",
  "frostgleam",
  "hawkwing",
  "ivorybloom",
  "jadeware",
  "mistwillow",
  "rainwhisper",
  "starweave",
  "swallowcall",
  "swaying-heights",
  "swift-gale",
  "tiltrim",
])

export function weaponIconUrl(weaponId: string | undefined): string | undefined {
  if (!weaponId || !WEAPON_SPRITE_IDS.has(weaponId)) return undefined
  return `${BASE}icons/weapons/${weaponId}.png`
}

export function setIconUrl(setId: string | undefined): string | undefined {
  if (!setId || !GEAR_SET_SPRITE_IDS.has(setId)) return undefined
  return `${BASE}icons/sets/${setId}.png`
}
