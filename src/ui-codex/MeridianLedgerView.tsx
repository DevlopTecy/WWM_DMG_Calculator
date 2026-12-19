import { Camera, Copy, Heart, Layers, RotateCcw, Shield, Sparkles, Swords } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"

import { PATH_LABELS } from "@/data/catalog"
import { WEAPONS } from "@/data/weapons"
import { buildOverrideFromResolved } from "@/engine/formulas"
import type {
  BuildConfig,
  DamageResult,
  DirectStatOverrides,
  PathId,
  WeaponArchetype,
} from "@/engine/types"

import { MetricGlyph, PathBadgeIcon, StatIcon } from "./icons"
import { ChopSeal, CornerFiligree, ScrollDivider } from "./Ornaments"

const PATH_ORDER: PathId[] = ["bellstrike", "stonesplit", "silkbind", "bamboocut"]

const ARCHETYPE_LABELS: Record<WeaponArchetype, string> = {
  sword: "Sword",
  spear: "Spear",
  twinblades: "Twinblades",
  ropeDart: "Rope Dart",
  moBlade: "Mo Blade",
  fan: "Fan",
  umbrella: "Umbrella",
  hengdao: "Hengdao",
  gauntlets: "Gauntlets",
  staff: "Staff",
  drum: "Drum",
}

