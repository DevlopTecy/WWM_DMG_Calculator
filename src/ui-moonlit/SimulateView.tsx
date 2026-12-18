import { useMemo, useState } from "react"

import type { PathId } from "@/application/contracts"
import { formatThroughput } from "@/application/formatting"
import { selectableBreakthroughs, typedBreakthroughProfiles } from "@/application/gameData/setup"
import type { RotationSimulationBundle } from "@/calculations/rotationCalculator"
import { SimulationPercentileEditor } from "@/features/simulation/SimulationPercentileEditor"
import { simulationResultRows } from "@/features/simulation/simulationResults"
import { useCustomPercentiles } from "@/features/simulation/useCustomPercentiles"
import { useSimulationRun } from "@/features/simulation/useSimulationRun"
import { gameText } from "@/i18n"

import { FlexBar } from "./Bars"
import { SlideOverDrawer } from "./SlideOverDrawer"

function buildHistogram(dpsValues: number[], bins = 40) {
  if (dpsValues.length === 0)
    return { bars: [] as Array<{ id: string; count: number; pct: number }>, min: 0, max: 0, maxCount: 1 }
  let min = Infinity
  let max = -Infinity
  for (const val of dpsValues) {
    if (val < min) min = val
    if (val > max) max = val
  }
  const span = Math.max(1, max - min)
  const counts = Array.from({ length: bins }, () => 0)
  for (const val of dpsValues) {
    const idx = Math.min(bins - 1, Math.floor(((val - min) / span) * bins))
    counts[idx] += 1
  }
  const maxCount = Math.max(1, ...counts)
  const bars = counts.map((countVal, idx) => ({
    id: `bin-${min.toFixed(0)}-${idx}`,
    count: countVal,
    pct: (idx + 0.5) / bins,
  }))
  return { bars, min, max, maxCount }
}

