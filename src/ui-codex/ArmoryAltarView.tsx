import { ArrowLeftRight, Camera, Sparkles, Wand2 } from "lucide-react"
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
import { CodexSelect, type CodexSelectOption } from "./CodexSelect"
import { ConditionGlyph, setIconUrl, SlotIcon, StatIcon, weaponIconUrl } from "./icons"
import { ChopSeal, CornerFiligree, ScrollDivider } from "./Ornaments"

const CREST_SLOTS: GearSlotId[] = ["weapon1", "weapon2"]
const RELIC_SLOTS: GearSlotId[] = ["disc", "pendant"]
const MANTLE_SLOTS: GearSlotId[] = ["helmet", "armor", "greaves", "wristguards"]
const LEVEL_TIERS = [91, 96, 100, 105, 110, 115] as const

const SHORT_SLOT_LABELS: Record<GearSlotId, string> = {
  weapon1: "Main",
  weapon2: "Offhand",
  disc: "Disc",
  pendant: "Pendant",
  helmet: "Helmet",
  armor: "Chest",
  greaves: "Greaves",
  wristguards: "Bracer",
}

function slotSprite(piece: GearPiece, config: BuildConfig): string | undefined {
  if (piece.slotId === "weapon1") return weaponIconUrl(config.weaponId)
  if (piece.slotId === "weapon2") return weaponIconUrl(config.secondaryWeaponId)
  return setIconUrl(piece.setId)
}

function gradeSealTone(grade: string): "cinnabar" | "gold" | "celadon" | "indigo" {
  const g = grade.toUpperCase()
  if (g === "S+" || g === "T0.5" || g === "SS") return "cinnabar"
  if (g.startsWith("S")) return "gold"
  if (g.startsWith("A")) return "celadon"
  return "indigo"
}

/** Delicate open 270-degree antique brass arc dial indicating piece roll quality (0–100). */
function BrassQualityDial({ pct, size = 38 }: { pct: number; size?: 38 | 58 }) {
  const clamped = Math.max(0, Math.min(100, pct))
  const r = size / 2 - 4
  const c = 2 * Math.PI * r
  const arcLen = c * 0.75
  const offset = arcLen * (1 - clamped / 100)
  const tone = clamped >= 90 ? "text-gold" : clamped >= 75 ? "text-celadon" : "text-indigo"
  const isLarge = size === 58

  return (
    <div
      style={{ width: size, height: size }}
      className="relative flex shrink-0 items-center justify-center select-none"
      aria-label={`Roll quality ${Math.round(clamped)} out of 100`}
    >
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full">
        {/* Subtle inner hairline ring for instrument bezel feel */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r - (isLarge ? 5 : 3.5)}
          fill="none"
          stroke="var(--line)"
          strokeWidth="0.6"
          strokeDasharray={isLarge ? "2 3" : "1.5 2.5"}
        />
        <g transform={`rotate(135 ${size / 2} ${size / 2})`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--line)"
            strokeWidth={isLarge ? 2.6 : 2.1}
            strokeDasharray={`${arcLen} ${c}`}
            strokeLinecap="round"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth={isLarge ? 3 : 2.3}
            strokeDasharray={`${arcLen} ${c}`}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className={`transition-all duration-500 ${tone}`}
          />
        </g>
      </svg>
      <span
        className={`absolute flex flex-col items-center justify-center leading-none ${isLarge ? "mt-0.5" : ""}`}
      >
        <span className={`font-data font-semibold ${isLarge ? "text-[16px] text-ink" : "text-[11.5px] text-ink"}`}>
          {Math.round(clamped)}
        </span>
        {isLarge && (
          <span className="mt-0.5 font-ui text-[9px] font-medium uppercase tracking-[0.12em] text-ink-subtle">
            Qual
          </span>
        )}
      </span>
    </div>
  )
}

