import { useMemo, useState } from "react"

import { ENEMY_BRACKETS } from "@/data/catalog"
import { INNER_WAYS } from "@/data/innerWays"
import { MYSTIC_SKILLS } from "@/data/mystics"
import { GEAR_SETS } from "@/data/sets"
import { WEAPONS } from "@/data/weapons"
import { runMonteCarloSimulation } from "@/engine/monteCarlo"
import type { BuildConfig, EnemyBracketSpec, MonteCarloSummary } from "@/engine/types"

import { FlexBar } from "./Bars"
import { MetricGlyph } from "./icons"
import { SlideOverDrawer } from "./SlideOverDrawer"

function fmt(v: number, d = 0) {
  return v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })
}

export function SimulateView({ config, enemy }: { config: BuildConfig; enemy: EnemyBracketSpec }) {
  const [runCount, setRunCount] = useState(1000)
  const [seed, setSeed] = useState(133742)
  const [drawer, setDrawer] = useState<null | "percentiles" | "caps">(null)

  const weapon = WEAPONS.find(w => w.id === config.weaponId) ?? WEAPONS[0]

  const summary: MonteCarloSummary = useMemo(
    () => runMonteCarloSimulation(config, weapon, enemy, GEAR_SETS, INNER_WAYS, WEAPONS, MYSTIC_SKILLS, runCount, seed),
    [config, weapon, enemy, runCount, seed],
  )

  const maxBinCount = useMemo(() => Math.max(1, ...summary.bins.map(b => b.count)), [summary.bins])
  const medianRatio =
    summary.maxDps > summary.minDps
      ? Math.max(0.03, Math.min(0.97, (summary.p50Dps - summary.minDps) / (summary.maxDps - summary.minDps)))
      : 0.5

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[20px] font-semibold tracking-tight text-ink">Monte Carlo Simulation</h1>
          <p className="text-[12px] text-ink-muted">
            Stochastic RNG variance across {summary.runCount.toLocaleString()} {summary.durationSec.toFixed(1)}s fights
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[1000, 5000, 10000].map(preset => (
            <button
              key={preset}
              type="button"
              onClick={() => setRunCount(preset)}
              className={`rounded-xl border px-3 py-1.5 font-data text-[12px] font-medium transition-colors ${
                runCount === preset
                  ? "border-sand/50 bg-sand-container/50 text-sand"
                  : "border-line bg-surface text-ink-muted hover:text-ink"
              }`}
            >
              {preset.toLocaleString()}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSeed(s => s + 97)}
            className="flex items-center gap-1.5 rounded-xl bg-sand px-4 py-2 text-[13px] font-semibold text-on-sand hover:opacity-90"
          >
            <span className="material-symbols-outlined text-[17px]">casino</span>
            <span>Re-roll {runCount.toLocaleString()}</span>
          </button>
        </div>
      </div>

      {/* Histogram + P5/P50/P95 Cards */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
          <div>
            <h2 className="text-[15px] font-semibold text-ink">
              DPS Distribution ({summary.runCount.toLocaleString()} runs)
            </h2>
            <p className="text-[12px] text-ink-muted">
              Spread from {fmt(summary.minDps, 0)} to {fmt(summary.maxDps, 0)} DPS
            </p>
          </div>
          <span className="font-data text-[12px] text-ink-muted">Mean {fmt(summary.meanDps, 1)}</span>
        </div>

        <div className="relative h-44 w-full rounded-xl border border-line/60 bg-surface-2/30 px-3 pt-6 pb-2">
          <FlexBar
            className="pointer-events-none absolute top-2 bottom-2 z-10 border-l-2 border-dashed border-sand/80"
            leftPct={medianRatio * 100}
          />
          <div className="pointer-events-none absolute top-1 left-1/2 z-10 -translate-x-1/2 rounded bg-sand px-1.5 py-0.5 font-data text-[10px] font-semibold text-on-sand">
            Median
          </div>

          <div className="flex h-full items-end gap-[3px]">
            {summary.bins.map(bin => {
              const hPct = Math.max(4, (bin.count / maxBinCount) * 100)
              const nearMedian = Math.abs(bin.pct - medianRatio) < 0.08
              return (
                <FlexBar
                  key={bin.id}
                  className={`flex-1 rounded-t-sm transition-all ${
                    nearMedian ? "bg-sand" : "bg-mist/55 hover:bg-sand/70"
                  }`}
                  heightPct={hPct}
                  title={`${bin.count} runs (~${fmt(bin.midpoint, 0)} DPS)`}
                />
              )
            })}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-line bg-surface-2/50 p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-rose">
              <MetricGlyph metric="abrasion" className="h-3.5 w-3.5" />
              <span>P5 · Unlucky Floor</span>
            </div>
            <div className="mt-1 font-data text-[24px] font-semibold text-ink">{fmt(summary.p5Dps, 2)}</div>
            <div className="mt-1 font-data text-[11px] text-ink-muted">
              Abrasion share {summary.outcomeShares.abrasionPct.toFixed(1)}%
            </div>
          </div>

          <div className="rounded-xl border border-sand/40 bg-sand-container/30 p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sand">
              <MetricGlyph metric="crit" className="h-3.5 w-3.5" />
              <span>P50 · Median Expected</span>
            </div>
            <div className="mt-1 font-data text-[24px] font-semibold text-ink">{fmt(summary.p50Dps, 2)}</div>
            <div className="mt-1 font-data text-[11px] text-ink-muted">
              Crit {summary.outcomeShares.critPct.toFixed(0)}% · Aff {summary.outcomeShares.affinityPct.toFixed(0)}%
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface-2/50 p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sage">
              <MetricGlyph metric="affinity" className="h-3.5 w-3.5" />
              <span>P95 · High-Roll Peak</span>
            </div>
            <div className="mt-1 font-data text-[24px] font-semibold text-ink">{fmt(summary.p95Dps, 2)}</div>
            <div className="mt-1 font-data text-[11px] text-ink-muted">
              Max Observed {fmt(summary.bestDps, 0)} DPS
            </div>
          </div>
        </div>
      </section>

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
              <div className="text-[14px] font-semibold text-ink">All Percentiles Summary</div>
              <div className="text-[12px] text-ink-muted">Best, P99, P95, P90, P75, P50, Mean & Floor</div>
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
              <div className="text-[14px] font-semibold text-ink">Caps by Breakthrough (BT17–BT25)</div>
              <div className="text-[12px] text-ink-muted">
                Solo levels, gear tiers, boss defenses & Judgement Resistance scaling
              </div>
            </div>
          </div>
          <span className="material-symbols-outlined text-[20px] text-ink-muted">chevron_right</span>
        </button>
      </div>

      <SlideOverDrawer open={drawer === "percentiles"} onClose={() => setDrawer(null)} title="Percentile Breakdown">
        <div className="space-y-2">
          {[
            ["Best Roll", summary.bestDps],
            ["P99 (1% Lucky)", summary.p99Dps],
            ["P95", summary.p95Dps],
            ["P90", summary.p90Dps],
            ["P75", summary.p75Dps],
            ["P50 (Median)", summary.p50Dps],
            ["Mean", summary.meanDps],
            ["P5 (Floor)", summary.p5Dps],
            ["Min Roll", summary.minDps],
          ].map(([label, val]) => (
            <div
              key={String(label)}
              className="flex items-center justify-between rounded-xl border border-line bg-surface-2/50 px-3.5 py-2.5"
            >
              <span className="text-[13px] font-medium text-ink">{label}</span>
              <span className="font-data text-[13px] font-semibold text-sand">{fmt(Number(val), 2)} DPS</span>
            </div>
          ))}
        </div>
      </SlideOverDrawer>

      <SlideOverDrawer
        open={drawer === "caps"}
        onClose={() => setDrawer(null)}
        title="Breakthrough Progression (BT17–BT25)"
        width="lg"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-line text-[11px] uppercase text-ink-muted">
                <th className="py-2 font-medium">Tier</th>
                <th className="py-2 text-right font-medium">Gear Lv</th>
                <th className="py-2 text-right font-medium">Def</th>
                <th className="py-2 text-right font-medium">Res (Phys/Path)</th>
                <th className="py-2 text-right font-medium">Judge Res</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60 font-data">
              {ENEMY_BRACKETS.map(b => (
                <tr key={b.id} className={b.id === enemy.id ? "bg-sand-container/30" : ""}>
                  <td className="py-2.5 font-semibold text-sand">{b.id}</td>
                  <td className="py-2.5 text-right text-ink">Lv.{b.gearTier}</td>
                  <td className="py-2.5 text-right text-ink">{b.defense}</td>
                  <td className="py-2.5 text-right text-ink-muted">
                    {b.resistancePct}% / {b.pathResistance}%
                  </td>
                  <td className="py-2.5 text-right text-rose">{b.judgementResistancePct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SlideOverDrawer>
    </div>
  )
}
