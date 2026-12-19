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
import { ArmoryAltarView } from "@/ui-codex/ArmoryAltarView"
import { BuildHallView } from "@/ui-codex/BuildHallView"
import { CodexDrawer } from "@/ui-codex/CodexDrawer"
import { CodexSelect } from "@/ui-codex/CodexSelect"
import { CodexShell, type CodexTab } from "@/ui-codex/CodexShell"
import { CombatScrollView } from "@/ui-codex/CombatScrollView"
import { DivinationSimView } from "@/ui-codex/DivinationSimView"
import { ConditionGlyph, weaponIconUrl } from "@/ui-codex/icons"
import { MeridianLedgerView } from "@/ui-codex/MeridianLedgerView"
import { ChopSeal, CornerFiligree } from "@/ui-codex/Ornaments"
import { ScreenshotImportDrawer } from "@/ui-codex/ScreenshotImportDrawer"

export default function App() {
  const [activeTab, setActiveTab] = useState<CodexTab>("now")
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
          () => store.showNotice("Codex share link copied to clipboard."),
          () => window.prompt("Copy your share link:", url),
        )
      } else {
        window.prompt("Copy your share link:", url)
      }
    })
  }

  return (
    <>
      <CodexShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        config={activeConfig}
        profiles={store.profiles}
        isDarkMode={store.isDarkMode}
        onToggleTheme={store.toggleTheme}
        onSelectProfile={store.selectProfile}
        onSelectWeapon={wId => store.selectWeaponPair(wId)}
        onSelectBracket={store.setEnemyBracket}
        onOpenProfiles={() => setDrawer("profiles")}
        onOpenSettings={() => setDrawer("settings")}
        onOpenScanner={() => setScannerState({ open: true, mode: "auto", slotId: "weapon1" })}
        onShareBuild={handleShare}
        dpsDisplay={`${mainDps.toLocaleString("en-US", { maximumFractionDigits: 1 })} DPS`}
      >
        {activeTab === "now" && (
          <BuildHallView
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
          <ArmoryAltarView
            config={activeConfig}
            graduation={graduation}
            onUpdatePiece={store.updateGearPiece}
            onRetuneLine={store.retuneGearLine}
            onAutoOptimize={store.runAutoOptimize}
            onOpenScanner={slotId => setScannerState({ open: true, mode: "gear", slotId })}
          />
        )}

        {activeTab === "stats" && (
          <MeridianLedgerView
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
          <CombatScrollView
            config={activeConfig}
            damage={damage}
            rotation={rotation}
            onSetRotation={store.setRotation}
          />
        )}

        {activeTab === "simulate" && <DivinationSimView config={activeConfig} enemy={enemy} />}
      </CodexShell>

      {/* Saved Folios & Presets Drawer */}
      <CodexDrawer
        open={drawer === "profiles"}
        onClose={() => setDrawer(null)}
        title="Saved Folios & Archetypes"
        subtitle="Stored locally in your browser's ledger"
        seal="谱"
      >
        <div className="space-y-5">
          <div className="flex gap-2">
            <input
              type="text"
              value={newProfileName}
              onChange={e => setNewProfileName(e.target.value)}
              placeholder="Inscribe new folio name..."
              className="codex-input min-w-0 flex-1 px-3 py-2 text-[13px]"
            />
            <button
              type="button"
              onClick={() => {
                store.createProfile(newProfileName || `Folio ${store.profiles.length + 1}`)
                setNewProfileName("")
              }}
              className="codex-btn-gold shrink-0 px-3.5 py-2 text-[11px] font-semibold"
            >
              + Create
            </button>
          </div>

          <div className="space-y-2">
            {store.profiles.map(p => {
              const active = p.id === activeConfig.id
              const w1Icon = weaponIconUrl(p.weaponId)
              const w2Icon = weaponIconUrl(p.secondaryWeaponId)
              const w1 = WEAPONS.find(w => w.id === p.weaponId)
              const w2 = WEAPONS.find(w => w.id === p.secondaryWeaponId)
              return (
                <div
                  key={p.id}
                  className={`flex items-center justify-between gap-2 rounded-[2px] border p-3 ${
                    active ? "border-gold/65 bg-gold-wash" : "border-line bg-panel-sunken"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => store.selectProfile(p.id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <div className="flex shrink-0 -space-x-1.5">
                      {w1Icon && (
                        <span className="codex-sprite-well flex h-8 w-8 items-center justify-center p-1">
                          <img src={w1Icon} alt="" className="codex-sprite-img h-full w-full object-contain" />
                        </span>
                      )}
                      {w2Icon && (
                        <span className="codex-sprite-well flex h-8 w-8 items-center justify-center p-1">
                          <img src={w2Icon} alt="" className="codex-sprite-img h-full w-full object-contain" />
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-display text-[12px] font-semibold text-ink">{p.name}</div>
                      <div className="truncate font-editorial text-[13px] italic text-ink-muted">
                        {w1?.name ?? p.weaponId}
                        {w2 ? ` + ${w2.name}` : ""} · {p.conditions.enemyBracket}
                      </div>
                    </div>
                  </button>
                  {store.profiles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => store.deleteProfile(p.id)}
                      className="codex-btn-seal px-2 py-1 text-[10.5px] font-medium"
                    >
                      Remove
                    </button>
                  )}
                </div>
              )
            })}
          </div>

          <div className="codex-rule-t pt-4">
            <div className="mb-2.5 font-display text-[10px] tracking-[0.16em] uppercase text-ink-subtle">
              Quick Archetype Templates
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
                  className="flex w-full items-center justify-between border border-line bg-panel-sunken px-3 py-2 text-left text-[12px] text-ink transition-colors hover:border-gold rounded-[2px]"
                >
                  <span className="font-medium">{preset.name}</span>
                  <ChopSeal text={preset.region === "cn" ? "陆" : "世"} tone={preset.region === "cn" ? "cinnabar" : "celadon"} size="xs" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </CodexDrawer>

      {/* Breakthrough & Appearance Settings Drawer */}
      <CodexDrawer
        open={drawer === "settings"}
        onClose={() => setDrawer(null)}
        title="Codex Rules & Theme"
        subtitle="Global (BT17–BT19) & CN Apex (BT20–BT25) progression"
        seal="境"
      >
        <div className="space-y-5">
          <div className="space-y-1.5">
            <span className="font-display text-[10px] tracking-[0.16em] uppercase text-ink-subtle">
              Active Enemy Breakthrough Tier
            </span>
            <CodexSelect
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
            className="codex-btn-ink flex w-full items-center justify-between px-4 py-3 text-[13px] font-medium"
          >
            <span>Surface Finish</span>
            <span className="font-display text-[11px] tracking-[0.1em] uppercase text-gold">
              {store.isDarkMode ? "Black Lacquer (Dark)" : "Imperial Silk Scroll (Light)"}
            </span>
          </button>
        </div>
      </CodexDrawer>

      {/* Shared Build URL Prompt */}
      {sharedCandidate && (
        <div className="codex-plaque-elevated fixed right-4 bottom-20 z-50 w-[min(360px,calc(100vw-32px))] p-4 lg:bottom-6">
          <CornerFiligree size={10} />
          <div className="font-display text-[13px] font-semibold tracking-[0.06em] uppercase text-ink">
            Inscribe Shared Folio?
          </div>
          <p className="mt-1 font-editorial text-[14px] italic text-ink-muted">
            Shared build: <strong className="not-italic text-gold">{sharedCandidate.name}</strong>
          </p>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                history.replaceState(null, "", window.location.pathname)
                setSharedCandidate(null)
              }}
              className="codex-btn-ink px-3 py-1.5 text-[11.5px]"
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
              className="codex-btn-gold px-3.5 py-1.5 text-[11px] font-semibold"
            >
              Import
            </button>
          </div>
        </div>
      )}

      {/* Screenshot OCR Importer Drawer */}
      <ScreenshotImportDrawer
        open={scannerState.open}
        initialMode={scannerState.mode}
        initialSlotId={scannerState.slotId}
        config={activeConfig}
        onClose={() => setScannerState(s => ({ ...s, open: false }))}
        onApplyGearPiece={(slotId, piece) => {
          store.updateGearPiece(slotId, piece)
          store.showNotice(`Inscribed scanned gear onto ${piece.name}.`)
          setActiveTab("gear")
        }}
        onApplyDirectOverride={patch => {
          store.updateDirectOverride(patch)
          store.showNotice("Applied Character Details numbers to Meridian Ledger.")
          setActiveTab("stats")
        }}
      />

      {/* Clean Wax-Seal Toast */}
      {store.notice && (
        <div className="codex-plaque-elevated fixed top-16 right-4 z-50 flex items-center gap-2.5 border-gold/60 px-4 py-2.5 text-[12px] font-medium text-gold shadow-xl">
          <ChopSeal text="印" tone="cinnabar" size="xs" />
          <span>{store.notice}</span>
        </div>
      )}
    </>
  )
}