function AltarPedestal({
  piece,
  config,
  selected,
  prominent = false,
  grade,
  onSelect,
}: {
  piece: GearPiece
  config: BuildConfig
  selected: boolean
  prominent?: boolean
  grade?: string
  onSelect: () => void
}) {
  const sprite = slotSprite(piece, config)
  const quality = computePieceRollPct(piece)
  const setMeta = GEAR_SETS.find(s => s.id === piece.setId)

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`group relative flex w-full flex-col justify-between overflow-hidden rounded-[2px] border text-left transition-all focus:outline-none focus:ring-1 focus:ring-gold ${
        prominent ? "min-h-[144px] p-3.5" : "min-h-[132px] p-3.5"
      } ${
        selected
          ? "border-gold bg-gold-wash shadow-[inset_0_0_24px_rgba(212,175,106,0.08)]"
          : "border-line bg-panel-sunken/85 hover:border-line-gold hover:bg-panel-raised/85"
      }`}
    >
      {selected && <CornerFiligree size={8} tone="gold" />}

      {/* Top row: Sprite well + Quality brass arc dial */}
      <div className="flex w-full items-start justify-between gap-3">
        <div
          className={`codex-sprite-well relative flex shrink-0 items-center justify-center p-1.5 transition-colors ${
            prominent ? "h-12 w-12" : "h-10 w-10"
          } ${selected ? "border-gold/75" : ""}`}
        >
          {sprite ? (
            <img src={sprite} alt="" className="codex-sprite-img h-full w-full object-contain" />
          ) : (
            <SlotIcon
              slotId={piece.slotId}
              className={`${prominent ? "h-5 w-5" : "h-4 w-4"} ${selected ? "text-gold" : "text-ink-muted"}`}
            />
          )}
          <span
            title={SLOT_LABELS[piece.slotId]}
            className={`absolute -right-1 -bottom-1 flex h-4.5 w-4.5 items-center justify-center rounded-[1px] border bg-panel ${
              selected ? "border-gold/70 text-gold" : "border-line-gold text-ink-muted"
            }`}
          >
            <SlotIcon slotId={piece.slotId} className="h-2.5 w-2.5" />
          </span>
        </div>

        <BrassQualityDial pct={quality} size={38} />
      </div>

      {/* Bottom meta: Slot/Level + Readable 2-line name */}
      <div className="mt-3 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span
            title={SLOT_LABELS[piece.slotId]}
            className={`font-ui text-[11px] font-semibold uppercase tracking-[0.06em] ${
              selected ? "text-gold" : "text-ink-subtle"
            }`}
          >
            {SHORT_SLOT_LABELS[piece.slotId]}
          </span>
          <span className="shrink-0 font-data text-[11px] font-medium text-gold/90">
            Lv.{piece.levelTier}
          </span>
        </div>

        <div className="mt-1 line-clamp-2 font-ui text-[13px] font-semibold leading-snug text-ink">
          {piece.name}
        </div>

        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="truncate font-ui text-[11.5px] font-normal text-ink-muted">
            {setMeta?.name ?? piece.setId}
          </span>
          {grade && (
            <span
              className={`shrink-0 font-seal text-[11px] font-bold leading-none ${
                grade.startsWith("S") ? "text-gold" : grade.startsWith("A") ? "text-celadon" : "text-indigo"
              }`}
            >
              {grade}
            </span>
          )}
        </div>
      </div>
    </button>
  )
}

