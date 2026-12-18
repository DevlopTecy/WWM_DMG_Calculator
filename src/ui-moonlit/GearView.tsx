import { useMemo, useState } from "react"

import type { PathId } from "@/application/contracts"
import { formatNumber, formatThroughputDelta } from "@/application/formatting"
import { breakthroughProfile } from "@/application/gameData/setup"
import type { MeasurementContext } from "@/calculations/rotationCalculationBundle"
import type { RotationRecord } from "@/calculations/rotationTimeline"
import { useGearComparison } from "@/features/build/useGearComparison"
import {
  gearData,
  gearItemSupportsSlot,
  gearSlots,
  maxGearRoll,
  resolveBuildInventory,
  type BuildEntry,
  type GearItem,
  type GearSlot,
  attunementData,
} from "@/gear"
import { retuneCandidates } from "@/gearRetuning"
import { dataText, gameText } from "@/i18n"
import { useGearStore } from "@/stores/gearStore"
import type { WeaponId } from "@/types"

import { FlexBar } from "./Bars"
import { setIconUrl, weaponIconUrl } from "./icons"
import { SlideOverDrawer } from "./SlideOverDrawer"

function slotLabel(slot: GearSlot) {
  return dataText(`system.gearSlot.${slot}`, gearData.slots[slot])
}

function affixLabel(key: string) {
  const def = gearData.affixes[key]
  return def ? dataText(`system.stat.${key}`, def.name) : key
}

function formatAffixVal(key: string, val: number) {
  const isPct = gearData.affixes[key]?.percentage || attunementData[key]?.percentage
  return isPct ? `${formatNumber(val * 100)}%` : formatNumber(val)
}

function computeItemQuality(item: GearItem | undefined): number {
  if (!item || item.additionalAffixes.length === 0) return 0
  let sumRatio = 0
  let counted = 0
  for (const affix of item.additionalAffixes) {
    const cap = maxGearRoll(affix.key, "affix", !!item.relayed, item.level)
    if (cap && cap > 0) {
      sumRatio += Math.min(1, affix.value / cap)
      counted += 1
    }
  }
  return counted > 0 ? Math.round((sumRatio / counted) * 100) : 85
}

function QualityRing({ pct, size = 34 }: { pct: number; size?: 34 | 52 }) {
  const r = size / 2 - 4
  const c = 2 * Math.PI * r
  const offset = c * (1 - Math.max(0, Math.min(100, pct)) / 100)
  const tone = pct >= 90 ? "text-sand" : pct >= 75 ? "text-sage" : "text-mist"
  const sizeClass = size === 52 ? "h-[52px] w-[52px]" : "h-[34px] w-[34px]"
  return (
    <div className={`relative flex shrink-0 items-center justify-center ${sizeClass}`}>
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="text-surface-3"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className={tone}
        />
      </svg>
      <span className="absolute font-data text-[10px] font-semibold text-ink">{pct}</span>
    </div>
  )
}

function itemVisualIcon(
  item: GearItem | undefined,
  slot: GearSlot,
  weapons: [WeaponId, WeaponId],
  activeWeaponSets?: Record<string, number>,
): string | undefined {
  if (slot === "leftWeapon") return weaponIconUrl(weapons[0])
  if (slot === "rightWeapon") return weaponIconUrl(weapons[1])
  if ((slot === "disc" || slot === "pendant") && activeWeaponSets) {
    const primarySet = Object.entries(activeWeaponSets).find(([, tier]) => tier > 0)?.[0]
    const icon = setIconUrl(primarySet)
    if (icon) return icon
  }
  const def = item ? gearData.gear[item.definitionId] : undefined
  if (def && "set" in def && typeof (def as { set?: string }).set === "string") {
    return setIconUrl((def as { set?: string }).set)
  }
  return undefined
}

