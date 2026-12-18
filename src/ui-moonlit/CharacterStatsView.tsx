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

function StatNumberCell({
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
    <div className="rounded-xl border border-line/80 bg-surface-2/45 px-3 py-2.5 transition-colors focus-within:border-sand/60 hover:border-line-strong">
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {icon && <span className="shrink-0">{icon}</span>}
          <span className="truncate text-[13px] font-medium text-ink" title={label}>
            {label}
          </span>
        </div>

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
            className={`w-24 rounded-lg border border-line bg-surface py-1.5 font-data text-[13px] font-medium text-ink transition-colors [appearance:textfield] focus:border-sand focus:outline-none sm:w-28 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${
              unit === "%" ? "pl-2.5 pr-6 text-right" : "px-2.5 text-right"
            }`}
          />
          {unit === "%" && (
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-data text-[11px] text-ink-subtle">
              %
            </span>
          )}
        </div>
      </div>

      {effValue !== undefined && effLabel && (
        <div className="mt-1 flex items-center justify-between gap-2 pl-6 font-data text-[11.5px] text-mist">
          <span className="truncate">{effLabel}:</span>
          <span className="shrink-0 font-semibold">{effValue}</span>
        </div>
      )}
    </div>
  )
}

export function CharacterStatsView({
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
    <div className="min-w-0 space-y-6">
      {/* Top Header Bar */}
      <div className="space-y-3.5 rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-[20px] font-semibold tracking-tight text-ink">Character Stats</h1>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-data text-[11px] font-semibold ${
                  isCustomMode
                    ? "border border-sand/40 bg-sand-container/60 text-sand"
                    : "border border-sage/35 bg-sage-container/60 text-sage"
                }`}
              >
                {isCustomMode ? "Custom Numbers" : "Auto from Gear"}
              </span>
            </div>
            <p className="text-[12px] text-ink-muted">
              Type your exact in-game Character Details numbers, copy from your equipped gear, or scan a screenshot
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {/* Segmented Mode Pill */}
            <div className="inline-flex rounded-full border border-line bg-surface-2 p-1">
              <button
                type="button"
                onClick={() => onToggleOverride(false)}
                className={`whitespace-nowrap rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                  !isCustomMode ? "bg-sand text-on-sand shadow-sm" : "text-ink-muted hover:text-ink"
                }`}
              >
                Auto from Gear
              </button>
              <button
                type="button"
                onClick={() => onToggleOverride(true)}
                className={`whitespace-nowrap rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                  isCustomMode ? "bg-sand text-on-sand shadow-sm" : "text-ink-muted hover:text-ink"
                }`}
              >
                Custom Numbers
              </button>
            </div>

            {/* Live DPS Pill */}
            <div className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-sand/40 bg-sand-container/40 px-3.5 py-1.5 font-data text-[12px] font-semibold text-sand">
              <span>{mainDps.toLocaleString("en-US", { maximumFractionDigits: 1 })} DPS</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-line/70 pt-3">
          <button
            type="button"
            onClick={() => onCopyGearNumbersWithPatch()}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-line-strong bg-surface-2/80 px-3 py-1.5 text-[12px] font-medium text-ink transition-colors hover:border-sand/60 hover:text-sand"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>Copy Gear Numbers</span>
          </button>

          <button
            type="button"
            onClick={onOpenScanner}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-sand/45 bg-sand-container/35 px-3 py-1.5 text-[12px] font-medium text-sand transition-colors hover:border-sand hover:bg-sand-container/60"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Scan Screenshot</span>
          </button>

          <button
            type="button"
            onClick={onResetOverride}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-line bg-surface-2/50 px-3 py-1.5 text-[12px] font-medium text-ink-muted transition-colors hover:border-rose/50 hover:text-rose"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAllPaths(prev => !prev)}
            aria-pressed={showAllPaths}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors sm:ml-auto ${
              showAllPaths
                ? "border-mist/50 bg-mist-container/60 text-mist"
                : "border-line bg-surface-2/50 text-ink-muted hover:border-line-strong hover:text-ink"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Show All 4 Element Paths</span>
          </button>
        </div>
      </div>

      {/* Mode / Attribute Hint Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface/70 px-3.5 py-2 text-[12px] text-ink-muted">
        <span>
          {isCustomMode
            ? "Custom Numbers mode active — calculator uses your direct Character Details inputs below."
            : "Auto from Gear mode — editing any stat below automatically copies your gear baseline into Custom Numbers."}
        </span>
        {config.conditions.includeAttributeConversions && (
          <span className="font-data text-[11px] text-mist">
            Attr Conversions ON (Power/Agility/Momentum add to Eff. ATK, Crit & Affinity)
          </span>
        )}
      </div>

      {/* Two-Column Stat Cards Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Card 1: Attack & Core Attributes */}
        <section className="min-w-0 rounded-2xl border border-line bg-surface p-4 sm:p-5">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Swords className="h-4 w-4 text-sand" />
              <h2 className="text-[15px] font-semibold text-ink">Attack & Core Attributes</h2>
            </div>
            <span className="font-data text-[11px] text-ink-subtle">vs {damage.enemy.id}</span>
          </div>

          <div className="space-y-2">
            <StatNumberCell
              label="Min Physical Attack"
              value={sheet.minPhysAtk}
              step="1"
              effLabel="Eff. Min Physical ATK"
              effValue={formatNum(resolved.minPhysAtk, 1)}
              icon={<StatIcon stat="minPhysAtk" className="h-4 w-4" />}
              onChange={v => applyPatch({ minPhysAtk: v })}
            />
            <StatNumberCell
              label="Max Physical Attack"
              value={sheet.maxPhysAtk}
              step="1"
              effLabel="Eff. Max Physical ATK"
              effValue={formatNum(resolved.maxPhysAtk, 1)}
              icon={<StatIcon stat="maxPhysAtk" className="h-4 w-4" />}
              onChange={v => applyPatch({ maxPhysAtk: v })}
            />
            <StatNumberCell
              label="Power"
              value={sheet.power}
              step="1"
              icon={<StatIcon stat="power" className="h-4 w-4" />}
              onChange={v => applyPatch({ power: v })}
            />
            <StatNumberCell
              label="Agility"
              value={sheet.agility}
              step="1"
              icon={<StatIcon stat="agility" className="h-4 w-4" />}
              onChange={v => applyPatch({ agility: v })}
            />
            <StatNumberCell
              label="Momentum"
              value={sheet.momentum}
              step="1"
              icon={<StatIcon stat="momentum" className="h-4 w-4" />}
              onChange={v => applyPatch({ momentum: v })}
            />
            <StatNumberCell
              label="Precision Rate"
              value={sheet.precisionRatePct}
              unit="%"
              step="0.1"
              effLabel="Effective Precision"
              effValue={`${resolved.effectivePrecisionPct.toFixed(1)}%`}
              icon={<StatIcon stat="precisionRatePct" className="h-4 w-4" />}
              onChange={v => applyPatch({ precisionRatePct: v })}
            />
            <StatNumberCell
              label="Critical Rate"
              value={sheet.critRatePct}
              unit="%"
              step="0.1"
              effLabel="Effective Critical"
              effValue={`${resolved.cappedCritPct.toFixed(1)}%`}
              icon={<StatIcon stat="critRatePct" className="h-4 w-4" />}
              onChange={v => applyPatch({ critRatePct: v })}
            />
            <StatNumberCell
              label="Direct Critical Rate"
              value={sheet.directCritRatePct}
              unit="%"
              step="0.1"
              effLabel="Final Critical"
              effValue={`${resolved.finalCritPct.toFixed(1)}%`}
              icon={<MetricGlyph metric="crit" className="h-4 w-4" />}
              onChange={v => applyPatch({ directCritRatePct: v })}
            />
            <StatNumberCell
              label="Affinity Rate"
              value={sheet.affinityRatePct}
              unit="%"
              step="0.1"
              effLabel="Effective Affinity"
              effValue={`${resolved.cappedAffinityPct.toFixed(1)}%`}
              icon={<StatIcon stat="affinityRatePct" className="h-4 w-4" />}
              onChange={v => applyPatch({ affinityRatePct: v })}
            />
            <StatNumberCell
              label="Direct Affinity Rate"
              value={sheet.directAffinityRatePct}
              unit="%"
              step="0.1"
              effLabel="Final Affinity"
              effValue={`${resolved.finalAffinityPct.toFixed(1)}%`}
              icon={<MetricGlyph metric="affinity" className="h-4 w-4" />}
              onChange={v => applyPatch({ directAffinityRatePct: v })}
            />
          </div>
        </section>

        {/* Card 2: Path & Formless Attacks & Penetration */}
        <section className="min-w-0 rounded-2xl border border-line bg-surface p-4 sm:p-5">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PathBadgeIcon pathId={primaryWeapon.path} className="h-4 w-4" />
              <h2 className="text-[15px] font-semibold text-ink">Path & Formless Attacks & Penetration</h2>
            </div>
            <span className="font-data text-[11px] text-mist">{PATH_LABELS[primaryWeapon.path]}</span>
          </div>

          <div className="space-y-3">
            {visiblePaths.map(pathId => {
              const pathLabel = PATH_LABELS[pathId]
              const isPrimary = pathId === primaryWeapon.path
              const minKey = `${pathId}MinAtk` as const
              const maxKey = `${pathId}MaxAtk` as const
              const penKey = `${pathId}Penetration` as const
              return (
                <div
                  key={pathId}
                  className={`space-y-2 rounded-xl border p-2.5 ${
                    isPrimary ? "border-mist/35 bg-mist-container/15" : "border-line/70 bg-surface-2/25"
                  }`}
                >
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-1.5">
                      <PathBadgeIcon pathId={pathId} className="h-3.5 w-3.5" />
                      <span className="text-[12px] font-semibold text-ink">{pathLabel}</span>
                    </div>
                    <span className="font-data text-[10px] uppercase tracking-wider text-ink-subtle">
                      {isPrimary ? "Primary Weapon Path" : "Off-Path"}
                    </span>
                  </div>

                  <StatNumberCell
                    label={`Min ${pathLabel} Attack`}
                    value={getPathMinAtk(pathId)}
                    step="1"
                    effLabel={isPrimary ? "Eff. Min Path ATK" : undefined}
                    effValue={isPrimary ? formatNum(resolved.minPathAtk, 1) : undefined}
                    icon={<StatIcon stat="minPathAtk" className="h-4 w-4" />}
                    onChange={v =>
                      applyPatch(
                        isPrimary ? { [minKey]: v, minPathAtk: v } : { [minKey]: v },
                      )
                    }
                  />
                  <StatNumberCell
                    label={`Max ${pathLabel} Attack`}
                    value={getPathMaxAtk(pathId)}
                    step="1"
                    effLabel={isPrimary ? "Eff. Max Path ATK" : undefined}
                    effValue={isPrimary ? formatNum(resolved.maxPathAtk, 1) : undefined}
                    icon={<StatIcon stat="maxPathAtk" className="h-4 w-4" />}
                    onChange={v =>
                      applyPatch(
                        isPrimary ? { [maxKey]: v, maxPathAtk: v } : { [maxKey]: v },
                      )
                    }
                  />
                  <StatNumberCell
                    label={`${pathLabel} Penetration`}
                    value={getPathPen(pathId)}
                    step="0.1"
                    effLabel={isPrimary ? "Eff. Path Penetration" : undefined}
                    effValue={isPrimary ? (resolved.penetration + resolved.formlessPenetration).toFixed(1) : undefined}
                    icon={<StatIcon stat="penetration" className="h-4 w-4" />}
                    onChange={v =>
                      applyPatch(
                        isPrimary ? { [penKey]: v, penetration: v } : { [penKey]: v },
                      )
                    }
                  />
                </div>
              )
            })}

            <div className="space-y-2 pt-1">
              <StatNumberCell
                label="Min Formless Attack"
                value={minFormless}
                step="1"
                effLabel="Eff. Formless ATK"
                effValue={formatNum(resolved.formlessAtk, 1)}
                icon={<StatIcon stat="formlessAtk" className="h-4 w-4" />}
                onChange={v =>
                  applyPatch({
                    minFormlessAtk: v,
                    formlessAtk: (v + maxFormless) / 2,
                  })
                }
              />
              <StatNumberCell
                label="Max Formless Attack"
                value={maxFormless}
                step="1"
                icon={<StatIcon stat="formlessAtk" className="h-4 w-4" />}
                onChange={v =>
                  applyPatch({
                    maxFormlessAtk: v,
                    formlessAtk: (minFormless + v) / 2,
                  })
                }
              />
              <StatNumberCell
                label="Physical Penetration"
                value={sheet.penetration}
                step="0.1"
                effLabel="Eff. Physical Pen"
                effValue={resolved.penetration.toFixed(1)}
                icon={<StatIcon stat="penetration" className="h-4 w-4" />}
                onChange={v => applyPatch({ penetration: v })}
              />
              <StatNumberCell
                label="Formless Penetration"
                value={sheet.formlessPenetration}
                step="0.1"
                effLabel="Eff. Formless Pen"
                effValue={resolved.formlessPenetration.toFixed(1)}
                icon={<StatIcon stat="formlessPenetration" className="h-4 w-4" />}
                onChange={v => applyPatch({ formlessPenetration: v })}
              />
            </div>
          </div>
        </section>

        {/* Card 3: Damage Multipliers */}
        <section className="min-w-0 rounded-2xl border border-line bg-surface p-4 sm:p-5">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-sand" />
              <h2 className="text-[15px] font-semibold text-ink">Damage Multipliers</h2>
            </div>
            <span className="font-data text-[11px] text-ink-subtle">
              Total ×{damage.dmgBonusMultiplier.toFixed(2)}
            </span>
          </div>

          <div className="space-y-2">
            <StatNumberCell
              label="Crit DMG Bonus"
              value={sheet.critDmgBonusPct}
              unit="%"
              step="0.5"
              effLabel="Effective Crit DMG"
              effValue={`${((damage.critMultiplier - 1) * 100).toFixed(1)}% (×${damage.critMultiplier.toFixed(2)})`}
              icon={<StatIcon stat="critDmgBonusPct" className="h-4 w-4" />}
              onChange={v => applyPatch({ critDmgBonusPct: v })}
            />
            <StatNumberCell
              label="Affinity DMG Bonus"
              value={sheet.affinityDmgBonusPct}
              unit="%"
              step="0.5"
              effLabel="Effective Affinity DMG"
              effValue={`${((damage.affinityMultiplier - 1) * 100).toFixed(1)}% (×${damage.affinityMultiplier.toFixed(2)})`}
              icon={<StatIcon stat="affinityDmgBonusPct" className="h-4 w-4" />}
              onChange={v => applyPatch({ affinityDmgBonusPct: v })}
            />
            <StatNumberCell
              label="Physical DMG Bonus"
              value={sheet.physDmgBoostPct}
              unit="%"
              step="0.1"
              icon={<StatIcon stat="minPhysAtk" className="h-4 w-4" />}
              onChange={v => applyPatch({ physDmgBoostPct: v })}
            />

            {visiblePaths.map(pathId => {
              const pathLabel = PATH_LABELS[pathId]
              const isPrimary = pathId === primaryWeapon.path
              const dmgKey = `${pathId}DmgBoostPct` as const
              return (
                <StatNumberCell
                  key={`dmg-${pathId}`}
                  label={`${pathLabel} DMG Bonus`}
                  value={getPathDmgBoost(pathId)}
                  unit="%"
                  step="0.1"
                  effLabel={isPrimary ? "Eff. Path DMG Bonus" : undefined}
                  effValue={isPrimary ? `${resolved.pathDmgBoostPct.toFixed(1)}%` : undefined}
                  icon={<PathBadgeIcon pathId={pathId} className="h-4 w-4" />}
                  onChange={v =>
                    applyPatch(
                      isPrimary ? { [dmgKey]: v, pathDmgBoostPct: v } : { [dmgKey]: v },
                    )
                  }
                />
              )
            })}

            <StatNumberCell
              label="All Martial Arts Boost"
              value={sheet.weaponDmgBoostPct}
              unit="%"
              step="0.1"
              effLabel="Eff. Martial Boost"
              effValue={`${resolved.weaponDmgBoostPct.toFixed(1)}%`}
              icon={<StatIcon stat="weaponDmgBoostPct" className="h-4 w-4" />}
              onChange={v => applyPatch({ weaponDmgBoostPct: v })}
            />
            <StatNumberCell
              label={`${primaryArchetypeLabel} / Primary Weapon Boost`}
              value={sheet.primaryWeaponDmgBoostPct}
              unit="%"
              step="0.1"
              icon={<StatIcon stat="weaponDmgBoostPct" className="h-4 w-4" />}
              onChange={v => applyPatch({ primaryWeaponDmgBoostPct: v })}
            />
            <StatNumberCell
              label="Charged Skill DMG Boost"
              value={sheet.chargedDmgBoostPct}
              unit="%"
              step="0.1"
              effLabel="Eff. Charged Boost"
              effValue={`${resolved.chargedDmgBoostPct.toFixed(1)}%`}
              icon={<StatIcon stat="chargedDmgBoostPct" className="h-4 w-4" />}
              onChange={v => applyPatch({ chargedDmgBoostPct: v })}
            />
            <StatNumberCell
              label="All Mystic Skill DMG Boost"
              value={sheet.mysticDmgBoostPct}
              unit="%"
              step="0.1"
              effLabel="Eff. Mystic Boost"
              effValue={`${resolved.mysticDmgBoostPct.toFixed(1)}%`}
              icon={<StatIcon stat="mysticDmgBoostPct" className="h-4 w-4" />}
              onChange={v => applyPatch({ mysticDmgBoostPct: v })}
            />
            <StatNumberCell
              label="Boss DMG Bonus"
              value={sheet.bossDmgBoostPct}
              unit="%"
              step="0.1"
              effLabel="Eff. Boss DMG"
              effValue={config.conditions.isBossTarget ? `${resolved.bossDmgBoostPct.toFixed(1)}%` : "Target non-boss"}
              icon={<StatIcon stat="bossDmgBoostPct" className="h-4 w-4" />}
              onChange={v => applyPatch({ bossDmgBoostPct: v })}
            />
          </div>
        </section>

        {/* Card 4: HP & Defense Sheet */}
        <section className="min-w-0 self-start rounded-2xl border border-line bg-surface p-4 sm:p-5">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-sage" />
              <h2 className="text-[15px] font-semibold text-ink">HP & Defense Sheet</h2>
            </div>
            <span className="font-data text-[11px] text-ink-subtle">Survivability</span>
          </div>

          <div className="space-y-2">
            <StatNumberCell
              label="Max HP"
              value={sheet.maxHp}
              step="100"
              icon={<Heart className="h-4 w-4 text-rose" />}
              onChange={v => applyPatch({ maxHp: v })}
            />
            <StatNumberCell
              label="Body"
              value={sheet.body}
              step="1"
              icon={<StatIcon stat="power" className="h-4 w-4" />}
              onChange={v => applyPatch({ body: v })}
            />
            <StatNumberCell
              label="Physical Defense"
              value={sheet.physicalDefense}
              step="1"
              icon={<Shield className="h-4 w-4 text-sage" />}
              onChange={v => applyPatch({ physicalDefense: v })}
            />
            <StatNumberCell
              label="Defense"
              value={sheet.defense}
              step="1"
              icon={<Shield className="h-4 w-4 text-mist" />}
              onChange={v => applyPatch({ defense: v })}
            />
          </div>
        </section>
      </div>
    </div>
  )
}
