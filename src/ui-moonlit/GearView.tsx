import { Camera, Sparkles, Wand2 } from "lucide-react"
import { useMemo, useState } from "react"

import { SLOT_LABELS, TUNING_STAT_BY_KEY, TUNING_STAT_META, tierAffixAnchor } from "@/data/catalog"
import { GEAR_SETS } from "@/data/sets"
import { computePieceRollPct } from "@/engine/formulas"
import type {
  BuildConfig,
  GearPiece,
  GearSlotId,
  GraduationSummary,
  TuningStatKey,
} from "@/engine/types"

import { FlexBar } from "./Bars"
import { ConditionGlyph, setIconUrl, SlotIcon, StatIcon, weaponIconUrl } from "./icons"
import { IconSelect, type IconSelectOption } from "./IconSelect"

function QualityRing({ pct, size = 34 }: { pct: number; size?: 34 | 52 }) {
  const r = size / 2 - 4
  const c = 2 * Math.PI * r
  const offset = c * (1 - Math.max(0, Math.min(100, pct)) / 100)
  const tone = pct >= 90 ? "text-sand" : pct >= 75 ? "text-sage" : "text-mist"
  const sizeClass = size === 52 ? "h-[52px] w-[52px]" : "h-[34px] w-[34px]"
  return (
    <div className={`relative flex shrink-0 items-center justify-center ${sizeClass}`}>
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth="3" className="text-surface-3" />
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
      <span className="absolute font-data text-[10px] font-semibold text-ink">{Math.round(pct)}</span>
    </div>
  )
}

function slotSprite(piece: GearPiece, config: BuildConfig): string | undefined {
  if (piece.slotId === "weapon1") return weaponIconUrl(config.weaponId)
  if (piece.slotId === "weapon2") return weaponIconUrl(config.secondaryWeaponId)
  return setIconUrl(piece.setId)
}

