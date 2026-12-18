import { useEffect, useMemo, useState } from "react"

import { ENEMY_BRACKETS } from "@/data/catalog"
import { INNER_WAYS } from "@/data/innerWays"
import { MYSTIC_SKILLS } from "@/data/mystics"
import { BUILD_PRESETS } from "@/data/presets"
import { GEAR_SETS } from "@/data/sets"
import { WEAPONS } from "@/data/weapons"
import {
  buildOverrideFromResolved,
  calculateDamage,
  evaluateGearGraduation,
  evaluateMarginalUpgrades,
  generateStatRecommendations,
  getBreakthroughBaseline,
  simulateRotation,
} from "@/engine/formulas"
import { createBuildShareUrl, readSharedBuildFromHash } from "@/engine/share"
import type { BuildConfig, DirectStatOverrides, EnemyLevelBracket, GearSlotId } from "@/engine/types"
import { useLabStore } from "@/state/useLabStore"
import { CharacterStatsView } from "@/ui-moonlit/CharacterStatsView"
import { DamageView } from "@/ui-moonlit/DamageView"
import { GearView } from "@/ui-moonlit/GearView"
import { ConditionGlyph, weaponIconUrl } from "@/ui-moonlit/icons"
import { IconSelect } from "@/ui-moonlit/IconSelect"
import { MoonlitShell, type MoonlitTab } from "@/ui-moonlit/MoonlitShell"
import { NowView } from "@/ui-moonlit/NowView"
import { ScreenshotImportDrawer } from "@/ui-moonlit/ScreenshotImportDrawer"
import { SimulateView } from "@/ui-moonlit/SimulateView"
import { SlideOverDrawer } from "@/ui-moonlit/SlideOverDrawer"