export function SimulateView({
  bundle,
  bundleKey,
  rotationName,
  buildName,
  pathId,
  currentBreakthrough,
}: {
  bundle?: RotationSimulationBundle
  bundleKey?: string
  rotationName?: string
  buildName?: string
  pathId: PathId
  currentBreakthrough: string
}) {
  const [count, setCount] = useState("1000")
  const [drawer, setDrawer] = useState<null | "percentiles" | "caps">(null)
  const percentiles = useCustomPercentiles()
  const { records, progress, running, error, run, removeRecord } = useSimulationRun({
    bundle,
    bundleKey,
    rotationName,
    buildName,
  })

  const latest = records[0]
  const histogram = useMemo(() => {
    if (!latest) return undefined
    const values = latest.summary.runs.map(r => r.dps)
    return buildHistogram(values, 40)
  }, [latest])

  const p5Run = useMemo(() => {
    if (!latest || latest.summary.runs.length === 0) return undefined
    const sorted = [...latest.summary.runs].sort((a, b) => a.dps - b.dps)
    return sorted[Math.floor(sorted.length * 0.05)]
  }, [latest])

  const medianRun = latest?.summary.results.median
  const p95Run = latest?.summary.results.p95
  const medianRatio =
    histogram && medianRun && histogram.max > histogram.min
      ? Math.max(0.02, Math.min(0.98, (medianRun.dps - histogram.min) / (histogram.max - histogram.min)))
      : 0.5

  const rows = useMemo(() => {
    if (!latest) return []
    return simulationResultRows(latest.summary, percentiles.customPercentiles)
  }, [latest, percentiles.customPercentiles])

  return (
    <div className="space-y-6">
      {/* Header + Simulation Run Controls */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[20px] font-semibold tracking-tight text-ink">Monte Carlo Simulation</h1>
          <p className="text-[12px] text-ink-muted">
            Measure combat RNG variance across full rotations ({buildName ?? "Active Build"} ·{" "}
            {rotationName ?? "Active Rotation"})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["1000", "5000", "10000"] as const).map(preset => (
            <button
              key={preset}
              type="button"
              disabled={running}
              onClick={() => setCount(preset)}
              className={`rounded-xl border px-3 py-1.5 font-data text-[12px] font-medium transition-colors ${
                count === preset
                  ? "border-sand/50 bg-sand-container/50 text-sand"
                  : "border-line bg-surface text-ink-muted hover:text-ink"
              }`}
            >
              {Number(preset).toLocaleString()}
            </button>
          ))}
          <button
            type="button"
            disabled={!bundle && !running}
            onClick={() => void run(count)}
            className="flex items-center gap-1.5 rounded-xl bg-sand px-4 py-2 text-[13px] font-semibold text-on-sand transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[17px]">{running ? "stop" : "play_arrow"}</span>
            <span>
              {running ? `Stop (${progress.completed}/${progress.total})` : `Run ${Number(count).toLocaleString()}`}
            </span>
          </button>
        </div>
      </div>

      {running && (
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="flex items-center justify-between text-[12px] text-ink-muted">
            <span>Simulating stochastic combat timelines…</span>
            <span className="font-data text-sand">
              {progress.completed.toLocaleString()} / {progress.total.toLocaleString()}
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-2">
            <FlexBar
              className="h-full rounded-full bg-sand transition-all duration-150"
              widthPct={Math.min(100, (progress.completed / Math.max(1, progress.total)) * 100)}
            />
          </div>
        </div>
      )}

      {error && (
        <div
          className="rounded-xl border border-rose/40 bg-rose-container px-4 py-3 text-[13px] text-rose"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* 40-Bar Frequency Histogram + 3 Calm Percentile Tiles */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        {latest && histogram && medianRun && p95Run && p5Run ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
              <div>
                <h2 className="text-[15px] font-semibold text-ink">
                  DPS Distribution ({latest.summary.runCount.toLocaleString()} runs)
                </h2>
                <p className="text-[12px] text-ink-muted">
                  Spread from {formatThroughput(histogram.min)} to {formatThroughput(histogram.max)} DPS
                  {latest.bundleKey !== (bundleKey ?? "") && " · Stale vs latest edits"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeRecord(latest.id)}
                className="text-[12px] text-ink-subtle hover:text-rose"
              >
                Clear run
              </button>
            </div>

            {/* 40-bar Histogram */}
            <div className="relative h-44 w-full rounded-xl border border-line/60 bg-surface-2/30 px-3 pt-6 pb-2">
              {/* Vertical dashed median line */}
              <FlexBar
                className="pointer-events-none absolute top-2 bottom-2 z-10 border-l-2 border-dashed border-sand/80"
                leftPct={medianRatio * 100}
              />
              <div className="pointer-events-none absolute top-1 left-1/2 z-10 -translate-x-1/2 rounded bg-sand px-1.5 py-0.5 font-data text-[10px] font-semibold text-on-sand">
                Median
              </div>

              <div className="flex h-full items-end gap-[3px]">
                {histogram.bars.map(bin => {
                  const hPct = Math.max(4, (bin.count / histogram.maxCount) * 100)
                  const nearMedian = Math.abs(bin.pct - medianRatio) < 0.08
                  return (
                    <FlexBar
                      key={bin.id}
                      className={`flex-1 rounded-t-sm transition-all ${
                        nearMedian ? "bg-sand" : "bg-mist/55 hover:bg-sand/70"
                      }`}
                      heightPct={hPct}
                      title={`${bin.count} runs`}
                    />
                  )
                })}
              </div>
            </div>

            {/* 3 Calm Percentile Cards */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-line bg-surface-2/50 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-rose">P5 · Unlucky Floor</div>
                <div className="mt-1 font-data text-[24px] font-semibold text-ink">{formatThroughput(p5Run.dps)}</div>
                <div className="mt-1 font-data text-[11px] text-ink-muted">
                  Crit {p5Run.criticalPercentage.toFixed(0)}% · Aff {p5Run.affinityPercentage.toFixed(0)}%
                </div>
              </div>

              <div className="rounded-xl border border-sand/40 bg-sand-container/30 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-sand">
                  P50 · Median Expected
                </div>
                <div className="mt-1 font-data text-[24px] font-semibold text-ink">
                  {formatThroughput(medianRun.dps)}
                </div>
                <div className="mt-1 font-data text-[11px] text-ink-muted">
                  Crit {medianRun.criticalPercentage.toFixed(0)}% · Aff {medianRun.affinityPercentage.toFixed(0)}%
                </div>
              </div>

              <div className="rounded-xl border border-line bg-surface-2/50 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-sage">P95 · High-Roll Peak</div>
                <div className="mt-1 font-data text-[24px] font-semibold text-ink">{formatThroughput(p95Run.dps)}</div>
                <div className="mt-1 font-data text-[11px] text-ink-muted">
                  Crit {p95Run.criticalPercentage.toFixed(0)}% · Aff {p95Run.affinityPercentage.toFixed(0)}%
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="py-12 text-center">
            <span className="material-symbols-outlined text-[36px] text-sand/70">scatter_plot</span>
            <h2 className="mt-2 text-[16px] font-semibold text-ink">No simulation run yet</h2>
            <p className="mt-1 text-[13px] text-ink-muted">
              Click <strong>Run 1,000</strong> above to compute RNG spread, floor/ceiling percentiles, and crit
              distribution.
            </p>
          </div>
        )}
      </section>

      {/* 2 Layers Drawers */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => setDrawer("percentiles")}
          className="flex w-full items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4 text-left transition-colors hover:border-line-strong hover:bg-surface-2/40"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sand-container text-sand">
              <span className="material-symbols-outlined text-[20px]">leaderboard</span>
            </div>
            <div>
              <div className="text-[14px] font-semibold text-ink">All Percentiles & Custom Markers</div>
              <div className="text-[12px] text-ink-muted">
                Best, P99, P95, P90, P75, P50 + add custom percentile targets
              </div>
            </div>
          </div>
          <span className="material-symbols-outlined text-[20px] text-ink-muted">chevron_right</span>
        </button>

        <button
          type="button"
          onClick={() => setDrawer("caps")}
          className="flex w-full items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4 text-left transition-colors hover:border-line-strong hover:bg-surface-2/40"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-mist-container text-mist">
              <span className="material-symbols-outlined text-[20px]">shield_moon</span>
            </div>
            <div>
              <div className="text-[14px] font-semibold text-ink">Caps by Breakthrough (BT18–BT25)</div>
              <div className="text-[12px] text-ink-muted">
                Solo levels, gear tiers, boss defenses & attribute scaling across breakthroughs
              </div>
            </div>
          </div>
          <span className="material-symbols-outlined text-[20px] text-ink-muted">chevron_right</span>
        </button>
      </div>

      {/* Drawers */}
      <SlideOverDrawer
        open={drawer === "percentiles"}
        onClose={() => setDrawer(null)}
        title="All Percentiles & History"
        subtitle={`Path: ${pathId}`}
        width="lg"
      >
        <div className="space-y-5">
          <SimulationPercentileEditor disabled={running} editor={percentiles} />

          {rows.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-line text-[11px] uppercase text-ink-muted">
                    <th className="py-2 font-medium">Bucket</th>
                    <th className="py-2 text-right font-medium">DPS</th>
                    <th className="py-2 text-right font-medium">Crit %</th>
                    <th className="py-2 text-right font-medium">Affinity %</th>
                    <th className="py-2 text-right font-medium">Abrasion %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/60 font-data">
                  {rows.map(row => (
                    <tr key={row.label}>
                      <td className="py-2 font-hero font-semibold text-ink">{row.label}</td>
                      <td className="py-2 text-right text-sand">{formatThroughput(row.result.dps)}</td>
                      <td className="py-2 text-right text-ink">{row.result.criticalPercentage.toFixed(1)}%</td>
                      <td className="py-2 text-right text-mist">{row.result.affinityPercentage.toFixed(1)}%</td>
                      <td className="py-2 text-right text-rose">{row.result.abrasionPercentage.toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-[13px] text-ink-muted">
              Run a simulation first to inspect the full percentile breakdown.
            </p>
          )}
        </div>
      </SlideOverDrawer>

      <SlideOverDrawer
        open={drawer === "caps"}
        onClose={() => setDrawer(null)}
        title="Breakthrough Progression & Caps"
        subtitle="Global & CN profiles (BT18–BT25)"
        width="lg"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-line text-[11px] uppercase text-ink-muted">
                <th className="py-2 font-medium">Tier</th>
                <th className="py-2 font-medium">Target</th>
                <th className="py-2 text-right font-medium">Solo Lv</th>
                <th className="py-2 text-right font-medium">Gear Lv</th>
                <th className="py-2 text-right font-medium">Talent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60 font-data">
              {selectableBreakthroughs.map(bt => {
                const prof = typedBreakthroughProfiles[bt]
                if (!prof) return null
                const active = bt === currentBreakthrough
                return (
                  <tr key={bt} className={active ? "bg-sand-container/30" : ""}>
                    <td className="py-2.5 font-semibold text-sand">BT{bt}</td>
                    <td className="py-2.5 font-hero text-ink">{gameText(prof.name)}</td>
                    <td className="py-2.5 text-right text-ink">{prof.soloLevel}</td>
                    <td className="py-2.5 text-right text-ink">{prof.gearTier}</td>
                    <td className="py-2.5 text-right text-ink-muted">Rank {prof.martialArtTalentRank}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </SlideOverDrawer>
    </div>
  )
}