export function GearView({
  pathId,
  weapons,
  breakthrough,
  activeBuild,
  activeWeaponSets,
  availableBuilds,
  visibleItems,
  measurement,
  activeRotation,
  onSelectBuild,
  buildTabElement,
}: {
  pathId: PathId
  weapons: [WeaponId, WeaponId]
  breakthrough: string
  activeBuild: BuildEntry | undefined
  activeWeaponSets?: Record<string, number>
  availableBuilds: BuildEntry[]
  visibleItems: GearItem[]
  measurement: MeasurementContext
  activeRotation: RotationRecord | undefined
  onSelectBuild: (id: string) => void
  buildTabElement: React.ReactNode
}) {
  const [selectedSlot, setSelectedSlot] = useState<GearSlot>("leftWeapon")
  const [inspectorMode, setInspectorMode] = useState<"equipped" | "candidates">("equipped")
  const [labOpen, setLabOpen] = useState(false)

  const tier = breakthroughProfile({ weapons, breakthrough, ping: 40 }).gearTier
  const inventory = useMemo(
    () => (activeBuild ? resolveBuildInventory(activeBuild, visibleItems, weapons, tier) : { items: [], equipped: {} }),
    [activeBuild, visibleItems, weapons, tier],
  )

  const equippedId = inventory.equipped[selectedSlot]
  const equippedItem = inventory.items.find(item => item.id === equippedId)

  const candidates = useMemo(
    () => visibleItems.filter(item => gearItemSupportsSlot(item, selectedSlot)),
    [visibleItems, selectedSlot],
  )
  const visibleCandidateIds = useMemo(() => new Set(candidates.map(c => c.id)), [candidates])

  const { reference, readingFor } = useGearComparison({
    build: activeBuild?.isDefault ? undefined : activeBuild,
    slot: selectedSlot,
    candidates,
    equippedId,
    visibleItemIds: visibleCandidateIds,
    gearItems: visibleItems,
    context: measurement,
    rotation: activeRotation,
  })

  const retuneOptions = useMemo(() => {
    if (!equippedItem) return []
    return retuneCandidates(equippedItem, pathId).slice(0, 4)
  }, [equippedItem, pathId])

  const equipItem = (item: GearItem) => {
    if (!activeBuild || activeBuild.isDefault) {
      setLabOpen(true)
      return
    }
    useGearStore.getState().updateBuildState(pathId, current => ({
      ...current,
      entries: current.entries.map(entry => {
        if (entry.id !== activeBuild.id) return entry
        const nextEquipped = {
          ...Object.fromEntries(Object.entries(entry.equipped ?? {}).filter(([, id]) => id !== item.id)),
          [selectedSlot]: item.id,
        }
        return { ...entry, equipped: nextEquipped }
      }),
    }))
  }

  const slotQuality = computeItemQuality(equippedItem)
  const slotDef = equippedItem ? gearData.gear[equippedItem.definitionId] : undefined
  const activeBuildName = activeBuild
    ? activeBuild.isDefault
      ? gameText(activeBuild.name)
      : activeBuild.name || "Custom Build"
    : "Build"

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[20px] font-semibold tracking-tight text-ink">What should I wear?</h1>
          <p className="text-[12px] text-ink-muted">
            Inspect equipped pieces, compare inventory swaps with live DPS deltas, or run OCR/Auto-Optimize
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Active Build"
            value={activeBuild?.id ?? ""}
            onChange={event => onSelectBuild(event.target.value)}
            className="rounded-xl border border-line bg-surface px-3 py-2 text-[13px] font-medium text-ink focus:border-sand focus:outline-none"
          >
            {availableBuilds.map(entry => (
              <option key={entry.id} value={entry.id} className="bg-surface text-ink">
                {entry.isDefault ? gameText(entry.name) : entry.name || "Unnamed Build"}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setLabOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-sand px-3.5 py-2 text-[13px] font-semibold text-on-sand transition-opacity hover:opacity-90"
          >
            <span className="material-symbols-outlined text-[17px]">auto_fix_high</span>
            <span>Edit / OCR / Optimize</span>
          </button>
        </div>
      </div>

      {/* 2-Pane Split (Left 8-Slot Rail + Right Focused Slot Inspector) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left 4 cols: 8-Slot Equipped Stack */}
        <aside className="space-y-2 lg:col-span-5">
          {gearSlots.map(slot => {
            const itemId = inventory.equipped[slot]
            const item = inventory.items.find(candidate => candidate.id === itemId)
            const def = item ? gearData.gear[item.definitionId] : undefined
            const quality = computeItemQuality(item)
            const selected = slot === selectedSlot
            const sprite = itemVisualIcon(item, slot, weapons, activeWeaponSets)

            return (
              <button
                key={slot}
                type="button"
                onClick={() => setSelectedSlot(slot)}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-colors ${
                  selected
                    ? "border-sand/55 bg-sand-container/35 shadow-sm"
                    : "border-line bg-surface hover:border-line-strong hover:bg-surface-2/40"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-[#1b1f26] p-1.5">
                    {sprite ? (
                      <img src={sprite} alt="" className="h-full w-full object-contain" />
                    ) : (
                      <span className="material-symbols-outlined text-[19px] text-ink-muted">shield</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
                        {slotLabel(slot)}
                      </span>
                      {item && (
                        <span className="rounded bg-surface-2 px-1.5 py-0.5 font-data text-[10px] text-sand">
                          Lv.{item.level}
                        </span>
                      )}
                    </div>
                    <div className="truncate text-[13px] font-semibold text-ink">
                      {item?.name || (def ? gameText(def.name) : "Empty Slot")}
                    </div>
                  </div>
                </div>

                {item ? (
                  <QualityRing pct={quality} size={34} />
                ) : (
                  <span className="font-data text-[11px] text-ink-subtle">—</span>
                )}
              </button>
            )
          })}
        </aside>

        {/* Right 7 cols: Focused Slot Inspector */}
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6 lg:col-span-7">
          {/* Inspector Top Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                {slotLabel(selectedSlot)}
              </span>
              <h2 className="text-[18px] font-semibold text-ink">
                {equippedItem?.name || (slotDef ? gameText(slotDef.name) : slotLabel(selectedSlot))}
              </h2>
            </div>

            <div className="inline-flex rounded-full border border-line bg-surface-2 p-1">
              <button
                type="button"
                onClick={() => setInspectorMode("equipped")}
                className={`rounded-full px-3.5 py-1 text-[12px] font-medium transition-colors ${
                  inspectorMode === "equipped" ? "bg-sand text-on-sand" : "text-ink-muted hover:text-ink"
                }`}
              >
                Equipped
              </button>
              <button
                type="button"
                onClick={() => setInspectorMode("candidates")}
                className={`rounded-full px-3.5 py-1 text-[12px] font-medium transition-colors ${
                  inspectorMode === "candidates" ? "bg-sand text-on-sand" : "text-ink-muted hover:text-ink"
                }`}
              >
                Options ({candidates.length})
              </button>
            </div>
          </div>

          {inspectorMode === "equipped" ? (
            equippedItem ? (
              <div className="mt-5 space-y-5">
                {/* Summary Strip */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-surface-2/60 p-4">
                  <div className="flex items-center gap-3.5">
                    <QualityRing pct={slotQuality} size={52} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-sand/20 px-2 py-0.5 font-data text-[11px] font-semibold text-sand">
                          {equippedItem.rarity} · Lv.{equippedItem.level}
                        </span>
                        {equippedItem.relayed && (
                          <span className="rounded bg-mist-container px-2 py-0.5 text-[11px] text-mist">Relayed</span>
                        )}
                      </div>
                      <p className="mt-1 text-[12px] text-ink-muted">
                        Roll quality across 4 sub-affixes against Lv.{equippedItem.level} caps
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLabOpen(true)}
                    className="rounded-xl border border-line-strong bg-surface px-3.5 py-1.5 text-[12px] font-medium text-ink transition-colors hover:border-sand/50 hover:text-sand"
                  >
                    {activeBuild?.isDefault ? "Clone to Edit" : "Edit Piece"}
                  </button>
                </div>

                {/* Base + Additional Affixes */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-xl border border-line bg-surface-2/35 px-3.5 py-2.5">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-ink-subtle">Base Affix</span>
                      <div className="text-[13px] font-medium text-ink">{affixLabel(equippedItem.baseAffix.key)}</div>
                    </div>
                    <span className="font-data text-[14px] font-semibold text-sand">
                      +{formatAffixVal(equippedItem.baseAffix.key, equippedItem.baseAffix.value)}
                    </span>
                  </div>

                  {equippedItem.additionalAffixes.map((affix, idx) => {
                    const maxCap = maxGearRoll(affix.key, "affix", !!equippedItem.relayed, equippedItem.level)
                    const pct = maxCap && maxCap > 0 ? Math.min(100, (affix.value / maxCap) * 100) : 85
                    const isTurned = equippedItem.turnedAffixIndex === idx
                    return (
                      <div key={affix.key} className="space-y-1.5 rounded-xl border border-line/70 px-3.5 py-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-medium text-ink">{affixLabel(affix.key)}</span>
                            {isTurned && (
                              <span className="rounded bg-sage-container px-1.5 py-0.5 text-[10px] font-medium text-sage">
                                Retuned
                              </span>
                            )}
                          </div>
                          <div className="font-data text-[13px]">
                            <span className="font-semibold text-ink">+{formatAffixVal(affix.key, affix.value)}</span>
                            {maxCap && (
                              <span className="ml-1.5 text-[11px] text-ink-subtle">
                                / {formatAffixVal(affix.key, maxCap)}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                          <FlexBar
                            className={`h-full rounded-full ${pct >= 90 ? "bg-sand" : "bg-sage"}`}
                            widthPct={Math.max(5, pct)}
                          />
                        </div>
                      </div>
                    )
                  })}

                  {/* 6th Attunement */}
                  {equippedItem.attunement && (
                    <div className="flex items-center justify-between rounded-xl border border-mist/30 bg-mist-container/30 px-3.5 py-2.5">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-mist">
                          6th Attunement
                        </span>
                        <div className="text-[13px] font-medium text-ink">
                          {dataText(
                            `system.attunement.${equippedItem.attunement.key}`,
                            attunementData[equippedItem.attunement.key]?.name ?? equippedItem.attunement.key,
                          )}
                        </div>
                      </div>
                      <span className="font-data text-[14px] font-semibold text-mist">
                        +{formatAffixVal(equippedItem.attunement.key, equippedItem.attunement.value)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Retune Advisor */}
                <div className="rounded-xl border border-sand/25 bg-sand-container/25 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[17px] text-sand">sync_alt</span>
                      <span className="text-[13px] font-semibold text-ink">Retune Pool Candidates</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLabOpen(true)}
                      className="text-[12px] font-medium text-sand hover:underline"
                    >
                      Apply in Lab →
                    </button>
                  </div>
                  {retuneOptions.length > 0 ? (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {retuneOptions.map(opt => (
                        <span
                          key={`${opt.index}-${opt.key}`}
                          className="rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] text-ink-muted"
                        >
                          Slot {opt.index + 1}: <strong className="text-ink">{affixLabel(opt.key)}</strong>{" "}
                          <span className="font-data text-sand">(+{formatAffixVal(opt.key, opt.max)})</span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1.5 text-[12px] text-ink-muted">
                      No retune pool transitions available or piece is relayed.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-12 text-center">
                <p className="text-[13px] text-ink-muted">No piece equipped in {slotLabel(selectedSlot)}.</p>
                <button
                  type="button"
                  onClick={() => setLabOpen(true)}
                  className="mt-3 rounded-xl bg-sand px-4 py-2 text-[13px] font-semibold text-on-sand"
                >
                  Add or Equip Gear
                </button>
              </div>
            )
          ) : (
            /* CANDIDATES / BETTER OPTIONS LIST */
            <div className="mt-5 space-y-3">
              {activeBuild?.isDefault && (
                <div className="rounded-xl border border-sand/30 bg-sand-container/30 p-3 text-[12px] text-ink-muted">
                  Viewing preset <strong className="text-ink">{activeBuildName}</strong>. Swapping inventory pieces
                  creates or edits a custom build in the Gear Lab.
                </div>
              )}

              {candidates.length > 0 ? (
                candidates.map(item => {
                  const isEquipped = item.id === equippedId
                  const reading = readingFor(item.id)
                  const diff = reading && reference ? reading.dps - reference.dps : undefined
                  const pctDiff =
                    diff !== undefined && reference && reference.dps > 0 ? (diff / reference.dps) * 100 : undefined

                  return (
                    <div
                      key={item.id}
                      className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center ${
                        isEquipped ? "border-sand/45 bg-sand-container/25" : "border-line bg-surface-2/40"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-[14px] font-semibold text-ink">
                            {item.name || `${slotLabel(selectedSlot)} Lv.${item.level}`}
                          </span>
                          <span className="rounded bg-surface px-1.5 py-0.5 font-data text-[10px] text-ink-muted">
                            {item.rarity} Lv.{item.level}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] text-ink-muted">
                          {item.additionalAffixes.map(a => (
                            <span key={a.key} className="rounded bg-surface px-1.5 py-0.5">
                              {affixLabel(a.key)} +{formatAffixVal(a.key, a.value)}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                        {isEquipped ? (
                          <span className="rounded-lg bg-sand/20 px-2.5 py-1 font-data text-[11px] font-semibold text-sand">
                            EQUIPPED
                          </span>
                        ) : (
                          <>
                            <div className="text-right font-data">
                              {diff !== undefined ? (
                                <>
                                  <div className={`text-[13px] font-semibold ${diff >= 0 ? "text-sage" : "text-rose"}`}>
                                    {formatThroughputDelta(diff)} DPS
                                  </div>
                                  {pctDiff !== undefined && (
                                    <div className="text-[11px] text-ink-muted">
                                      {pctDiff >= 0 ? "+" : ""}
                                      {pctDiff.toFixed(2)}%
                                    </div>
                                  )}
                                </>
                              ) : (
                                <span className="text-[12px] text-ink-subtle">—</span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => equipItem(item)}
                              className="rounded-xl border border-sand/40 bg-sand-container/50 px-3 py-1.5 text-[12px] font-semibold text-sand hover:bg-sand hover:text-on-sand"
                            >
                              {activeBuild?.isDefault ? "Lab" : "Equip"}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="py-10 text-center">
                  <p className="text-[13px] text-ink-muted">
                    No alternate gear saved in your shared inventory for this slot yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => setLabOpen(true)}
                    className="mt-3 rounded-xl bg-sand px-4 py-2 text-[13px] font-semibold text-on-sand"
                  >
                    Add Gear or Import Screenshot
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Full Gear Lab Drawer (Wraps Complete WBM BuildTab: Add, Edit, OCR, Auto-Optimize, Share, UID) */}
      <SlideOverDrawer
        open={labOpen}
        onClose={() => setLabOpen(false)}
        title="Full Gear Lab · Inventory, OCR & Auto-Optimizer"
        subtitle={`Build: ${activeBuildName}`}
        width="xl"
      >
        {buildTabElement}
      </SlideOverDrawer>
    </div>
  )
}