function formatNum(value: number, digits = 0): string {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

function LedgerRow({
  label,
  value,
  unit,
  effLabel,
  effValue,
  icon,
  onChange,
  step = "0.1",
}: {
  label: string
  value: number
  unit?: "%" | ""
  effLabel?: string
  effValue?: string
  icon?: ReactNode
  onChange: (nextValue: number) => void
  step?: string
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const displayValue = draft !== null ? draft : Number.isFinite(value) ? String(value) : "0"

  return (
    <div className="min-w-0 border-b border-line/45 py-2 last:border-b-0">
      <div className="flex min-w-0 items-baseline gap-1">
        {icon && (
          <span className="mr-1 shrink-0 self-center" aria-hidden="true">
            {icon}
          </span>
        )}
        <label
          title={label}
          className="min-w-0 shrink truncate text-[12.5px] font-medium text-ink sm:text-[13px]"
        >
          {label}
        </label>

        <span className="codex-dotted-leader" aria-hidden="true" />

        <div className="relative shrink-0">
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step={step}
            aria-label={label}
            value={displayValue}
            onFocus={() => setDraft(Number.isFinite(value) ? String(value) : "0")}
            onChange={e => {
              const raw = e.target.value
              setDraft(raw)
              if (raw.trim() === "") {
                onChange(0)
                return
              }
              const parsed = Number(raw)
              if (Number.isFinite(parsed)) {
                onChange(Math.max(0, parsed))
              }
            }}
            onBlur={() => setDraft(null)}
            className={`codex-input w-[78px] py-0.5 text-right text-[12.5px] font-medium sm:w-[92px] sm:text-[13px] ${
              unit === "%" ? "pl-1.5 pr-4" : "px-1.5"
            }`}
          />
          {unit === "%" && (
            <span className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 font-data text-[10.5px] text-ink-subtle">
              %
            </span>
          )}
        </div>
      </div>

      {effValue !== undefined && effLabel && (
        <div
          className={`mt-0.5 flex min-w-0 items-center justify-between gap-2 font-data text-[10.5px] leading-tight text-celadon ${
            icon ? "pl-5" : ""
          }`}
        >
          <span className="truncate opacity-85">{effLabel}:</span>
          <span className="shrink-0 font-semibold">{effValue}</span>
        </div>
      )}
    </div>
  )
}

export function MeridianLedgerView({
  config,
  damage,
  mainDps,
  onToggleOverride,
  onUpdateOverride,
  onCopyGearNumbersWithPatch,
  onResetOverride,
  onOpenScanner,
}: {
  config: BuildConfig
  damage: DamageResult
  mainDps: number
  onToggleOverride: (enabled: boolean) => void
  onUpdateOverride: (patch: Partial<DirectStatOverrides>) => void
  onCopyGearNumbersWithPatch: (patch?: Partial<DirectStatOverrides>) => void
  onResetOverride: () => void
  onOpenScanner: () => void
}) {
  const [showAllPaths, setShowAllPaths] = useState(false)

  const primaryWeapon = useMemo(
    () => WEAPONS.find(w => w.id === config.weaponId) ?? WEAPONS[0],
    [config.weaponId],
  )
  const resolved = damage.resolved
  const isCustomMode = config.directOverride.enabled

  const autoBaseline = useMemo(
    () =>
      buildOverrideFromResolved(
        resolved,
        primaryWeapon,
        config.directOverride,
        config.conditions,
      ),
    [resolved, primaryWeapon, config.directOverride, config.conditions],
  )

  const sheet = isCustomMode ? config.directOverride : autoBaseline

  const applyPatch = (patch: Partial<DirectStatOverrides>) => {
    if (!isCustomMode) {
      onCopyGearNumbersWithPatch(patch)
    } else {
      onUpdateOverride(patch)
    }
  }

  const getPathMinAtk = (pathId: PathId): number => {
    const key = `${pathId}MinAtk` as const
    const val = sheet[key]
    if (val > 0) return val
    return pathId === primaryWeapon.path ? sheet.minPathAtk : 0
  }

  const getPathMaxAtk = (pathId: PathId): number => {
    const key = `${pathId}MaxAtk` as const
    const val = sheet[key]
    if (val > 0) return val
    return pathId === primaryWeapon.path ? sheet.maxPathAtk : 0
  }

  const getPathPen = (pathId: PathId): number => {
    const key = `${pathId}Penetration` as const
    const val = sheet[key]
    if (val > 0) return val
    return pathId === primaryWeapon.path ? sheet.penetration : 0
  }

  const getPathDmgBoost = (pathId: PathId): number => {
    const key = `${pathId}DmgBoostPct` as const
    const val = sheet[key]
    if (val > 0) return val
    return pathId === primaryWeapon.path ? sheet.pathDmgBoostPct : 0
  }

  const visiblePaths: PathId[] = showAllPaths
    ? [primaryWeapon.path, ...PATH_ORDER.filter(p => p !== primaryWeapon.path)]
    : [primaryWeapon.path]

  const minFormless = sheet.minFormlessAtk ?? sheet.formlessAtk
  const maxFormless = sheet.maxFormlessAtk ?? sheet.formlessAtk
  const primaryArchetypeLabel = ARCHETYPE_LABELS[primaryWeapon.archetype] ?? "Primary Weapon"

  return (
    <div className="codex-reveal min-w-0 space-y-5">
      {/* Compact Header Plaque */}
      <header className="codex-plaque-double min-w-0 p-4 sm:p-5">
        <CornerFiligree size={10} />

        <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <ChopSeal text="脉" tone={isCustomMode ? "gold" : "celadon"} size="sm" />
              <h1 className="font-display text-[20px] font-semibold tracking-[0.1em] uppercase text-ink sm:text-[24px]">
                Meridian Ledger
              </h1>
              <span
                className={`inline-flex items-center rounded-[2px] border px-2 py-0.5 font-display text-[9.5px] font-semibold tracking-[0.12em] uppercase ${
                  isCustomMode
                    ? "border-gold/50 bg-gold-wash text-gold"
                    : "border-celadon/45 bg-celadon-wash text-celadon"
                }`}
              >
                {isCustomMode ? "Custom Numbers" : "Auto from Gear"}
              </span>
            </div>
            <p className="mt-1 font-editorial text-[14px] italic text-ink-muted sm:text-[15px]">
              Inscribe exact Character Details figures, copy equipped gear baselines, or import a stats sheet
            </p>
          </div>

          <div className="flex min-w-0 shrink-0 flex-wrap items-center gap-2">
            {/* Segmented Mode Toggle */}
            <div
              role="group"
              aria-label="Stats source mode"
              className="inline-flex rounded-[2px] border border-line-gold bg-panel-sunken p-0.5"
            >
              <button
                type="button"
                onClick={() => onToggleOverride(false)}
                aria-pressed={!isCustomMode}
                className={`whitespace-nowrap rounded-[1px] px-2.5 py-1 font-display text-[10px] font-semibold tracking-[0.08em] uppercase transition-colors ${
                  !isCustomMode
                    ? "bg-celadon text-on-celadon"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                Auto from Gear
              </button>
              <button
                type="button"
                onClick={() => onToggleOverride(true)}
                aria-pressed={isCustomMode}
                className={`whitespace-nowrap rounded-[1px] px-2.5 py-1 font-display text-[10px] font-semibold tracking-[0.08em] uppercase transition-colors ${
                  isCustomMode
                    ? "bg-gold text-on-gold"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                Custom Numbers
              </button>
            </div>

            {/* Live DPS Brass Counter */}
            <div className="inline-flex items-baseline gap-1.5 whitespace-nowrap rounded-[2px] border border-gold/55 bg-gold-wash px-3 py-1">
              <span className="font-display text-[9px] font-semibold tracking-[0.16em] uppercase text-ink-subtle">
                DPS
              </span>
              <span className="font-data text-[13.5px] font-semibold text-gold">
                {mainDps.toLocaleString("en-US", { maximumFractionDigits: 1 })}
              </span>
            </div>
          </div>
        </div>

        {/* Utility Action Strip */}
        <div className="codex-rule-t mt-3.5 flex flex-wrap items-center gap-2 pt-3">
          <button
            type="button"
            onClick={() => onCopyGearNumbersWithPatch()}
            className="codex-btn-ink inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1.5 text-[11.5px] font-medium"
          >
            <Copy className="h-3.5 w-3.5 text-gold" />
            <span>Copy Gear Numbers</span>
          </button>

          <button
            type="button"
            onClick={onOpenScanner}
            className="codex-btn-seal inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1.5 text-[11.5px] font-medium"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Scan Stats Sheet</span>
          </button>

          <button
            type="button"
            onClick={onResetOverride}
            className="codex-btn-ink inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1.5 text-[11.5px] font-medium text-ink-muted hover:border-cinnabar/70 hover:text-cinnabar"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAllPaths(prev => !prev)}
            aria-pressed={showAllPaths}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[2px] border px-2.5 py-1.5 text-[11.5px] font-medium transition-colors sm:ml-auto ${
              showAllPaths
                ? "border-celadon/60 bg-celadon-wash text-celadon"
                : "border-line-gold bg-panel-raised text-ink-muted hover:border-gold hover:text-gold"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Show All 4 Paths</span>
          </button>
        </div>
      </header>

      {/* Scholar's Annotation Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-y border-line/75 bg-panel-sunken/45 px-3 py-1.5 text-[12px] text-ink-muted">
        <span className="font-editorial text-[13.5px] italic">
          {isCustomMode
            ? "Custom Numbers active — damage calculations read your direct Character Details entries below."
            : "Auto from Gear active — altering any entry below copies your gear baseline into Custom Numbers."}
        </span>
        {config.conditions.includeAttributeConversions && (
          <span className="font-data text-[10.5px] text-celadon">
            Attr Conversions ON · Power/Agility/Momentum feed Eff. values
          </span>
        )}
      </div>

      <ScrollDivider label="天机谱 · Meridian Folio" />

      {/* 2-Column Ruled Ledger Grid */}
      <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2">
        {/* Section I: Core Combat & Attributes */}
        <section className="codex-plaque min-w-0 p-4 sm:p-5">
          <CornerFiligree size={9} />
          <div className="codex-rule-b mb-2 flex items-center justify-between gap-2 pb-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <Swords className="h-4 w-4 shrink-0 text-gold" />
              <h2 className="truncate font-display text-[12px] font-semibold tracking-[0.12em] uppercase text-gold sm:text-[12.5px]">
                I. Core Combat &amp; Attributes
              </h2>
            </div>
            <span className="shrink-0 font-data text-[10.5px] text-ink-subtle">
              vs {damage.enemy.id}
            </span>
          </div>

          <div className="min-w-0">
            <LedgerRow
              label="Min Physical Attack"
              value={sheet.minPhysAtk}
              step="1"
              effLabel="Eff. Min Physical ATK"
              effValue={formatNum(resolved.minPhysAtk, 1)}
              icon={<StatIcon stat="minPhysAtk" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ minPhysAtk: v })}
            />
            <LedgerRow
              label="Max Physical Attack"
              value={sheet.maxPhysAtk}
              step="1"
              effLabel="Eff. Max Physical ATK"
              effValue={formatNum(resolved.maxPhysAtk, 1)}
              icon={<StatIcon stat="maxPhysAtk" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ maxPhysAtk: v })}
            />
            <LedgerRow
              label="Power"
              value={sheet.power}
              step="1"
              icon={<StatIcon stat="power" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ power: v })}
            />
            <LedgerRow
              label="Agility"
              value={sheet.agility}
              step="1"
              icon={<StatIcon stat="agility" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ agility: v })}
            />
            <LedgerRow
              label="Momentum"
              value={sheet.momentum}
              step="1"
              icon={<StatIcon stat="momentum" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ momentum: v })}
            />
            <LedgerRow
              label="Precision Rate"
              value={sheet.precisionRatePct}
              unit="%"
              step="0.1"
              effLabel="Effective Precision"
              effValue={`${resolved.effectivePrecisionPct.toFixed(1)}%`}
              icon={<StatIcon stat="precisionRatePct" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ precisionRatePct: v })}
            />
            <LedgerRow
              label="Critical Rate"
              value={sheet.critRatePct}
              unit="%"
              step="0.1"
              effLabel="Effective Critical"
              effValue={`${resolved.cappedCritPct.toFixed(1)}%`}
              icon={<StatIcon stat="critRatePct" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ critRatePct: v })}
            />
            <LedgerRow
              label="Direct Critical Rate"
              value={sheet.directCritRatePct}
              unit="%"
              step="0.1"
              effLabel="Final Critical"
              effValue={`${resolved.finalCritPct.toFixed(1)}%`}
              icon={<MetricGlyph metric="crit" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ directCritRatePct: v })}
            />
            <LedgerRow
              label="Affinity Rate"
              value={sheet.affinityRatePct}
              unit="%"
              step="0.1"
              effLabel="Effective Affinity"
              effValue={`${resolved.cappedAffinityPct.toFixed(1)}%`}
              icon={<StatIcon stat="affinityRatePct" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ affinityRatePct: v })}
            />
            <LedgerRow
              label="Direct Affinity Rate"
              value={sheet.directAffinityRatePct}
              unit="%"
              step="0.1"
              effLabel="Final Affinity"
              effValue={`${resolved.finalAffinityPct.toFixed(1)}%`}
              icon={<MetricGlyph metric="affinity" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ directAffinityRatePct: v })}
            />
          </div>
        </section>

        {/* Section II: Element Paths & Penetration */}
        <section className="codex-plaque min-w-0 p-4 sm:p-5">
          <CornerFiligree size={9} />
          <div className="codex-rule-b mb-2.5 flex items-center justify-between gap-2 pb-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <PathBadgeIcon pathId={primaryWeapon.path} className="h-4 w-4 shrink-0" />
              <h2 className="truncate font-display text-[12px] font-semibold tracking-[0.12em] uppercase text-gold sm:text-[12.5px]">
                II. Element Paths &amp; Penetration
              </h2>
            </div>
            <span className="shrink-0 font-data text-[10.5px] text-celadon">
              {PATH_LABELS[primaryWeapon.path]}
            </span>
          </div>

          <div className="min-w-0 space-y-3">
            {visiblePaths.map(pathId => {
              const pathLabel = PATH_LABELS[pathId]
              const isPrimary = pathId === primaryWeapon.path
              const minKey = `${pathId}MinAtk` as const
              const maxKey = `${pathId}MaxAtk` as const
              const penKey = `${pathId}Penetration` as const

              return (
                <div
                  key={pathId}
                  className={`min-w-0 py-1.5 pl-3 pr-2 ${
                    isPrimary
                      ? "border-l-2 border-gold/65 bg-panel-sunken/40"
                      : "border-l border-line bg-panel-sunken/15"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2 border-b border-line/50 pb-1">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <PathBadgeIcon pathId={pathId} className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate font-display text-[10.5px] font-semibold tracking-[0.1em] uppercase text-ink">
                        {pathLabel}
                      </span>
                    </div>
                    <span className="shrink-0 font-data text-[9.5px] tracking-[0.1em] uppercase text-ink-subtle">
                      {isPrimary ? "Primary Path" : "Off-Path"}
                    </span>
                  </div>

                  <LedgerRow
                    label={`Min ${pathLabel} Attack`}
                    value={getPathMinAtk(pathId)}
                    step="1"
                    effLabel={isPrimary ? "Eff. Min Path ATK" : undefined}
                    effValue={isPrimary ? formatNum(resolved.minPathAtk, 1) : undefined}
                    icon={<StatIcon stat="minPathAtk" className="h-3.5 w-3.5" />}
                    onChange={v =>
                      applyPatch(
                        isPrimary ? { [minKey]: v, minPathAtk: v } : { [minKey]: v },
                      )
                    }
                  />
                  <LedgerRow
                    label={`Max ${pathLabel} Attack`}
                    value={getPathMaxAtk(pathId)}
                    step="1"
                    effLabel={isPrimary ? "Eff. Max Path ATK" : undefined}
                    effValue={isPrimary ? formatNum(resolved.maxPathAtk, 1) : undefined}
                    icon={<StatIcon stat="maxPathAtk" className="h-3.5 w-3.5" />}
                    onChange={v =>
                      applyPatch(
                        isPrimary ? { [maxKey]: v, maxPathAtk: v } : { [maxKey]: v },
                      )
                    }
                  />
                  <LedgerRow
                    label={`${pathLabel} Penetration`}
                    value={getPathPen(pathId)}
                    step="0.1"
                    effLabel={isPrimary ? "Eff. Path Penetration" : undefined}
                    effValue={
                      isPrimary
                        ? (resolved.penetration + resolved.formlessPenetration).toFixed(1)
                        : undefined
                    }
                    icon={<StatIcon stat="penetration" className="h-3.5 w-3.5" />}
                    onChange={v =>
                      applyPatch(
                        isPrimary ? { [penKey]: v, penetration: v } : { [penKey]: v },
                      )
                    }
                  />
                </div>
              )
            })}

            <div className="min-w-0 border-t border-line/70 pt-1">
              <LedgerRow
                label="Min Formless Attack"
                value={minFormless}
                step="1"
                effLabel="Eff. Formless ATK"
                effValue={formatNum(resolved.formlessAtk, 1)}
                icon={<StatIcon stat="formlessAtk" className="h-3.5 w-3.5" />}
                onChange={v =>
                  applyPatch({
                    minFormlessAtk: v,
                    formlessAtk: (v + maxFormless) / 2,
                  })
                }
              />
              <LedgerRow
                label="Max Formless Attack"
                value={maxFormless}
                step="1"
                icon={<StatIcon stat="formlessAtk" className="h-3.5 w-3.5" />}
                onChange={v =>
                  applyPatch({
                    maxFormlessAtk: v,
                    formlessAtk: (minFormless + v) / 2,
                  })
                }
              />
              <LedgerRow
                label="Physical Penetration"
                value={sheet.penetration}
                step="0.1"
                effLabel="Eff. Physical Pen"
                effValue={resolved.penetration.toFixed(1)}
                icon={<StatIcon stat="penetration" className="h-3.5 w-3.5" />}
                onChange={v => applyPatch({ penetration: v })}
              />
              <LedgerRow
                label="Formless Penetration"
                value={sheet.formlessPenetration}
                step="0.1"
                effLabel="Eff. Formless Pen"
                effValue={resolved.formlessPenetration.toFixed(1)}
                icon={<StatIcon stat="formlessPenetration" className="h-3.5 w-3.5" />}
                onChange={v => applyPatch({ formlessPenetration: v })}
              />
            </div>
          </div>
        </section>

        {/* Section III: Damage Multipliers */}
        <section className="codex-plaque min-w-0 p-4 sm:p-5">
          <CornerFiligree size={9} />
          <div className="codex-rule-b mb-2 flex items-center justify-between gap-2 pb-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-gold" />
              <h2 className="truncate font-display text-[12px] font-semibold tracking-[0.12em] uppercase text-gold sm:text-[12.5px]">
                III. Damage Multipliers
              </h2>
            </div>
            <span className="shrink-0 font-data text-[10.5px] text-ink-subtle">
              Total ×{damage.dmgBonusMultiplier.toFixed(2)}
            </span>
          </div>

          <div className="min-w-0">
            <LedgerRow
              label="Crit DMG Bonus"
              value={sheet.critDmgBonusPct}
              unit="%"
              step="0.5"
              effLabel="Effective Crit DMG"
              effValue={`${((damage.critMultiplier - 1) * 100).toFixed(1)}% (×${damage.critMultiplier.toFixed(2)})`}
              icon={<StatIcon stat="critDmgBonusPct" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ critDmgBonusPct: v })}
            />
            <LedgerRow
              label="Affinity DMG Bonus"
              value={sheet.affinityDmgBonusPct}
              unit="%"
              step="0.5"
              effLabel="Effective Affinity DMG"
              effValue={`${((damage.affinityMultiplier - 1) * 100).toFixed(1)}% (×${damage.affinityMultiplier.toFixed(2)})`}
              icon={<StatIcon stat="affinityDmgBonusPct" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ affinityDmgBonusPct: v })}
            />
            <LedgerRow
              label="Physical DMG Bonus"
              value={sheet.physDmgBoostPct}
              unit="%"
              step="0.1"
              icon={<StatIcon stat="minPhysAtk" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ physDmgBoostPct: v })}
            />

            {visiblePaths.map(pathId => {
              const pathLabel = PATH_LABELS[pathId]
              const isPrimary = pathId === primaryWeapon.path
              const dmgKey = `${pathId}DmgBoostPct` as const
              return (
                <LedgerRow
                  key={`dmg-${pathId}`}
                  label={`${pathLabel} DMG Bonus`}
                  value={getPathDmgBoost(pathId)}
                  unit="%"
                  step="0.1"
                  effLabel={isPrimary ? "Eff. Path DMG Bonus" : undefined}
                  effValue={isPrimary ? `${resolved.pathDmgBoostPct.toFixed(1)}%` : undefined}
                  icon={<PathBadgeIcon pathId={pathId} className="h-3.5 w-3.5" />}
                  onChange={v =>
                    applyPatch(
                      isPrimary ? { [dmgKey]: v, pathDmgBoostPct: v } : { [dmgKey]: v },
                    )
                  }
                />
              )
            })}

            <LedgerRow
              label="All Martial Arts Boost"
              value={sheet.weaponDmgBoostPct}
              unit="%"
              step="0.1"
              effLabel="Eff. Martial Boost"
              effValue={`${resolved.weaponDmgBoostPct.toFixed(1)}%`}
              icon={<StatIcon stat="weaponDmgBoostPct" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ weaponDmgBoostPct: v })}
            />
            <LedgerRow
              label={`${primaryArchetypeLabel} DMG Boost`}
              value={sheet.primaryWeaponDmgBoostPct}
              unit="%"
              step="0.1"
              icon={<StatIcon stat="weaponDmgBoostPct" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ primaryWeaponDmgBoostPct: v })}
            />
            <LedgerRow
              label="Charged Skill DMG Boost"
              value={sheet.chargedDmgBoostPct}
              unit="%"
              step="0.1"
              effLabel="Eff. Charged Boost"
              effValue={`${resolved.chargedDmgBoostPct.toFixed(1)}%`}
              icon={<StatIcon stat="chargedDmgBoostPct" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ chargedDmgBoostPct: v })}
            />
            <LedgerRow
              label="All Mystic Skill DMG Boost"
              value={sheet.mysticDmgBoostPct}
              unit="%"
              step="0.1"
              effLabel="Eff. Mystic Boost"
              effValue={`${resolved.mysticDmgBoostPct.toFixed(1)}%`}
              icon={<StatIcon stat="mysticDmgBoostPct" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ mysticDmgBoostPct: v })}
            />
            <LedgerRow
              label="Boss DMG Bonus"
              value={sheet.bossDmgBoostPct}
              unit="%"
              step="0.1"
              effLabel="Eff. Boss DMG"
              effValue={
                config.conditions.isBossTarget
                  ? `${resolved.bossDmgBoostPct.toFixed(1)}%`
                  : "Target non-boss"
              }
              icon={<StatIcon stat="bossDmgBoostPct" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ bossDmgBoostPct: v })}
            />
          </div>
        </section>

        {/* Section IV: Vitality & Defense Almanac */}
        <section className="codex-plaque min-w-0 self-start p-4 sm:p-5">
          <CornerFiligree size={9} />
          <div className="codex-rule-b mb-2 flex items-center justify-between gap-2 pb-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <Shield className="h-4 w-4 shrink-0 text-celadon" />
              <h2 className="truncate font-display text-[12px] font-semibold tracking-[0.12em] uppercase text-gold sm:text-[12.5px]">
                IV. Vitality &amp; Defense Almanac
              </h2>
            </div>
            <span className="shrink-0 font-editorial text-[12.5px] italic text-ink-subtle">
              Survivability
            </span>
          </div>

          <div className="min-w-0">
            <LedgerRow
              label="Max HP"
              value={sheet.maxHp}
              step="100"
              icon={<Heart className="h-3.5 w-3.5 text-cinnabar" />}
              onChange={v => applyPatch({ maxHp: v })}
            />
            <LedgerRow
              label="Body"
              value={sheet.body}
              step="1"
              icon={<StatIcon stat="power" className="h-3.5 w-3.5" />}
              onChange={v => applyPatch({ body: v })}
            />
            <LedgerRow
              label="Physical Defense"
              value={sheet.physicalDefense}
              step="1"
              icon={<Shield className="h-3.5 w-3.5 text-celadon" />}
              onChange={v => applyPatch({ physicalDefense: v })}
            />
            <LedgerRow
              label="Defense"
              value={sheet.defense}
              step="1"
              icon={<Shield className="h-3.5 w-3.5 text-indigo" />}
              onChange={v => applyPatch({ defense: v })}
            />
          </div>
        </section>
      </div>
    </div>
  )
}
