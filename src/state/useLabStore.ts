import { create } from "zustand"

import { BUILD_PRESETS, DEFAULT_DIRECT_OVERRIDE } from "@/data/presets"
import { WEAPONS } from "@/data/weapons"
import { GEAR_SETS } from "@/data/sets"
import {
  autoOptimizeBuild,
  createDefaultConfigForWeapon,
  getBreakthroughBaseline,
} from "@/engine/formulas"
import { INNER_WAYS } from "@/data/innerWays"
import type {
  BuildConfig,
  CombatConditions,
  DirectStatOverrides,
  EnemyLevelBracket,
  GearPiece,
  GearSlotId,
  RotationEntry,
  TuningStatKey,
} from "@/engine/types"
import { tierAffixAnchor } from "@/data/catalog"

const STORAGE_KEY = "wwm-build-lab-mit-v1"
const APPEARANCE_KEY = "wwm-appearance"

function cloneConfig(cfg: BuildConfig): BuildConfig {
  return {
    ...cfg,
    gearSlots: cfg.gearSlots.map(g => ({ ...g, lines: g.lines.map(l => ({ ...l })) })),
    innerWays: cfg.innerWays.map(i => ({ ...i })),
    equippedMysticIds: [...cfg.equippedMysticIds],
    rotation: cfg.rotation.map(r => ({ ...r })),
    conditions: { ...cfg.conditions },
    directOverride: { ...cfg.directOverride },
  }
}

type PersistedLabState = {
  profiles: BuildConfig[]
  activeProfileId: string
}

const LEGACY_PRESET_NAMES: Record<string, string> = {
  "Bamboocut - Kite · CN T0.5": "Gauntlets + Rope Dart · Burst",
  "Bamboocut - Dust · S-Tier": "Umbrella + Rope Dart · Ranged",
  "Bellstrike - Umbra · Raid Bleed": "Sword + Spear · Bleed Build",
  "Stonesplit - Strength · Hengdao": "Hengdao + Mo Blade · Deflect",
  "Lv 81 Unoptimized · Retune Demo": "Nameless Sword + Spear · Starter",
}

function loadInitialState(): PersistedLabState {
  const defaultProfile = cloneConfig(BUILD_PRESETS[2]?.config ?? BUILD_PRESETS[0].config)
  defaultProfile.id = "profile-main"
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedLabState>
      if (Array.isArray(parsed.profiles) && parsed.profiles.length > 0 && typeof parsed.activeProfileId === "string") {
        const normalized = parsed.profiles.map(p => ({
          ...p,
          name: LEGACY_PRESET_NAMES[p.name] ?? p.name,
          directOverride: { ...DEFAULT_DIRECT_OVERRIDE, ...(p.directOverride ?? {}) },
        }))
        const hasActive = normalized.some(p => p.id === parsed.activeProfileId)
        return {
          profiles: normalized,
          activeProfileId: hasActive ? parsed.activeProfileId : normalized[0].id,
        }
      }
    }
  } catch {
    // fallback cleanly to default profile
  }
  return {
    profiles: [defaultProfile, ...BUILD_PRESETS.slice(0, 3).map(p => cloneConfig(p.config))],
    activeProfileId: defaultProfile.id,
  }
}

function saveState(profiles: BuildConfig[], activeProfileId: string) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ profiles, activeProfileId }))
  } catch {
    // storage disabled/full
  }
}

function readInitialDarkMode(): boolean {
  try {
    return localStorage.getItem(APPEARANCE_KEY) !== "light"
  } catch {
    return true
  }
}

export type LabStore = {
  profiles: BuildConfig[]
  activeProfileId: string
  isDarkMode: boolean
  notice: string | null
  toggleTheme: () => void
  clearNotice: () => void
  showNotice: (msg: string) => void
  selectProfile: (id: string) => void
  createProfile: (name: string, fromPresetId?: string) => void
  importProfile: (cfg: BuildConfig) => void
  deleteProfile: (id: string) => void
  renameActiveProfile: (name: string) => void
  loadPreset: (presetId: string) => void
  selectWeaponPair: (weaponId: string, secondaryWeaponId?: string) => void
  setEnemyBracket: (bracket: EnemyLevelBracket) => void
  updateConditions: (patch: Partial<CombatConditions>) => void
  setDirectOverride: (next: DirectStatOverrides) => void
  updateDirectOverride: (patch: Partial<DirectStatOverrides>) => void
  resetDirectOverride: () => void
  updateInnerWay: (slotIndex: number, id: string, tier: number) => void
  updateGearPiece: (slotId: GearSlotId, next: GearPiece) => void
  retuneGearLine: (slotId: GearSlotId, lineId: string, nextStat: TuningStatKey, nextValue?: number) => void
  runAutoOptimize: () => void
  setRotation: (entries: RotationEntry[]) => void
}

const initial = loadInitialState()

