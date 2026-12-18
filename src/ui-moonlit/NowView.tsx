import { useMemo, useState } from "react"

import type { CalculatorSettings, CharacterState, PathId, SetupSelections } from "@/application/contracts"
import { formatNumber, formatThroughput } from "@/application/formatting"
import { martialArtDefinitions } from "@/application/gameData/martialArts"
import { typedPathDefinitions } from "@/application/gameData/paths"
import {
  breakthroughProfile,
  selectableBreakthroughs,
  typedArmorSetDefinitions,
  typedDivinecraftDefinitions,
  typedWeaponSetDefinitions,
} from "@/application/gameData/setup"
import { mainAttributeForWeapons } from "@/calculations/effectiveStats"
import type { MeasurementContext } from "@/calculations/rotationCalculationBundle"
import type { RotationMetrics } from "@/calculations/rotationMetrics"
import type { RotationRecord } from "@/calculations/rotationTimeline"
import { DIRECT_CRIT_RATE_CAP } from "@/calculations/statCaps"
import { useBuildSuggestions } from "@/features/build/useBuildSuggestions"
import { StatsTab } from "@/features/character/StatsTab"
import { resolveBuildInventory, type BuildEntry, type GearItem } from "@/gear"
import { gameText } from "@/i18n"

import { FlexBar } from "./Bars"
import { setIconUrl, weaponIconUrl } from "./icons"
import { SlideOverDrawer } from "./SlideOverDrawer"

function pct(value: number) {
  return `${(value * 100).toFixed(1)}%`
}

function ratingForRatio(ratio: number | undefined): { grade: string; label: string; strokePct: number } {
  if (ratio === undefined || !Number.isFinite(ratio)) {
    return { grade: "A", label: "Baseline active", strokePct: 0.78 }
  }
  if (ratio >= 0.98) return { grade: "S+", label: "Near-peak graduation", strokePct: Math.min(1, ratio) }
  if (ratio >= 0.9) return { grade: "S", label: "Strong endgame readiness", strokePct: ratio }
  if (ratio >= 0.78) return { grade: "A", label: "Solid progression", strokePct: ratio }
  return { grade: "B", label: "Room to optimize", strokePct: Math.max(0.18, ratio) }
}

type DrawerKind = null | "advice" | "loadout" | "conditions" | "stats" | "builds"