export function ArmoryAltarView({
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

  const pieceBySlot = useMemo(() => {
    const map = new Map<GearSlotId, GearPiece>()
    for (const piece of config.gearSlots) map.set(piece.slotId, piece)
    return map
  }, [config.gearSlots])

  const auditBySlot = useMemo(() => {
    const map = new Map<GearSlotId, GraduationSummary["pieceAudits"][number]>()
    for (const audit of graduation.pieceAudits) map.set(audit.slotId, audit)
    return map
  }, [graduation.pieceAudits])

  const selectedPiece = pieceBySlot.get(selectedSlot) ?? config.gearSlots[0]
  const pieceAudit = selectedPiece ? auditBySlot.get(selectedPiece.slotId) : undefined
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

  const setSelectOptions: CodexSelectOption[] = useMemo(
    () =>
      eligibleSets.map(s => {
        const icon = setIconUrl(s.id)
        return {
          value: s.id,
          label: s.name,
          subLabel: s.twoPieceEffect,
          badge: s.isWeaponAccessory ? "4pc Off" : "4pc Def",
          icon: icon ? (
            <img src={icon} alt="" className="codex-sprite-img h-5 w-5 object-contain" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 text-gold" />
          ),
        }
      }),
    [eligibleSets],
  )

  const tierSelectOptions: CodexSelectOption[] = useMemo(
    () =>
      LEVEL_TIERS.map(lvl => ({
        value: String(lvl),
        label: `Lv.${lvl}`,
        subLabel: `Tier ${lvl} affix cap anchors`,
        icon: <ConditionGlyph kind="tier" className="h-3.5 w-3.5" />,
      })),
    [],
  )

  const statSelectOptions: CodexSelectOption[] = useMemo(
    () =>
      TUNING_STAT_META.map(m => ({
        value: m.key,
        label: m.label,
        badge: m.unit || "Flat",
        icon: <StatIcon stat={m.key} className="h-3.5 w-3.5" />,
      })),
    [],
  )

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
  const hasRetuneGain = Boolean(pieceAudit && pieceAudit.estimatedGainPct > 0.05)

  return (
    <div className="codex-reveal space-y-7">
      {/* Header Bar */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-3">
            <ChopSeal text="器" tone="cinnabar" size="sm" title="Forged Armory" />
            <h1 className="font-display text-[22px] font-semibold uppercase tracking-[0.1em] text-ink sm:text-[26px]">
              Forged Armory
            </h1>
          </div>
          <p className="mt-1.5 font-ui text-[14px] leading-relaxed text-ink-muted">
            Inspect jade relics, tune inscriptions against tier anchors, or scan artifact tooltips.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenScanner(selectedPiece.slotId)}
            className="codex-btn-seal flex shrink-0 items-center justify-center gap-2 px-4 py-2 font-ui text-[12.5px] font-semibold tracking-[0.02em]"
          >
            <Camera className="h-4 w-4" />
            <span>Scan Tooltip</span>
          </button>

          <button
            type="button"
            onClick={onAutoOptimize}
            className="codex-btn-gold flex shrink-0 items-center justify-center gap-2 px-4.5 py-2 text-[11.5px] font-semibold"
          >
            <Wand2 className="h-4 w-4" />
            <span>Auto-Optimize</span>
          </button>
        </div>
      </header>

      {/* 2-Zone Spatial Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-7">
        {/* Left: Spatial 2×4 Jade Equipment Altar */}
        <aside className="space-y-5 lg:col-span-5">
          <div className="codex-plaque p-4.5 sm:p-5">
            <CornerFiligree size={10} tone="gold" />

            <div className="space-y-5">
              {/* Row 1: Crest (Weapons) */}
              <div>
                <ScrollDivider label="Crest · Arms" className="mb-3" />
                <div className="grid grid-cols-2 gap-3">
                  {CREST_SLOTS.map(slotId => {
                    const piece = pieceBySlot.get(slotId)
                    if (!piece) return null
                    return (
                      <AltarPedestal
                        key={slotId}
                        piece={piece}
                        config={config}
                        prominent
                        selected={selectedPiece.slotId === slotId}
                        grade={auditBySlot.get(slotId)?.grade}
                        onSelect={() => setSelectedSlot(slotId)}
                      />
                    )
                  })}
                </div>
              </div>

              {/* Row 2: Relics (Disc & Pendant) */}
              <div>
                <ScrollDivider label="Relics · Jade" className="mb-3" />
                <div className="grid grid-cols-2 gap-3">
                  {RELIC_SLOTS.map(slotId => {
                    const piece = pieceBySlot.get(slotId)
                    if (!piece) return null
                    return (
                      <AltarPedestal
                        key={slotId}
                        piece={piece}
                        config={config}
                        selected={selectedPiece.slotId === slotId}
                        grade={auditBySlot.get(slotId)?.grade}
                        onSelect={() => setSelectedSlot(slotId)}
                      />
                    )
                  })}
                </div>
              </div>

              {/* Row 3: Armor Mantle (2×2) */}
              <div>
                <ScrollDivider label="Armor Mantle" className="mb-3" />
                <div className="grid grid-cols-2 gap-3">
                  {MANTLE_SLOTS.map(slotId => {
                    const piece = pieceBySlot.get(slotId)
                    if (!piece) return null
                    return (
                      <AltarPedestal
                        key={slotId}
                        piece={piece}
                        config={config}
                        selected={selectedPiece.slotId === slotId}
                        grade={auditBySlot.get(slotId)?.grade}
                        onSelect={() => setSelectedSlot(slotId)}
                      />
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Active Set Seals Strip */}
          <div className="codex-plaque px-4.5 py-4">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                Active Set Seals
              </span>
              <span className="font-data text-[11.5px] text-ink-muted">
                {config.gearSlots.length} Vessels Bound
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {setSummaries.map(item => {
                const isFull = item.count >= 4
                return (
                  <div
                    key={item.setId}
                    className={`flex items-center gap-2 rounded-[2px] border px-3 py-1.5 ${
                      isFull
                        ? "border-gold/55 bg-gold-wash"
                        : "border-line bg-panel-sunken"
                    }`}
                  >
                    {item.icon ? (
                      <span className="codex-sprite-well flex h-6 w-6 shrink-0 items-center justify-center p-0.5">
                        <img src={item.icon} alt="" className="codex-sprite-img h-full w-full object-contain" />
                      </span>
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 text-gold" />
                    )}
                    <span className="font-ui text-[12.5px] font-medium text-ink">
                      {item.set?.name ?? item.setId}
                    </span>
                    <span
                      className={`font-data text-[12px] font-semibold ${
                        isFull ? "text-gold" : "text-celadon"
                      }`}
                    >
                      {item.count}/4
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </aside>

        {/* Right: Physical Artifact Inspection Scroll */}
        <section className="codex-plaque-double p-6 sm:p-8 lg:col-span-7">
          <CornerFiligree size={12} tone="gold" />

          {/* Plaque Header */}
          <div className="codex-rule-b flex flex-wrap items-center justify-between gap-4 pb-6">
            <div className="flex min-w-0 items-center gap-4">
              <span
                aria-hidden="true"
                className="h-13 w-[3px] shrink-0 rounded-[1px] bg-gradient-to-b from-gold-bright via-gold to-gold/30"
              />
              <div className="codex-sprite-well relative flex h-14 w-14 shrink-0 items-center justify-center p-2">
                {selectedSprite ? (
                  <img src={selectedSprite} alt={selectedPiece.name} className="codex-sprite-img h-full w-full object-contain" />
                ) : (
                  <SlotIcon slotId={selectedPiece.slotId} className="h-6 w-6 text-gold" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-ui text-[11.5px] font-semibold uppercase tracking-[0.12em] text-gold">
                  <SlotIcon slotId={selectedPiece.slotId} className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{SLOT_LABELS[selectedPiece.slotId]}</span>
                </div>
                <h2 className="mt-1 truncate font-display text-[20px] font-semibold tracking-[0.04em] text-ink sm:text-[22px]">
                  {selectedPiece.name}
                </h2>
              </div>
            </div>

            {/* Segmented Lacquer Toggle */}
            <div
              role="group"
              aria-label="Inspector mode"
              className="inline-flex shrink-0 gap-1 rounded-[2px] border border-line-gold bg-panel-sunken p-1.5"
            >
              <button
                type="button"
                onClick={() => setMode("inspect")}
                aria-pressed={mode === "inspect"}
                className={`rounded-[1px] px-4 py-2 font-ui text-[12.5px] font-semibold tracking-[0.02em] transition-colors ${
                  mode === "inspect" ? "bg-gold text-on-gold" : "text-ink-muted hover:text-ink"
                }`}
              >
                Inspect
              </button>
              <button
                type="button"
                onClick={() => setMode("edit")}
                aria-pressed={mode === "edit"}
                className={`rounded-[1px] px-4 py-2 font-ui text-[12.5px] font-semibold tracking-[0.02em] transition-colors ${
                  mode === "edit" ? "bg-gold text-on-gold" : "text-ink-muted hover:text-ink"
                }`}
              >
                Forge &amp; Edit
              </button>
            </div>
          </div>

          {mode === "inspect" ? (
            <div className="mt-6 space-y-7">
              {/* Artifact Grade & Seal Summary */}
              <div className="codex-rule-b flex flex-wrap items-center justify-between gap-4 pb-6">
                <div className="flex items-center gap-4">
                  <BrassQualityDial pct={pieceQuality} size={58} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-line-gold bg-gold-wash px-2.5 py-1 font-data text-[12px] font-semibold text-gold">
                        {selectedSetSprite && (
                          <img src={selectedSetSprite} alt="" className="codex-sprite-img h-3.5 w-3.5 object-contain" />
                        )}
                        {selectedSet?.name ?? selectedPiece.setId} · Lv.{selectedPiece.levelTier}
                      </span>
                      <ChopSeal
                        text={pieceAudit?.grade ?? "S"}
                        tone={gradeSealTone(pieceAudit?.grade ?? "S")}
                        size="sm"
                        title={`Grade ${pieceAudit?.grade ?? "S"}`}
                      />
                    </div>
                    <p className="mt-2 font-ui text-[13px] leading-relaxed text-ink-muted">
                      Roll efficiency measured against Lv.{selectedPiece.levelTier} tier cap anchors.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenScanner(selectedPiece.slotId)}
                  className="codex-btn-ink flex items-center gap-2 px-3.5 py-2 font-ui text-[12.5px] font-medium"
                >
                  <Camera className="h-4 w-4" />
                  <span>Scan Slot</span>
                </button>
              </div>

              {/* 5 Tuning Lines — clean airy hairline bottom dividers */}
              <div>
                <ScrollDivider label="Tuning Inscriptions" className="mb-2" />

                <div>
                  {selectedPiece.lines.map(line => {
                    const meta = TUNING_STAT_BY_KEY[line.stat]
                    const cap = tierAffixAnchor(selectedPiece.levelTier, line.stat)
                    const pct = cap > 0 ? Math.min(100, (line.value / cap) * 100) : 85
                    const isHighRoll = pct >= 90

                    return (
                      <div
                        key={line.id}
                        className="codex-rule-b py-3.5 last:border-b-0"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <StatIcon stat={line.stat} className="h-4 w-4 shrink-0" />
                            <span className="truncate font-ui text-[13.5px] font-medium text-ink">
                              {meta.label}
                            </span>
                            {line.isFixedLine1 && (
                              <span className="shrink-0 rounded-[1px] border border-line-gold bg-panel-sunken px-1.5 py-0.5 font-ui text-[10px] font-semibold uppercase tracking-[0.08em] text-gold">
                                Base
                              </span>
                            )}
                          </div>
                          <div className="shrink-0 font-data text-[13.5px]">
                            <span className={`font-semibold ${isHighRoll ? "text-gold" : "text-ink"}`}>
                              +{line.value.toFixed(1)}
                              {meta.unit}
                            </span>
                            <span className="ml-2 text-[12px] text-ink-subtle">
                              / {cap.toFixed(1)}
                              {meta.unit}
                            </span>
                          </div>
                        </div>

                        <div className="mt-2.5 h-[5px] w-full overflow-hidden rounded-[1px] bg-panel-sunken">
                          <FlexBar
                            className={`h-full transition-all duration-300 ${isHighRoll ? "bg-gold" : "bg-celadon"}`}
                            widthPct={Math.max(4, pct)}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* 6th Attunement (Indigo-tinted inlaid line) */}
                {selectedPiece.hasAttunement && (
                  <div className="relative mt-4 flex items-center justify-between gap-4 rounded-[2px] border border-indigo/40 bg-indigo-wash px-4.5 py-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[1px] border border-indigo/45 bg-panel-sunken/70 text-[13px] leading-none text-indigo"
                      >
                        ❖
                      </span>
                      <div className="min-w-0">
                        <div className="font-ui text-[11px] font-semibold uppercase tracking-[0.1em] text-indigo">
                          6th Attunement
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 font-ui text-[13.5px] font-medium text-ink">
                          <StatIcon stat={selectedPiece.attunementStat} className="h-4 w-4 shrink-0" />
                          <span className="truncate">
                            {TUNING_STAT_BY_KEY[selectedPiece.attunementStat].label}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 text-right font-data">
                      <span className="text-[14px] font-semibold text-indigo">
                        +{selectedPiece.attunementValue.toFixed(1)}
                        {TUNING_STAT_BY_KEY[selectedPiece.attunementStat].unit}
                      </span>
                      <div className="mt-0.5 text-[12px] text-ink-subtle">
                        / {tierAffixAnchor(selectedPiece.levelTier, selectedPiece.attunementStat).toFixed(1)}
                        {TUNING_STAT_BY_KEY[selectedPiece.attunementStat].unit}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Retune Advisor Strip */}
              <div className="relative rounded-[2px] border border-gold/40 bg-gold-wash/55 p-5">
                <CornerFiligree size={6} tone="gold" />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <ArrowLeftRight className="h-4 w-4 text-gold" />
                    <span className="font-display text-[12.5px] font-semibold uppercase tracking-[0.12em] text-gold">
                      Retune Advisor
                    </span>
                  </div>

                  {hasRetuneGain && pieceAudit && (
                    <button
                      type="button"
                      onClick={applySuggestedRetune}
                      className="codex-btn-gold px-4 py-2 text-[11px] font-semibold"
                    >
                      Apply Retune (+{pieceAudit.estimatedGainPct.toFixed(2)}% DPS)
                    </button>
                  )}
                </div>

                <p className="mt-2.5 font-ui text-[13px] leading-relaxed text-ink-muted">
                  {hasRetuneGain && pieceAudit ? (
                    <>
                      Reforge{" "}
                      <span className="font-semibold text-ink">
                        “{pieceAudit.bestRetuneCurrentStat}”
                      </span>{" "}
                      into{" "}
                      <span className="font-semibold text-gold">
                        “{TUNING_STAT_BY_KEY[pieceAudit.suggestedTargetStat].label}”
                      </span>{" "}
                      at 90% tier anchor for{" "}
                      <span className="font-data text-[13px] font-semibold text-gold">
                        +{pieceAudit.estimatedGainPct.toFixed(2)}% DPS
                      </span>
                      .
                    </>
                  ) : (
                    "The inscriptions forged on this vessel already align cleanly with your active path and trial tier."
                  )}
                </p>
              </div>
            </div>
          ) : (
            /* Forge & Edit Mode */
            <div className="mt-6 space-y-7">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="block font-ui text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-subtle">
                    Set Bonus
                  </label>
                  <CodexSelect
                    ariaLabel="Set Bonus"
                    options={setSelectOptions}
                    value={selectedPiece.setId}
                    onChange={nextSetId =>
                      onUpdatePiece(selectedPiece.slotId, { ...selectedPiece, setId: nextSetId })
                    }
                  />
                  {selectedSet && (
                    <p className="font-ui text-[12.5px] leading-relaxed text-ink-muted">
                      2pc: {selectedSet.twoPieceEffect}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block font-ui text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-subtle">
                    Gear Level Tier
                  </label>
                  <CodexSelect
                    ariaLabel="Gear Level Tier"
                    options={tierSelectOptions}
                    value={String(selectedPiece.levelTier)}
                    onChange={lvl =>
                      onUpdatePiece(selectedPiece.slotId, { ...selectedPiece, levelTier: Number(lvl) })
                    }
                    searchable={false}
                  />
                  <p className="font-ui text-[12.5px] leading-relaxed text-ink-muted">
                    Cap anchors recalibrate automatically to Lv.{selectedPiece.levelTier}.
                  </p>
                </div>
              </div>

              <div>
                <ScrollDivider label="Forge Tuning Lines" className="mb-2" />

                <div>
                  {selectedPiece.lines.map(line => {
                    const meta = TUNING_STAT_BY_KEY[line.stat]
                    const cap = tierAffixAnchor(selectedPiece.levelTier, line.stat)

                    return (
                      <div
                        key={line.id}
                        className="codex-rule-b flex flex-wrap items-center gap-3 py-3.5 last:border-b-0"
                      >
                        <div className="min-w-[185px] flex-1">
                          <CodexSelect
                            size="sm"
                            ariaLabel={`Affix stat ${line.id}`}
                            options={statSelectOptions}
                            value={line.stat}
                            onChange={nextStat =>
                              onRetuneLine(selectedPiece.slotId, line.id, nextStat as TuningStatKey)
                            }
                          />
                        </div>

                        <div className="flex items-center gap-1.5">
                          <input
                            aria-label={`Affix value ${line.id}`}
                            type="number"
                            step="0.1"
                            value={Number(line.value.toFixed(1))}
                            onChange={e => {
                              const val = Number(e.target.value)
                              onRetuneLine(
                                selectedPiece.slotId,
                                line.id,
                                line.stat,
                                Number.isFinite(val) ? val : 0,
                              )
                            }}
                            className="codex-input w-24 px-2.5 py-1.5 text-right text-[13.5px]"
                          />
                          <span className="w-4 font-data text-[12px] text-ink-subtle">
                            {meta.unit}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRetuneLine(selectedPiece.slotId, line.id, line.stat, cap)}
                          className="codex-btn-ink px-3 py-1.5 font-data text-[12px] font-medium text-gold"
                          title={`Snap to Lv.${selectedPiece.levelTier} cap (${cap}${meta.unit})`}
                        >
                          Max
                        </button>

                        {line.isFixedLine1 && (
                          <span className="rounded-[1px] border border-line-gold bg-panel-sunken px-1.5 py-0.5 font-ui text-[10px] font-semibold uppercase tracking-[0.08em] text-gold">
                            Base
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* 6th Attunement Editor */}
              <div className="rounded-[2px] border border-indigo/40 bg-indigo-wash p-5">
                <div className="flex items-center justify-between gap-3 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="text-[13px] leading-none text-indigo">
                      ❖
                    </span>
                    <span className="font-display text-[12px] font-semibold uppercase tracking-[0.12em] text-indigo">
                      6th Attunement
                    </span>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] font-medium text-ink-muted">
                    <span className="font-ui">
                      {selectedPiece.hasAttunement ? "Inlaid" : "Sealed"}
                    </span>
                    <input
                      type="checkbox"
                      aria-label="Enable Attunement"
                      checked={selectedPiece.hasAttunement}
                      onChange={e =>
                        onUpdatePiece(selectedPiece.slotId, {
                          ...selectedPiece,
                          hasAttunement: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-[#889ec4]"
                    />
                  </label>
                </div>

                {selectedPiece.hasAttunement && (
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="min-w-[185px] flex-1">
                      <CodexSelect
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

                    <div className="flex items-center gap-1.5">
                      <input
                        aria-label="Attunement value"
                        type="number"
                        step="0.1"
                        value={Number(selectedPiece.attunementValue.toFixed(1))}
                        onChange={e => {
                          const val = Number(e.target.value)
                          onUpdatePiece(selectedPiece.slotId, {
                            ...selectedPiece,
                            attunementValue: Number.isFinite(val) ? val : 0,
                          })
                        }}
                        className="codex-input w-24 px-2.5 py-1.5 text-right text-[13.5px]"
                      />
                      <span className="w-4 font-data text-[12px] text-ink-subtle">
                        {TUNING_STAT_BY_KEY[selectedPiece.attunementStat].unit}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const cap = tierAffixAnchor(
                          selectedPiece.levelTier,
                          selectedPiece.attunementStat,
                        )
                        onUpdatePiece(selectedPiece.slotId, {
                          ...selectedPiece,
                          attunementValue: cap,
                          attunementMaxAnchor: cap,
                        })
                      }}
                      className="codex-btn-ink px-3 py-1.5 font-data text-[12px] font-medium text-indigo"
                      title={`Snap to Lv.${selectedPiece.levelTier} cap`}
                    >
                      Max
                    </button>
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