export const useLabStore = create<LabStore>((set, get) => {
  const mutateActive = (updater: (cfg: BuildConfig) => BuildConfig) => {
    const { profiles, activeProfileId } = get()
    const nextProfiles = profiles.map(p => (p.id === activeProfileId ? updater(cloneConfig(p)) : p))
    saveState(nextProfiles, activeProfileId)
    set({ profiles: nextProfiles })
  }

  return {
    profiles: initial.profiles,
    activeProfileId: initial.activeProfileId,
    isDarkMode: readInitialDarkMode(),
    notice: null,

    toggleTheme: () => {
      const next = !get().isDarkMode
      try {
        localStorage.setItem(APPEARANCE_KEY, next ? "dark" : "light")
      } catch {}
      set({ isDarkMode: next })
    },

    showNotice: msg => set({ notice: msg }),
    clearNotice: () => set({ notice: null }),

    selectProfile: id => {
      if (!get().profiles.some(p => p.id === id)) return
      saveState(get().profiles, id)
      set({ activeProfileId: id })
    },

    createProfile: (name, fromPresetId) => {
      const preset = BUILD_PRESETS.find(p => p.id === fromPresetId)
      const base = preset
        ? cloneConfig(preset.config)
        : cloneConfig(get().profiles.find(p => p.id === get().activeProfileId) ?? BUILD_PRESETS[0].config)
      const id = `profile-${Date.now().toString(36)}`
      const created: BuildConfig = { ...base, id, name: name.trim() || "Custom Build" }
      const nextProfiles = [...get().profiles, created]
      saveState(nextProfiles, id)
      set({ profiles: nextProfiles, activeProfileId: id, notice: `Created profile "${created.name}"` })
    },

    importProfile: cfg => {
      const id = `import-${Date.now().toString(36)}`
      const imported = cloneConfig(cfg)
      imported.id = id
      const nextProfiles = [...get().profiles, imported]
      saveState(nextProfiles, id)
      set({ profiles: nextProfiles, activeProfileId: id, notice: `Imported "${imported.name}"` })
    },

    deleteProfile: id => {
      const { profiles, activeProfileId } = get()
      if (profiles.length <= 1) return
      const remaining = profiles.filter(p => p.id !== id)
      const nextActive = id === activeProfileId ? remaining[0].id : activeProfileId
      saveState(remaining, nextActive)
      set({ profiles: remaining, activeProfileId: nextActive })
    },

    renameActiveProfile: name => {
      mutateActive(cfg => ({ ...cfg, name: name.trim() || cfg.name }))
    },

    loadPreset: presetId => {
      const preset = BUILD_PRESETS.find(p => p.id === presetId)
      if (!preset) return
      mutateActive(cfg => {
        const next = cloneConfig(preset.config)
        next.id = cfg.id
        return next
      })
      set({ notice: `Loaded preset: ${preset.name}` })
    },

    selectWeaponPair: (weaponId, secondaryWeaponId) => {
      const primary = WEAPONS.find(w => w.id === weaponId)
      if (!primary) return
      const secondary =
        WEAPONS.find(w => w.id === secondaryWeaponId) ??
        WEAPONS.find(w => w.id === primary.bestPairIds[0]) ??
        WEAPONS.find(w => w.id !== primary.id && w.path === primary.path) ??
        WEAPONS[0]
      const current = get().profiles.find(p => p.id === get().activeProfileId)
      const bracket = current?.conditions.enemyBracket ?? "BT19"
      const built = createDefaultConfigForWeapon(primary, WEAPONS, GEAR_SETS, bracket)
      built.id = current?.id ?? built.id
      built.name = `${primary.name} + ${secondary.name}`
      built.secondaryWeaponId = secondary.id
      mutateActive(() => built)
    },

    setEnemyBracket: bracket => {
      const enemy = getBreakthroughBaseline(bracket)
      mutateActive(cfg => ({
        ...cfg,
        conditions: { ...cfg.conditions, enemyBracket: bracket },
        gearSlots: cfg.gearSlots.map(piece => ({
          ...piece,
          levelTier: enemy.gearTier,
        })),
      }))
    },

    updateConditions: patch => {
      mutateActive(cfg => ({ ...cfg, conditions: { ...cfg.conditions, ...patch } }))
    },

    setDirectOverride: next => {
      mutateActive(cfg => ({ ...cfg, directOverride: { ...next } }))
    },

    updateDirectOverride: patch => {
      mutateActive(cfg => ({ ...cfg, directOverride: { ...cfg.directOverride, ...patch } }))
    },

    resetDirectOverride: () => {
      mutateActive(cfg => ({ ...cfg, directOverride: { ...DEFAULT_DIRECT_OVERRIDE } }))
    },

    updateInnerWay: (slotIndex, id, tier) => {
      mutateActive(cfg => {
        const next = cfg.innerWays.map((iw, i) => (i === slotIndex ? { id, tier } : iw))
        while (next.length < 4) next.push({ id: "", tier: 5 })
        return { ...cfg, innerWays: next }
      })
    },

    updateGearPiece: (slotId, nextPiece) => {
      mutateActive(cfg => ({
        ...cfg,
        gearSlots: cfg.gearSlots.map(g => (g.slotId === slotId ? { ...nextPiece } : g)),
      }))
    },

    retuneGearLine: (slotId, lineId, nextStat, nextValue) => {
      mutateActive(cfg => ({
        ...cfg,
        gearSlots: cfg.gearSlots.map(g => {
          if (g.slotId !== slotId) return g
          const cap = tierAffixAnchor(g.levelTier, nextStat)
          return {
            ...g,
            lines: g.lines.map(l =>
              l.id === lineId ? { ...l, stat: nextStat, value: nextValue ?? cap * 0.9, maxAnchor: cap } : l,
            ),
          }
        }),
      }))
    },

    runAutoOptimize: () => {
      const cfg = get().profiles.find(p => p.id === get().activeProfileId)
      if (!cfg) return
      const weapon = WEAPONS.find(w => w.id === cfg.weaponId) ?? WEAPONS[0]
      const enemy = getBreakthroughBaseline(cfg.conditions.enemyBracket)
      const optimized = autoOptimizeBuild(cfg, weapon, enemy, GEAR_SETS, INNER_WAYS)
      mutateActive(() => optimized)
      set({ notice: "Auto-optimized gear affixes for peak DPS!" })
    },

    setRotation: entries => {
      mutateActive(cfg => ({ ...cfg, rotation: entries }))
    },
  }
})