export default function App() {
  const [activeTab, setActiveTab] = useState<MoonlitTab>("now")
  const [drawer, setDrawer] = useState<null | "profiles" | "settings">(null)
  const [scannerState, setScannerState] = useState<{
    open: boolean
    mode: "auto" | "gear" | "stats"
    slotId: GearSlotId
  }>({ open: false, mode: "auto", slotId: "weapon1" })
  const [newProfileName, setNewProfileName] = useState("")
  const [sharedCandidate, setSharedCandidate] = useState<BuildConfig | null>(null)

  const store = useLabStore()
  const activeConfig = store.profiles.find(p => p.id === store.activeProfileId) ?? store.profiles[0]

  useEffect(() => {
    document.documentElement.classList.toggle("dark", store.isDarkMode)
  }, [store.isDarkMode])

  useEffect(() => {
    void readSharedBuildFromHash().then(found => {
      if (found) setSharedCandidate(found)
    })
  }, [])

  useEffect(() => {
    if (!store.notice) return
    const timer = window.setTimeout(() => store.clearNotice(), 3200)
    return () => window.clearTimeout(timer)
  }, [store.notice, store.clearNotice])

  const weapon = useMemo(
    () => WEAPONS.find(w => w.id === activeConfig.weaponId) ?? WEAPONS[0],
    [activeConfig.weaponId],
  )
  const enemy = useMemo(
    () => getBreakthroughBaseline(activeConfig.conditions.enemyBracket),
    [activeConfig.conditions.enemyBracket],
  )

  const damage = useMemo(
    () => calculateDamage(activeConfig, weapon, enemy, GEAR_SETS, INNER_WAYS),
    [activeConfig, weapon, enemy],
  )
  const rotation = useMemo(
    () => simulateRotation(activeConfig, damage, WEAPONS, MYSTIC_SKILLS),
    [activeConfig, damage],
  )
  const graduation = useMemo(
    () => evaluateGearGraduation(activeConfig, enemy, weapon, GEAR_SETS, INNER_WAYS, WEAPONS, MYSTIC_SKILLS),
    [activeConfig, enemy, weapon],
  )
  const marginalUpgrades = useMemo(
    () => evaluateMarginalUpgrades(activeConfig, weapon, enemy, GEAR_SETS, INNER_WAYS),
    [activeConfig, weapon, enemy],
  )
  const recommendations = useMemo(() => generateStatRecommendations(damage), [damage])

  const mainDps = activeConfig.rotation.length > 0 ? rotation.rotationDps : damage.dps

  const handleShare = () => {
    void createBuildShareUrl(activeConfig).then(url => {
      if (navigator.clipboard) {
        void navigator.clipboard.writeText(url).then(
          () => store.showNotice("Shareable build URL copied to clipboard!"),
          () => window.prompt("Copy your share link:", url),
        )
      } else {
        window.prompt("Copy your share link:", url)
      }
    })
  }

  return (
    <>
      <MoonlitShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        config={activeConfig}
        profiles={store.profiles}
        isDarkMode={store.isDarkMode}
        onToggleTheme={store.toggleTheme}
        onSelectProfile={store.selectProfile}
        onSelectWeapon={wId => store.selectWeaponPair(wId)}
        onOpenProfiles={() => setDrawer("profiles")}
        onOpenSettings={() => setDrawer("settings")}
        onShareBuild={handleShare}
        dpsDisplay={`${mainDps.toLocaleString("en-US", { maximumFractionDigits: 1 })} DPS`}
      >
        {activeTab === "now" && (
          <NowView
            config={activeConfig}
            enemy={enemy}
            damage={damage}
            rotation={rotation}
            graduation={graduation}
            marginalUpgrades={marginalUpgrades}
            recommendations={recommendations}
            onSelectPreset={store.loadPreset}
            onSelectBracket={store.setEnemyBracket}
            onUpdateConditions={store.updateConditions}
            onUpdateDirectOverride={store.updateDirectOverride}
            onResetDirectOverride={store.resetDirectOverride}
            onUpdateInnerWay={store.updateInnerWay}
            onSelectWeaponPair={store.selectWeaponPair}
            onJumpToGear={() => setActiveTab("gear")}
            onJumpToStats={() => setActiveTab("stats")}
            onOpenScanner={mode => setScannerState({ open: true, mode, slotId: "weapon1" })}
          />
        )}

        {activeTab === "gear" && (
          <GearView
            config={activeConfig}
            graduation={graduation}
            onUpdatePiece={store.updateGearPiece}
            onRetuneLine={store.retuneGearLine}
            onAutoOptimize={store.runAutoOptimize}
            onOpenScanner={slotId => setScannerState({ open: true, mode: "gear", slotId })}
          />
        )}

        {activeTab === "stats" && (
          <CharacterStatsView
            config={activeConfig}
            damage={damage}
            mainDps={mainDps}
            onToggleOverride={enabled => store.updateDirectOverride({ enabled })}
            onUpdateOverride={store.updateDirectOverride}
            onCopyGearNumbersWithPatch={(patch?: Partial<DirectStatOverrides>) => {
              const cloned = buildOverrideFromResolved(
                damage.resolved,
                weapon,
                activeConfig.directOverride,
                activeConfig.conditions,
              )
              store.setDirectOverride(patch ? { ...cloned, ...patch, enabled: true } : cloned)
            }}
            onResetOverride={store.resetDirectOverride}
            onOpenScanner={() => setScannerState({ open: true, mode: "stats", slotId: "weapon1" })}
          />
        )}

        {activeTab === "damage" && (
          <DamageView
            config={activeConfig}
            damage={damage}
            rotation={rotation}
            onSetRotation={store.setRotation}
          />
        )}

        {activeTab === "simulate" && <SimulateView config={activeConfig} enemy={enemy} />}
      </MoonlitShell>

      {/* Profiles & Presets Drawer */}
      <SlideOverDrawer
        open={drawer === "profiles"}
        onClose={() => setDrawer(null)}
        title="Saved Profiles & Presets"
        subtitle="Manage your character builds stored locally in browser storage"
      >
        <div className="space-y-5">
          <div className="flex gap-2">
            <input
              type="text"
              value={newProfileName}
              onChange={e => setNewProfileName(e.target.value)}
              placeholder="New profile name..."
              className="min-w-0 flex-1 rounded-xl border border-line bg-surface-2 px-3 py-2 text-[13px] text-ink focus:border-sand focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                store.createProfile(newProfileName || `Build ${store.profiles.length + 1}`)
                setNewProfileName("")
              }}
              className="rounded-xl bg-sand px-3.5 py-2 text-[13px] font-semibold text-on-sand hover:opacity-90"
            >
              + Create
            </button>
          </div>

          <div className="space-y-2">
            {store.profiles.map(p => {
              const active = p.id === activeConfig.id
              const wIcon = weaponIconUrl(p.weaponId)
              return (
                <div
                  key={p.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border p-3 ${
                    active ? "border-sand/50 bg-sand-container/30" : "border-line bg-surface-2/50"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => store.selectProfile(p.id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    {wIcon && (
                      <img
                        src={wIcon}
                        alt=""
                        className="h-8 w-8 shrink-0 rounded-lg border border-line bg-[#1b1f26] object-contain p-1"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-semibold text-ink">{p.name}</div>
                      <div className="text-[11px] text-ink-muted">
                        {p.weaponId} · {p.conditions.enemyBracket}
                      </div>
                    </div>
                  </button>
                  {store.profiles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => store.deleteProfile(p.id)}
                      className="rounded-lg border border-line px-2 py-1 text-[11px] text-rose hover:border-rose"
                    >
                      Delete
                    </button>
                  )}
                </div>
              )
            })}
          </div>

          <div className="border-t border-line pt-4">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Quick Preset Templates
            </div>
            <div className="space-y-1.5">
              {BUILD_PRESETS.map(preset => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    store.loadPreset(preset.id)
                    setDrawer(null)
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-line bg-surface-2/50 px-3 py-2 text-left text-[12px] text-ink hover:border-sand/50"
                >
                  <span className="font-medium">{preset.name}</span>
                  <span className="font-data text-[10px] uppercase text-sand">{preset.region}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </SlideOverDrawer>

      {/* Breakthrough Settings Drawer */}
      <SlideOverDrawer
        open={drawer === "settings"}
        onClose={() => setDrawer(null)}
        title="Breakthrough & Theme Settings"
        subtitle="Global (BT17–BT19) & CN Apex (BT20–BT25) progression"
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <span className="text-[12px] text-ink-muted">Active Enemy Bracket</span>
            <IconSelect
              ariaLabel="Settings Active Enemy Bracket"
              options={ENEMY_BRACKETS.map(b => ({
                value: b.id,
                label: b.label,
                icon: <ConditionGlyph kind="bracket" className="h-4 w-4" />,
              }))}
              value={activeConfig.conditions.enemyBracket}
              onChange={v => store.setEnemyBracket(v as EnemyLevelBracket)}
              searchable={false}
            />
          </div>

          <button
            type="button"
            onClick={store.toggleTheme}
            className="flex w-full items-center justify-between rounded-xl border border-line bg-surface-2/60 px-4 py-3 text-[13px] font-medium text-ink"
          >
            <span>Appearance Mode</span>
            <span className="font-data text-sand">{store.isDarkMode ? "Dusk (Dark)" : "Dawn (Light)"}</span>
          </button>
        </div>
      </SlideOverDrawer>

      {/* Shared Build URL Prompt */}
      {sharedCandidate && (
        <div className="fixed bottom-20 right-4 z-50 w-[min(360px,calc(100vw-32px))] rounded-2xl border border-sand/40 bg-surface p-4 shadow-2xl sm:bottom-6">
          <div className="text-[13px] font-semibold text-ink">Import Shared Build?</div>
          <p className="mt-1 text-[12px] text-ink-muted">
            Shared profile: <strong className="text-sand">{sharedCandidate.name}</strong>
          </p>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                history.replaceState(null, "", window.location.pathname)
                setSharedCandidate(null)
              }}
              className="rounded-lg border border-line px-3 py-1.5 text-[12px] text-ink-muted"
            >
              Dismiss
            </button>
            <button
              type="button"
              onClick={() => {
                store.importProfile(sharedCandidate)
                history.replaceState(null, "", window.location.pathname)
                setSharedCandidate(null)
              }}
              className="rounded-lg bg-sand px-3 py-1.5 text-[12px] font-semibold text-on-sand"
            >
              Import
            </button>
          </div>
        </div>
      )}

      {/* Screenshot OCR Importer Drawer ("Picture -> Numbers") */}
      <ScreenshotImportDrawer
        open={scannerState.open}
        initialMode={scannerState.mode}
        initialSlotId={scannerState.slotId}
        config={activeConfig}
        onClose={() => setScannerState(s => ({ ...s, open: false }))}
        onApplyGearPiece={(slotId, piece) => {
          store.updateGearPiece(slotId, piece)
          store.showNotice(`Applied scanned screenshot to ${piece.name}!`)
          setActiveTab("gear")
        }}
        onApplyDirectOverride={patch => {
          store.updateDirectOverride(patch)
          store.showNotice("Applied Character Details screenshot numbers (Custom Numbers active)!")
          setActiveTab("stats")
        }}
      />

      {/* Clean Notice Toast */}
      {store.notice && (
        <div className="fixed top-16 right-4 z-50 rounded-xl border border-sand/40 bg-surface px-4 py-2.5 text-[12px] font-medium text-sand shadow-xl">
          {store.notice}
        </div>
      )}
    </>
  )
}
