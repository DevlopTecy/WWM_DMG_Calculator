import type { WeaponId } from "@/types"

const BASE = import.meta.env.BASE_URL

const weaponSpriteFile: Partial<Record<WeaponId, string>> = {
  boshanQuyueSpear: "peakwane-spear.png",
  everspring: "everspring-umbrella.png",
  heavenquakerSpear: "heavenquaker-spear.png",
  heavenwill: "heavenwill-gauntlets.png",
  infernalTwinblades: "infernal-twinblades.png",
  inkwellFan: "inkwell-fan.png",
  jueyuXuanfengSpear: "trialedge-spear.png",
  mortalRopeDart: "mortal-rope-dart.png",
  museflowWaistDrum: "museflow-drum.png",
  namelessSpear: "nameless-spear.png",
  namelessSword: "nameless-sword.png",
  panaceaFan: "panacea-fan.png",
  phalanxbane: "phalanxbane-blade.png",
  rivenTwinblades: "riven-twinblades.png",
  skygrasp: "skygrasp-rope-dart.png",
  skystrikeGauntlets: "skystrike-gauntlets.png",
  snowparting: "snowparting-blade.png",
  soulshadeUmbrella: "soulshade-umbrella.png",
  stormbreaker: "stormbreaker-spear.png",
  strategicSword: "strategic-sword.png",
  thundercry: "thundercry-blade.png",
  unfettered: "unfettered-rope-dart.png",
  vernalUmbrella: "vernal-umbrella.png",
  willowbendFan: "willowbend-fan.png",
}

const gearSetSpriteFile: Record<string, string> = {
  Hawkwing: "hawkwing.png",
  Rainwhisper: "rainwhisper.png",
  Cleftpeak: "cleftpeak.png",
  Mistwillow: "mistwillow.png",
  Ivorybloom: "ivorybloom.png",
  Jadeware: "jadeware.png",
  Swallowcall: "swallowcall.png",
  Starweave: "starweave.png",
  Etherwrath: "etherwrath.png",
  SwiftGale: "swift-gale.png",
  Cloudshear: "cloudshear.png",
  SwayingHeights: "swaying-heights.png",
  Frostgleam: "frostgleam.png",
  Tiltrim: "tiltrim.png",
}

export function weaponIconUrl(weaponId: WeaponId | string | undefined): string | undefined {
  if (!weaponId) return undefined
  const file = weaponSpriteFile[weaponId as WeaponId]
  return file ? `${BASE}icons/weapons/${file}` : undefined
}

export function setIconUrl(setId: string | undefined): string | undefined {
  if (!setId) return undefined
  const file = gearSetSpriteFile[setId]
  return file ? `${BASE}icons/sets/${file}` : undefined
}