export function NowView({
  character,
  metrics,
  graduationDps,
  pathId,
  settings,
  activeBuild,
  activeBuildDisplayName,
  activeRotationDisplayName,
  availableBuilds,
  onSelectBuild,
  activeGear,
  measurement,
  activeRotation,
  setupSelections,
  onBreakthroughChange,
  onJumpToGear,
  statsTabProps,
}: {
  character: CharacterState
  metrics: RotationMetrics | undefined
  graduationDps: number | undefined
  pathId: PathId
  settings: CalculatorSettings
  activeBuild: BuildEntry | undefined
  activeBuildDisplayName: string
  activeRotationDisplayName: string
  availableBuilds: BuildEntry[]
  onSelectBuild: (id: string) => void
  activeGear: GearItem[]
  measurement: MeasurementContext
  activeRotation: RotationRecord | undefined
  setupSelections: SetupSelections
  onBreakthroughChange: (breakthrough: string) => void
  onJumpToGear: () => void
  statsTabProps: React.ComponentProps<typeof StatsTab>
}) {
  const [drawer, setDrawer] = useState<DrawerKind>(null)

  const suggestions = useBuildSuggestions(activeBuild, activeGear, measurement, activeRotation)

  const dps = metrics?.dps ?? 0
  const hps = metrics?.hps ?? 0
  const graduationRatio = graduationDps && graduationDps > 0 ? dps / graduationDps : undefined
  const rating = ratingForRatio(graduationRatio)

  const derived = character.derivedStats
  const precisionRaw = derived.uncappedPrecision ?? derived.effectivePrecision
  const critRaw = derived.uncappedCrit ?? derived.effectiveCrit
  const affinityRaw = derived.uncappedAffinity ?? derived.effectiveAffinity
  const directCritOverflow = Math.max(0, character.stats.directCrit - DIRECT_CRIT_RATE_CAP)
  const precisionOverflow = Math.max(0, precisionRaw - 1)

  const mainAttr = mainAttributeForWeapons(settings.weapons) ?? "physical"
  const mainStatValue =
    mainAttr === "bellstrike"
      ? derived.effectiveMaxBellstrike
      : mainAttr === "stonesplit"
        ? derived.effectiveMaxStonesplit
        : mainAttr === "silkbind"
          ? derived.effectiveMaxSilkbind
          : derived.effectiveMaxBamboocut

  const topPriority = metrics?.statPriority?.[0]
  const topSuggestion = suggestions.result?.items?.[0]?.options?.[0]

  const btProfile = breakthroughProfile(settings)
  const pathDef = typedPathDefinitions[pathId]

  // One-line human insight synthesized from real math outputs
  const insightLine = useMemo(() => {
    if (!metrics) return "Preparing your combat calculation…"
    if (precisionOverflow > 0.015) {
      return `Your Precision is ${pct(precisionOverflow)} above cap — shifting those points frees DPS cleanly.`
    }
    if (directCritOverflow > 0.01) {
      return `Direct Crit is ${pct(directCritOverflow)} above the 20.0% cap; swap excess Crit for Attribute or Max Attack.`
    }
    if (topSuggestion) {
      return `Swapping or retuning 1 affix yields +${(topSuggestion.gain * 100).toFixed(2)}% DPS (${formatThroughput(dps * topSuggestion.gain)} DPS).`
    }
    if (topPriority) {
      return `${topPriority.label} is your highest value stat (+${formatThroughput(topPriority.dpsDifference)} DPS per roll).`
    }
    return `Measured across ${activeRotationDisplayName} against Lv.${btProfile.soloLevel} ${gameText(btProfile.name)}.`
  }, [
    metrics,
    precisionOverflow,
    directCritOverflow,
    topSuggestion,
    topPriority,
    dps,
    activeRotationDisplayName,
    btProfile,
  ])

  // Tune-up readiness checks from real active state
  const tuneSteps = useMemo(() => {
    const resolvedInv = activeBuild
      ? resolveBuildInventory(activeBuild, activeGear, settings.weapons, btProfile.gearTier)
      : { items: [], equipped: {} }
    const equippedCount = Object.keys(resolvedInv.equipped).length
    const activeInnerWays = character.buildSetup.innerWays.filter(r => r.innerWay && r.innerWay !== "none").length
    const hasOvercap = precisionOverflow > 0.02 || directCritOverflow > 0.01
    return [
      { label: `${martialArtDefinitions[settings.weapons[0]].name} + Offhand`, ok: true, tone: "sand" as const },
      { label: `${equippedCount}/8 Gear Slots`, ok: equippedCount >= 8, tone: "sage" as const },
      { label: `${activeInnerWays}/4 Inner Ways`, ok: activeInnerWays >= 4, tone: "mist" as const },
      {
        label: hasOvercap ? "Overcap Warning" : "Caps Clean",
        ok: !hasOvercap,
        tone: hasOvercap ? ("rose" as const) : ("sage" as const),
      },
    ]
  }, [
    settings.weapons,
    activeBuild,
    activeGear,
    btProfile.gearTier,
    character.buildSetup.innerWays,
    precisionOverflow,
    directCritOverflow,
  ])

  // SVG Lantern Ring geometry
  const ringR = 56
  const ringC = 2 * Math.PI * ringR
  const ringOffset = ringC * (1 - Math.max(0.05, Math.min(1, rating.strokePct)))

  // Active setup labels for layer summary
  const weaponSetSummary = Object.entries(character.buildSetup.weaponSets)
    .filter(([, tier]) => tier > 0)
    .map(([id, tier]) => ({ id, tier, name: typedWeaponSetDefinitions[id]?.name ?? id }))
  const armorSetSummary = Object.entries(character.buildSetup.armorSets)
    .filter(([, tier]) => tier > 0)
    .map(([id, tier]) => ({ id, tier, name: typedArmorSetDefinitions[id]?.name ?? id }))

  const statRows = [
    {
      label: "Precision",
      subtitle: "Accuracy vs deflect/abrasion",
      effective: derived.effectivePrecision,
      uncapped: precisionRaw,
      cap: 1.0,
      capLabel: "100.0%",
      display: pct(derived.effectivePrecision),
      barPct: Math.min(100, derived.effectivePrecision * 100),
      wastePct: precisionOverflow > 0.005 ? Math.min(18, precisionOverflow * 100) : 0,
      tone: "bg-sage",
    },
    {
      label: "Critical Hit",
      subtitle: `Direct Crit cap 20% (${pct(character.stats.directCrit)})`,
      effective: derived.finalCrit,
      uncapped: critRaw + Math.max(0, character.stats.directCrit),
      cap: 1.0,
      capLabel: "80–100%",
      display: pct(derived.finalCrit),
      barPct: Math.min(100, derived.finalCrit * 100),
      wastePct: directCritOverflow > 0.005 ? Math.min(18, directCritOverflow * 100) : 0,
      tone: "bg-sand",
    },
    {
      label: "Affinity",
      subtitle: "Flat bonus-hit conversion",
      effective: derived.finalAffinity,
      uncapped: affinityRaw,
      cap: 1.0,
      capLabel: "100.0%",
      display: pct(derived.finalAffinity),
      barPct: Math.min(100, derived.finalAffinity * 100),
      wastePct: Math.max(0, affinityRaw - 1) > 0.005 ? Math.min(16, (affinityRaw - 1) * 100) : 0,
      tone: "bg-mist",
    },
    {
      label: "Attack Power",
      subtitle: `Max Phys ${Math.round(derived.effectiveMaxPhys).toLocaleString()} · ${mainAttr.toUpperCase()} ${Math.round(mainStatValue).toLocaleString()}`,
      effective: derived.effectiveMaxPhys,
      uncapped: derived.effectiveMaxPhys,
      cap: 4000,
      capLabel: "Scaling",
      display: Math.round(derived.effectiveMaxPhys).toLocaleString(),
      barPct: Math.min(100, (derived.effectiveMaxPhys / 3200) * 100),
      wastePct: 0,
      tone: "bg-sand/80",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Top Status Strip: Build Switcher + Breakthrough Pill + Weapons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDrawer("builds")}
            className="flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[13px] font-medium text-ink transition-colors hover:border-sand/50"
          >
            <span className="h-2 w-2 rounded-full bg-sand" />
            <span>{activeBuildDisplayName}</span>
            <span className="material-symbols-outlined text-[16px] text-ink-muted">swap_horiz</span>
          </button>

          <span className="hidden items-center gap-1.5 rounded-full border border-line bg-surface-2/70 px-3 py-1.5 text-[12px] text-ink-muted sm:inline-flex">
            <span className="material-symbols-outlined text-[15px] text-mist">timeline</span>
            {activeRotationDisplayName}
          </span>
        </div>

        {/* Breakthrough BT18–BT25 Quick Selector */}
        <div className="flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1">
          <span className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">Cap</span>
          <select
            aria-label="Breakthrough Tier"
            value={settings.breakthrough}
            onChange={event => onBreakthroughChange(event.target.value)}
            className="bg-transparent pr-1 font-data text-[12px] font-semibold text-sand focus:outline-none"
          >
            {selectableBreakthroughs.map(bt => (
              <option key={bt} value={bt} className="bg-surface text-ink">
                BT{bt} (Solo Lv.{breakthroughProfile({ ...settings, breakthrough: bt }).soloLevel})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Hero Lantern Card */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-8">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
            {/* Lantern SVG Ring */}
            <div className="relative flex h-[132px] w-[132px] shrink-0 items-center justify-center">
              <svg viewBox="0 0 132 132" className="h-full w-full -rotate-90">
                <circle
                  cx="66"
                  cy="66"
                  r={ringR}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  className="text-surface-2"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={ringR}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={ringC}
                  strokeDashoffset={ringOffset}
                  className="lantern-halo text-sand transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-hero text-[28px] font-bold leading-none text-sand">{rating.grade}</span>
                <span className="mt-1 font-data text-[11px] text-ink-muted">
                  {graduationRatio ? `${Math.round(graduationRatio * 100)}% Cap` : "Active"}
                </span>
              </div>
            </div>

            {/* Hero DPS Readout */}
            <div className="text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                  Expected Rotation Output
                </span>
                {hps > 0 && (
                  <span className="rounded-full bg-sage-container px-2 py-0.5 font-data text-[11px] font-medium text-sage">
                    +{formatThroughput(hps)} HPS
                  </span>
                )}
              </div>

              <div className="mt-1 flex items-baseline justify-center gap-2.5 sm:justify-start">
                <h1 className="font-data text-[36px] font-semibold tracking-tight text-ink tabular-nums sm:text-[46px]">
                  {metrics ? formatThroughput(dps) : "—"}
                </h1>
                <span className="text-[14px] font-medium text-ink-muted">DPS</span>
              </div>

              <p className="mt-2 max-w-[460px] text-[13px] leading-relaxed text-ink-muted">{insightLine}</p>
            </div>
          </div>

          {/* Weapons Pair Visual + Graduation Reference */}
          <div className="flex w-full shrink-0 flex-row items-center justify-between gap-3 rounded-xl border border-line bg-surface-2/60 p-3.5 sm:w-auto sm:flex-col sm:items-end sm:justify-center">
            <div className="flex items-center gap-2">
              {settings.weapons.map(wId => {
                const icon = weaponIconUrl(wId)
                return (
                  <div
                    key={wId}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-[#1b1f26] p-1"
                    title={gameText(martialArtDefinitions[wId].name)}
                  >
                    {icon ? (
                      <img
                        src={icon}
                        alt={gameText(martialArtDefinitions[wId].name)}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="material-symbols-outlined text-[18px] text-ink-muted">swords</span>
                    )}
                  </div>
                )
              })}
            </div>
            <div className="text-right">
              <div className="text-[11px] text-ink-subtle">Graduation Ref</div>
              <div className="font-data text-[13px] font-medium text-ink">
                {graduationDps ? `${formatThroughput(graduationDps)} DPS` : rating.label}
              </div>
            </div>
          </div>
        </div>

        {/* 4-Step Tune-up Strip */}
        <div className="mt-6 grid grid-cols-2 gap-2 border-t border-line pt-4 sm:grid-cols-4">
          {tuneSteps.map(step => (
            <div key={step.label} className="flex items-center gap-2 rounded-lg bg-surface-2/50 px-2.5 py-1.5">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  step.tone === "sand"
                    ? "bg-sand"
                    : step.tone === "sage"
                      ? "bg-sage"
                      : step.tone === "mist"
                        ? "bg-mist"
                        : "bg-rose"
                }`}
              />
              <span className="truncate text-[12px] font-medium text-ink-muted">{step.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Next Best Move Card */}
      <section className="rounded-2xl border border-sand/30 bg-sand-container/35 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-sand">lightbulb</span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-sand">Next Best Move</span>
            </div>
            <h2 className="mt-1 text-[16px] font-semibold text-ink">
              {topSuggestion
                ? `Retune or replace affix to ${topSuggestion.to}`
                : topPriority
                  ? `Prioritize ${gameText(topPriority.label)} on next upgrade`
                  : "Scan build inventory & priorities"}
            </h2>
            <p className="mt-1 text-[13px] text-ink-muted">
              {topSuggestion
                ? `Measured upgrade: +${(topSuggestion.gain * 100).toFixed(2)}% DPS across ${activeRotationDisplayName}.`
                : topPriority
                  ? `Top max-roll stat gain: +${formatThroughput(topPriority.dpsDifference)} DPS (+${formatNumber(topPriority.increase)}%).`
                  : "Run WBM's multi-affix advisor to find exact gear & retune wins."}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                if (!suggestions.result && !suggestions.busy) suggestions.run()
                setDrawer("advice")
              }}
              className="rounded-xl bg-sand px-4 py-2 text-[13px] font-semibold text-on-sand transition-opacity hover:opacity-90"
            >
              Show me how
            </button>
            <button
              type="button"
              onClick={onJumpToGear}
              className="rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-[13px] font-medium text-ink transition-colors hover:border-sand/50"
            >
              Open Gear Lab
            </button>
          </div>
        </div>
      </section>

      {/* "Your stats, in plain words" */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 pb-4">
          <div>
            <h2 className="text-[16px] font-semibold text-ink">Your stats, in plain words</h2>
            <p className="text-[12px] text-ink-muted">Hatched bars highlight stats overflowing above combat caps</p>
          </div>
          <button
            type="button"
            onClick={() => setDrawer("stats")}
            className="rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-[12px] font-medium text-ink transition-colors hover:border-sand/50 hover:text-sand"
          >
            All stats & overrides
          </button>
        </div>

        <div className="space-y-4">
          {statRows.map(row => (
            <div key={row.label} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[14px] font-medium text-ink">{row.label}</span>
                  <span className="ml-2 hidden text-[12px] text-ink-subtle sm:inline">{row.subtitle}</span>
                </div>
                <div className="flex shrink-0 items-baseline gap-2 font-data">
                  <span className="text-[15px] font-semibold text-ink">{row.display}</span>
                  <span className="text-[11px] text-ink-subtle">/ {row.capLabel}</span>
                </div>
              </div>
              <div className="relative flex h-2.5 w-full overflow-hidden rounded-full bg-surface-2">
                <FlexBar
                  className={`h-full transition-all duration-500 ${row.tone}`}
                  widthPct={Math.max(4, row.barPct - row.wastePct)}
                />
                {row.wastePct > 0 && (
                  <FlexBar
                    className="calm-hatch h-full border-l border-rose/60"
                    widthPct={row.wastePct}
                    title="Wasted stats above cap"
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Hit Outcome Strip */}
        <div className="mt-5 grid grid-cols-2 gap-2 border-t border-line pt-4 sm:grid-cols-4">
          <div className="rounded-xl bg-surface-2/60 px-3 py-2">
            <div className="text-[11px] text-ink-subtle">Abrasion</div>
            <div className="font-data text-[14px] font-medium text-rose">{pct(derived.abrasionRate)}</div>
          </div>
          <div className="rounded-xl bg-surface-2/60 px-3 py-2">
            <div className="text-[11px] text-ink-subtle">Normal</div>
            <div className="font-data text-[14px] font-medium text-ink">{pct(derived.normalRate)}</div>
          </div>
          <div className="rounded-xl bg-surface-2/60 px-3 py-2">
            <div className="text-[11px] text-ink-subtle">Critical</div>
            <div className="font-data text-[14px] font-medium text-sand">{pct(derived.critRate)}</div>
          </div>
          <div className="rounded-xl bg-surface-2/60 px-3 py-2">
            <div className="text-[11px] text-ink-subtle">Affinity</div>
            <div className="font-data text-[14px] font-medium text-mist">{pct(derived.affinityRate)}</div>
          </div>
        </div>
      </section>

      {/* 3 Calm Layers Drawers */}
      <section className="space-y-2.5">
        <div className="px-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">Build Layers</div>

        {/* Layer 1: Loadout, Sets & Inner Ways */}
        <button
          type="button"
          onClick={() => setDrawer("loadout")}
          className="flex w-full items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4 text-left transition-colors hover:border-line-strong hover:bg-surface-2/40"
        >
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sand-container text-sand">
              {weaponSetSummary[0] && setIconUrl(weaponSetSummary[0].id) ? (
                <img src={setIconUrl(weaponSetSummary[0].id)} alt="" className="h-7 w-7 object-contain" />
              ) : (
                <span className="material-symbols-outlined text-[20px]">auto_stories</span>
              )}
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-ink">Loadout, Sets & Inner Ways</div>
              <div className="truncate text-[12px] text-ink-muted">
                {[...weaponSetSummary, ...armorSetSummary].map(s => `${gameText(s.name)} ${s.tier}/4`).join(" · ") ||
                  "4 Inner Ways, Divinecraft, Script & Food"}
              </div>
            </div>
          </div>
          <span className="material-symbols-outlined text-[20px] text-ink-muted">chevron_right</span>
        </button>

        {/* Layer 2: Conditions, Target Enemy & Debuffs */}
        <button
          type="button"
          onClick={() => setDrawer("conditions")}
          className="flex w-full items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4 text-left transition-colors hover:border-line-strong hover:bg-surface-2/40"
        >
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mist-container text-mist">
              <span className="material-symbols-outlined text-[20px]">target</span>
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-ink">Target Enemy, Breakthrough & Buffs</div>
              <div className="truncate text-[12px] text-ink-muted">
                BT{settings.breakthrough} · Lv.{btProfile.soloLevel} Boss · {settings.ping}ms ping · Divinecraft:{" "}
                {gameText(
                  typedDivinecraftDefinitions[setupSelections.divinecraft]?.name ?? setupSelections.divinecraft,
                )}
              </div>
            </div>
          </div>
          <span className="material-symbols-outlined text-[20px] text-ink-muted">chevron_right</span>
        </button>

        {/* Layer 3: Full Stat Sheet & Priorities */}
        <button
          type="button"
          onClick={() => setDrawer("stats")}
          className="flex w-full items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4 text-left transition-colors hover:border-line-strong hover:bg-surface-2/40"
        >
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage-container text-sage">
              <span className="material-symbols-outlined text-[20px]">analytics</span>
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-ink">Full Character Sheet & Stat Priorities</div>
              <div className="truncate text-[12px] text-ink-muted">
                Edit raw stats, attunements, inner ways, and view ranked DPS gains per max roll
              </div>
            </div>
          </div>
          <span className="material-symbols-outlined text-[20px] text-ink-muted">chevron_right</span>
        </button>
      </section>

      {/* DRAWERS */}
      <SlideOverDrawer
        open={drawer === "builds"}
        onClose={() => setDrawer(null)}
        title="Switch Build Preset"
        subtitle={gameText(pathDef.name)}
      >
        <div className="space-y-2">
          {availableBuilds.map(entry => {
            const active = entry.id === activeBuild?.id
            const label = entry.isDefault ? gameText(entry.name) : entry.name || "Unnamed Build"
            const isGraduated = pathDef.graduated.includes(entry.presetId ?? "")
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  onSelectBuild(entry.id)
                  setDrawer(null)
                }}
                className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? "border-sand/50 bg-sand-container/35"
                    : "border-line bg-surface-2/50 hover:border-line-strong"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] font-semibold text-ink">{label}</span>
                    {isGraduated && (
                      <span className="rounded bg-sand/20 px-1.5 py-0.5 font-data text-[10px] font-semibold text-sand">
                        GRADUATED
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[12px] text-ink-muted">
                    {entry.isDefault ? "Curated WBM preset" : "Custom saved build"}
                  </div>
                </div>
                {active && <span className="material-symbols-outlined text-[20px] text-sand">check_circle</span>}
              </button>
            )
          })}
        </div>
      </SlideOverDrawer>

      <SlideOverDrawer
        open={drawer === "advice"}
        onClose={() => setDrawer(null)}
        title="How to Improve DPS"
        subtitle={`Stat & affix gains measured for ${activeBuildDisplayName}`}
        width="lg"
      >
        <div className="space-y-6">
          {/* Stat Priority */}
          <div>
            <h3 className="text-[12px] font-semibold uppercase tracking-wider text-ink-muted">
              Top Stat Priorities (Per Max Roll)
            </h3>
            <div className="mt-2.5 space-y-2">
              {(metrics?.statPriority ?? []).slice(0, 8).map(row => (
                <div
                  key={row.label}
                  className="flex items-center justify-between rounded-xl border border-line bg-surface-2/50 px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-[13px] font-medium text-ink">{gameText(row.label)}</div>
                    {row.maxRoll !== undefined && (
                      <div className="text-[11px] text-ink-subtle">+{formatNumber(row.maxRoll)} max roll</div>
                    )}
                  </div>
                  <div className="text-right font-data">
                    <div className="text-[13px] font-semibold text-sage">
                      +{formatThroughput(row.dpsDifference)} DPS
                    </div>
                    <div className="text-[11px] text-ink-muted">+{formatNumber(row.increase)}%</div>
                  </div>
                </div>
              ))}
              {(metrics?.statPriority?.length ?? 0) === 0 && (
                <p className="text-[13px] text-ink-muted">Priorities are computing…</p>
              )}
            </div>
          </div>

          {/* Attunement Priority */}
          {(metrics?.attunementPriority?.length ?? 0) > 0 && (
            <div>
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-ink-muted">Top 6th Attunements</h3>
              <div className="mt-2.5 space-y-2">
                {metrics!.attunementPriority.slice(0, 5).map(row => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between rounded-xl border border-line bg-surface-2/50 px-3.5 py-2"
                  >
                    <span className="text-[13px] text-ink">{gameText(row.label)}</span>
                    <span className="font-data text-[13px] font-medium text-sand">+{formatNumber(row.increase)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Gear Retune & Affix Advisor */}
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-ink-muted">
                Smart Affix & Gear Suggestions
              </h3>
              <button
                type="button"
                disabled={suggestions.busy}
                onClick={suggestions.run}
                className="rounded-lg border border-sand/40 bg-sand-container/50 px-3 py-1 text-[12px] font-medium text-sand hover:bg-sand-container disabled:opacity-50"
              >
                {suggestions.busy ? "Scanning..." : "Refresh Scan"}
              </button>
            </div>
            {suggestions.result && suggestions.result.items.length > 0 ? (
              <div className="mt-2.5 space-y-2">
                {suggestions.result.items.slice(0, 6).map(item => {
                  const opt = item.options[0]
                  if (!opt) return null
                  return (
                    <div
                      key={`${item.itemId}-${item.position}`}
                      className="rounded-xl border border-line bg-surface-2/60 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-semibold text-ink">
                          {opt.from} → <span className="text-sage">{opt.to}</span>
                        </span>
                        <span className="font-data text-[13px] font-semibold text-sage">
                          +{(opt.gain * 100).toFixed(2)}% DPS
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-ink-muted">
                        Action: {opt.action === "retune" ? "Retune existing affix" : "New gear roll"} · Open Gear Lab to
                        edit
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="mt-2 text-[13px] text-ink-muted">
                {suggestions.busy
                  ? "Scanning optimal affix permutations across your build…"
                  : "Click Refresh Scan or switch to the Gear tab to inspect piece-by-piece upgrades."}
              </p>
            )}
          </div>
        </div>
      </SlideOverDrawer>

      {/* Full WBM StatsTab Drawer for Complete Control (Loadout / Conditions / All Stats) */}
      <SlideOverDrawer
        open={drawer === "loadout" || drawer === "conditions" || drawer === "stats"}
        onClose={() => setDrawer(null)}
        title={
          drawer === "loadout"
            ? "Loadout, Sets & Inner Ways"
            : drawer === "conditions"
              ? "Target Enemy, Breakthrough & Buffs"
              : "Full Character Sheet & Stat Priorities"
        }
        subtitle={`Verified WBM Sheet · ${activeBuildDisplayName}`}
        width="xl"
      >
        <StatsTab {...statsTabProps} />
      </SlideOverDrawer>
    </div>
  )
}