export function GearView({
  config,
  graduation,
  onUpdatePiece,
  onRetuneLine,
  onAutoOptimize,
  onOpenScanner,
}: {
  config: BuildConfig
  graduation: GraduationSummary
  onUpdatePiece: (slotId: GearSlotId, piece: GearPiece) => void
  onRetuneLine: (slotId: GearSlotId, lineId: string, nextStat: TuningStatKey, nextValue?: number) => void
  onAutoOptimize: () => void
  onOpenScanner: (slotId: GearSlotId) => void
}) {
  const [selectedSlot, setSelectedSlot] = useState<GearSlotId>("weapon1")
  const [mode, setMode] = useState<"inspect" | "edit">("inspect")

  const selectedPiece = config.gearSlots.find(g => g.slotId === selectedSlot) ?? config.gearSlots[0]
  const pieceAudit = graduation.pieceAudits.find(a => a.slotId === selectedPiece?.slotId)
  const pieceQuality = selectedPiece ? computePieceRollPct(selectedPiece) : 0
  const selectedSet = GEAR_SETS.find(s => s.id === selectedPiece?.setId)

  const eligibleSets = useMemo(() => {
    const isWeaponAcc =
      selectedSlot === "weapon1" ||
      selectedSlot === "weapon2" ||
      selectedSlot === "disc" ||
      selectedSlot === "pendant"
    return GEAR_SETS.filter(s => s.isWeaponAccessory === isWeaponAcc)
  }, [selectedSlot])

  const setSelectOptions: IconSelectOption[] = useMemo(
    () =>
      eligibleSets.map(s => {
        const icon = setIconUrl(s.id)
        return {
          value: s.id,
          label: s.name,
          subLabel: s.twoPieceEffect,
          badge: s.isWeaponAccessory ? "4pc Off" : "4pc Def",
          icon: icon ? <img src={icon} alt="" className="h-5 w-5 object-contain" /> : <Sparkles className="h-4 w-4 text-sand" />,
        }
      }),
    [eligibleSets],
  )

  const tierSelectOptions: IconSelectOption[] = useMemo(
    () =>
      [91, 96, 100, 105, 110, 115].map(lvl => ({
        value: String(lvl),
        label: `Lv.${lvl}`,
        subLabel: `Tier ${lvl} affix cap anchors`,
        icon: <ConditionGlyph kind="tier" className="h-4 w-4" />,
      })),
    [],
  )

  const statSelectOptions: IconSelectOption[] = useMemo(
    () =>
      TUNING_STAT_META.map(m => ({
        value: m.key,
        label: m.label,
        badge: m.unit || "Flat",
        icon: <StatIcon stat={m.key} className="h-4 w-4" />,
      })),
    [],
  )

  // Compute active 2pc/4pc sets for visual summary strip
  const setSummaries = useMemo(() => {
    const counts = new Map<string, number>()
    for (const g of config.gearSlots) {
      counts.set(g.setId, (counts.get(g.setId) ?? 0) + 1)
    }
    return [...counts.entries()]
      .map(([setId, count]) => ({
        setId,
        count,
        set: GEAR_SETS.find(s => s.id === setId),
        icon: setIconUrl(setId),
      }))
      .sort((a, b) => b.count - a.count)
  }, [config.gearSlots])

  if (!selectedPiece) return null

  const applySuggestedRetune = () => {
    if (!pieceAudit || !pieceAudit.bestRetuneLineId) return
    const cap = tierAffixAnchor(selectedPiece.levelTier, pieceAudit.suggestedTargetStat)
    onRetuneLine(selectedPiece.slotId, pieceAudit.bestRetuneLineId, pieceAudit.suggestedTargetStat, cap * 0.9)
  }

  const selectedSprite = slotSprite(selectedPiece, config)
  const selectedSetSprite = setIconUrl(selectedPiece.setId)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[20px] font-semibold tracking-tight text-ink">What should I wear?</h1>
          <p className="text-[12px] text-ink-muted">
            Inspect roll quality across all 8 gear slots, scan in-game tooltips, or auto-optimize affixes
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenScanner(selectedPiece.slotId)}
            className="flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-sand/45 bg-sand-container/45 px-3.5 py-2 text-[13px] font-medium text-sand transition-colors hover:border-sand hover:bg-sand-container/70"
          >
            <Camera className="h-4 w-4" />
            <span>Scan Screenshot</span>
          </button>

          <button
            type="button"
            onClick={onAutoOptimize}
            className="flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-sand px-4 py-2 text-[13px] font-semibold text-on-sand transition-opacity hover:opacity-90"
          >
            <Wand2 className="h-4 w-4" />
            <span>Auto-Optimize Affixes</span>
          </button>
        </div>
      </div>

      {/* Visual Equipment Set Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          {config.gearSlots.map(piece => {
            const spr = slotSprite(piece, config)
            const active = piece.slotId === selectedPiece.slotId
            return (
              <button
                key={`mini-${piece.slotId}`}
                type="button"
                onClick={() => setSelectedSlot(piece.slotId)}
                title={`${SLOT_LABELS[piece.slotId]}: ${piece.name}`}
                className={`relative flex h-10 w-10 items-center justify-center rounded-xl border bg-[#1b1f26] p-1.5 transition-all ${
                  active ? "border-sand ring-1 ring-sand/40" : "border-line hover:border-line-strong"
                }`}
              >
                {spr ? (
                  <img src={spr} alt={piece.name} className="h-full w-full object-contain" />
                ) : (
                  <SlotIcon slotId={piece.slotId} className="h-4 w-4 text-ink-muted" />
                )}
                <span className="absolute -right-1 -bottom-1 flex h-4 w-4 items-center justify-center rounded-md border border-line bg-surface text-ink-muted">
                  <SlotIcon slotId={piece.slotId} className="h-2.5 w-2.5" />
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {setSummaries.map(item => (
            <div
              key={item.setId}
              className="flex items-center gap-1.5 rounded-xl border border-line bg-surface-2/60 px-2.5 py-1"
            >
              {item.icon && <img src={item.icon} alt="" className="h-4 w-4 object-contain" />}
              <span className="text-[11.5px] font-medium text-ink">{item.set?.name ?? item.setId}</span>
              <span className={`font-data text-[10.5px] font-semibold ${item.count >= 4 ? "text-sand" : "text-sage"}`}>
                {item.count}/4
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 2-Pane Split */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left 8-Slot Rail */}
        <aside className="space-y-2 lg:col-span-5">
          {config.gearSlots.map(piece => {
            const q = computePieceRollPct(piece)
            const selected = piece.slotId === selectedPiece.slotId
            const sprite = slotSprite(piece, config)
            const setMeta = GEAR_SETS.find(s => s.id === piece.setId)

            return (
              <button
                key={piece.slotId}
                type="button"
                onClick={() => setSelectedSlot(piece.slotId)}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-colors ${
                  selected
                    ? "border-sand/55 bg-sand-container/35 shadow-sm"
                    : "border-line bg-surface hover:border-line-strong hover:bg-surface-2/40"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-[#1b1f26] p-1.5">
                    {sprite ? (
                      <img src={sprite} alt="" className="h-full w-full object-contain" />
                    ) : (
                      <SlotIcon slotId={piece.slotId} className="h-5 w-5 text-ink-muted" />
                    )}
                    <span
                      className="absolute -right-1 -bottom-1 flex h-4.5 w-4.5 items-center justify-center rounded-md border border-line bg-surface text-sand shadow-sm"
                      title={SLOT_LABELS[piece.slotId]}
                    >
                      <SlotIcon slotId={piece.slotId} className="h-2.5 w-2.5" />
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
                        {SLOT_LABELS[piece.slotId]}
                      </span>
                      <span className="rounded bg-surface-2 px-1.5 py-0.5 font-data text-[10px] text-sand">
                        Lv.{piece.levelTier}
                      </span>
                    </div>
                    <div className="truncate text-[13px] font-semibold text-ink">{piece.name}</div>
                    <div className="truncate text-[11px] text-ink-muted">{setMeta?.name ?? piece.setId}</div>
                  </div>
                </div>
                <QualityRing pct={q} size={34} />
              </button>
            )
          })}
        </aside>

        {/* Right Focused Slot Inspector */}
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div className="flex items-center gap-3">
              <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-line bg-[#1b1f26] p-1.5">
                {selectedSprite ? (
                  <img src={selectedSprite} alt="" className="h-full w-full object-contain" />
                ) : (
                  <SlotIcon slotId={selectedPiece.slotId} className="h-6 w-6 text-sand" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                  <SlotIcon slotId={selectedPiece.slotId} className="h-3.5 w-3.5 text-sand" />
                  <span>{SLOT_LABELS[selectedPiece.slotId]}</span>
                </div>
                <h2 className="text-[18px] font-semibold text-ink">{selectedPiece.name}</h2>
              </div>
            </div>

            <div className="inline-flex rounded-full border border-line bg-surface-2 p-1">
              <button
                type="button"
                onClick={() => setMode("inspect")}
                className={`rounded-full px-3.5 py-1 text-[12px] font-medium transition-colors ${
                  mode === "inspect" ? "bg-sand text-on-sand" : "text-ink-muted hover:text-ink"
                }`}
              >
                Inspect
              </button>
              <button
                type="button"
                onClick={() => setMode("edit")}
                className={`rounded-full px-3.5 py-1 text-[12px] font-medium transition-colors ${
                  mode === "edit" ? "bg-sand text-on-sand" : "text-ink-muted hover:text-ink"
                }`}
              >
                Edit & Tune
              </button>
            </div>
          </div>

          {mode === "inspect" ? (
            <div className="mt-5 space-y-5">
              {/* Piece Summary */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-surface-2/60 p-4">
                <div className="flex items-center gap-3.5">
                  <QualityRing pct={pieceQuality} size={52} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded bg-sand/20 px-2 py-0.5 font-data text-[11px] font-semibold text-sand">
                        {selectedSetSprite && <img src={selectedSetSprite} alt="" className="h-3.5 w-3.5 object-contain" />}
                        {selectedSet?.name ?? selectedPiece.setId} · Lv.{selectedPiece.levelTier}
                      </span>
                      <span className="rounded bg-surface px-2 py-0.5 font-data text-[11px] text-ink-muted">
                        Grade {pieceAudit?.grade ?? "S"}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] text-ink-muted">
                      Roll efficiency vs Lv.{selectedPiece.levelTier} cap anchors
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenScanner(selectedPiece.slotId)}
                    className="flex items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3 py-1.5 text-[12px] font-medium text-ink-muted hover:border-sand/50 hover:text-sand"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>Scan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("edit")}
                    className="rounded-xl border border-line-strong bg-surface px-3.5 py-1.5 text-[12px] font-medium text-ink hover:border-sand/50 hover:text-sand"
                  >
                    Edit Piece
                  </button>
                </div>
              </div>

              {/* 5 Tuning Lines */}
              <div className="space-y-2.5">
                {selectedPiece.lines.map(line => {
                  const meta = TUNING_STAT_BY_KEY[line.stat]
                  const cap = tierAffixAnchor(selectedPiece.levelTier, line.stat)
                  const pct = cap > 0 ? Math.min(100, (line.value / cap) * 100) : 85
                  return (
                    <div key={line.id} className="space-y-1.5 rounded-xl border border-line/70 px-3.5 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <StatIcon stat={line.stat} className="h-3.5 w-3.5 shrink-0" />
                          <span className="text-[13px] font-medium text-ink">{meta.label}</span>
                          {line.isFixedLine1 && (
                            <span className="rounded bg-surface-2 px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                              Base
                            </span>
                          )}
                        </div>
                        <div className="font-data text-[13px]">
                          <span className="font-semibold text-ink">
                            +{line.value.toFixed(1)}
                            {meta.unit}
                          </span>
                          <span className="ml-1.5 text-[11px] text-ink-subtle">
                            / {cap.toFixed(1)}
                            {meta.unit}
                          </span>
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

                {selectedPiece.hasAttunement && (
                  <div className="flex items-center justify-between rounded-xl border border-mist/30 bg-mist-container/30 px-3.5 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <StatIcon stat={selectedPiece.attunementStat} className="h-4 w-4 shrink-0" />
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-mist">
                          6th Attunement
                        </span>
                        <div className="text-[13px] font-medium text-ink">
                          {TUNING_STAT_BY_KEY[selectedPiece.attunementStat].label}
                        </div>
                      </div>
                    </div>
                    <span className="font-data text-[14px] font-semibold text-mist">
                      +{selectedPiece.attunementValue.toFixed(1)}
                      {TUNING_STAT_BY_KEY[selectedPiece.attunementStat].unit}
                    </span>
                  </div>
                )}
              </div>

              {/* Retune Advisor */}
              <div className="rounded-xl border border-sand/25 bg-sand-container/25 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[17px] text-sand">sync_alt</span>
                    <span className="text-[13px] font-semibold text-ink">Retune Advisor</span>
                  </div>
                  {pieceAudit && pieceAudit.estimatedGainPct > 0.05 && (
                    <button
                      type="button"
                      onClick={applySuggestedRetune}
                      className="rounded-lg bg-sand px-3 py-1 text-[12px] font-semibold text-on-sand hover:opacity-90"
                    >
                      Apply (+{pieceAudit.estimatedGainPct.toFixed(2)}% DPS)
                    </button>
                  )}
                </div>
                <p className="mt-2 text-[12px] text-ink-muted">
                  {pieceAudit && pieceAudit.estimatedGainPct > 0.05
                    ? `Retune "${pieceAudit.bestRetuneCurrentStat}" to "${TUNING_STAT_BY_KEY[pieceAudit.suggestedTargetStat].label}" for +${pieceAudit.estimatedGainPct.toFixed(2)}% DPS.`
                    : "Affixes on this piece are already near optimal for your active path and enemy tier."}
                </p>
              </div>
            </div>
          ) : (
            /* Edit & Tune Mode */
            <div className="mt-5 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <span className="text-[11px] text-ink-muted">Set Bonus</span>
                  <IconSelect
                    ariaLabel="Set Bonus"
                    options={setSelectOptions}
                    value={selectedPiece.setId}
                    onChange={nextSetId => onUpdatePiece(selectedPiece.slotId, { ...selectedPiece, setId: nextSetId })}
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] text-ink-muted">Gear Level Tier</span>
                  <IconSelect
                    ariaLabel="Gear Level Tier"
                    options={tierSelectOptions}
                    value={String(selectedPiece.levelTier)}
                    onChange={lvl =>
                      onUpdatePiece(selectedPiece.slotId, { ...selectedPiece, levelTier: Number(lvl) })
                    }
                    searchable={false}
                  />
                </div>
              </div>

              <div className="space-y-2">
                {selectedPiece.lines.map(line => {
                  const cap = tierAffixAnchor(selectedPiece.levelTier, line.stat)
                  return (
                    <div key={line.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-surface-2/40 p-2.5">
                      <div className="min-w-[180px] flex-1">
                        <IconSelect
                          size="sm"
                          ariaLabel={`Affix stat ${line.id}`}
                          options={statSelectOptions}
                          value={line.stat}
                          onChange={nextStat =>
                            onRetuneLine(selectedPiece.slotId, line.id, nextStat as TuningStatKey)
                          }
                        />
                      </div>

                      <input
                        aria-label={`Affix value ${line.id}`}
                        type="number"
                        step="0.1"
                        value={Number(line.value.toFixed(1))}
                        onChange={e => {
                          const val = Number(e.target.value) || 0
                          onRetuneLine(selectedPiece.slotId, line.id, line.stat, val)
                        }}
                        className="w-24 rounded-lg border border-line bg-surface px-2.5 py-1.5 font-data text-[12px] text-ink focus:border-sand focus:outline-none"
                      />

                      <button
                        type="button"
                        onClick={() => onRetuneLine(selectedPiece.slotId, line.id, line.stat, cap)}
                        className="rounded-lg border border-line bg-surface px-2 py-1.5 font-data text-[11px] text-sand hover:border-sand/50"
                        title={`Snap to Lv.${selectedPiece.levelTier} cap (${cap})`}
                      >
                        Max
                      </button>
                    </div>
                  )
                })}
              </div>

              {/* Attunement Editor */}
              <div className="rounded-xl border border-mist/30 bg-mist-container/25 p-3">
                <div className="flex items-center justify-between pb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-mist">6th Attunement</span>
                  <input
                    type="checkbox"
                    aria-label="Enable Attunement"
                    checked={selectedPiece.hasAttunement}
                    onChange={e =>
                      onUpdatePiece(selectedPiece.slotId, { ...selectedPiece, hasAttunement: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#9fb3d1]"
                  />
                </div>
                {selectedPiece.hasAttunement && (
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="min-w-[180px] flex-1">
                      <IconSelect
                        size="sm"
                        ariaLabel="Attunement stat"
                        options={statSelectOptions}
                        value={selectedPiece.attunementStat}
                        onChange={nextStat => {
                          const stat = nextStat as TuningStatKey
                          const cap = tierAffixAnchor(selectedPiece.levelTier, stat)
                          onUpdatePiece(selectedPiece.slotId, {
                            ...selectedPiece,
                            attunementStat: stat,
                            attunementValue: cap * 0.9,
                            attunementMaxAnchor: cap,
                          })
                        }}
                      />
                    </div>
                    <input
                      aria-label="Attunement value"
                      type="number"
                      step="0.1"
                      value={Number(selectedPiece.attunementValue.toFixed(1))}
                      onChange={e =>
                        onUpdatePiece(selectedPiece.slotId, {
                          ...selectedPiece,
                          attunementValue: Number(e.target.value) || 0,
                        })
                      }
                      className="w-24 rounded-lg border border-line bg-surface px-2.5 py-1.5 font-data text-[12px] text-ink"
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
