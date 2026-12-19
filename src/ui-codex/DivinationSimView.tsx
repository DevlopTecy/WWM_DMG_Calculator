import { ChevronRight, Dices, Shield, TrendingUp } from "lucide-react"
import { useMemo, useState } from "react"

import { ENEMY_BRACKETS } from "@/data/catalog"
import { INNER_WAYS } from "@/data/innerWays"
import { MYSTIC_SKILLS } from "@/data/mystics"
import { GEAR_SETS } from "@/data/sets"
import { WEAPONS } from "@/data/weapons"
import { runMonteCarloSimulation } from "@/engine/monteCarlo"
import type { BuildConfig, EnemyBracketSpec, MonteCarloSummary } from "@/engine/types"

import { CodexDrawer } from "./CodexDrawer"
import { ChopSeal, CornerFiligree, ScrollDivider } from "./Ornaments"

function fmt(v: number, d = 0) {
  return v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })
}

export function DivinationSimView({ config, enemy }: { config: BuildConfig; enemy: EnemyBracketSpec }) {
  const [runCount, setRunCount] = useState(1000)
  const [seed, setSeed] = useState(133742)
  const [drawer, setDrawer] = useState<null | "percentiles" | "caps">(null)
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  const weapon = WEAPONS.find(w => w.id === config.weaponId) ?? WEAPONS[0]

  const summary: MonteCarloSummary = useMemo(
    () => runMonteCarloSimulation(config, weapon, enemy, GEAR_SETS, INNER_WAYS, WEAPONS, MYSTIC_SKILLS, runCount, seed),
    [config, weapon, enemy, runCount, seed],
  )

  const svgGeometry = useMemo(() => {
    const W = 800
    const H = 250
    const padX = 24
    const padTop = 32
    const padBot = 34
    const innerW = W - padX * 2
    const innerH = H - padTop - padBot
    const maxCount = Math.max(1, ...summary.bins.map(b => b.count))
    const range = Math.max(1, summary.maxDps - summary.minDps)

    const points = summary.bins.map((bin, i) => {
      const x = padX + (i / Math.max(1, summary.bins.length - 1)) * innerW
      const y = padTop + innerH - (bin.count / maxCount) * innerH
      return { x, y, bin }
    })

    // Smooth cubic bezier path
    let lineD = ""
    if (points.length > 0) {
      lineD = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`
      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1]
        const curr = points[i]
        const cx = ((prev.x + curr.x) / 2).toFixed(1)
        lineD += ` C ${cx} ${prev.y.toFixed(1)}, ${cx} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`
      }
    }
    const baseLineY = padTop + innerH
    const areaD =
      points.length > 0
        ? `${lineD} L ${points[points.length - 1].x.toFixed(1)} ${baseLineY} L ${points[0].x.toFixed(1)} ${baseLineY} Z`
        : ""

    const xForDps = (val: number) => padX + Math.max(0, Math.min(1, (val - summary.minDps) / range)) * innerW

    return {
      W,
      H,
      padX,
      padTop,
      baseLineY,
      points,
      lineD,
      areaD,
      p5X: xForDps(summary.p5Dps),
      p50X: xForDps(summary.p50Dps),
      p95X: xForDps(summary.p95Dps),
    }
  }, [summary])

  const hovered = hoverIdx !== null ? svgGeometry.points[hoverIdx] : null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2.5">
            <ChopSeal text="演" tone="cinnabar" size="sm" />
            <h1 className="font-display text-[22px] font-semibold tracking-[0.1em] uppercase text-ink sm:text-[26px]">
              Imperial Divination
            </h1>
          </div>
          <p className="mt-1.5 font-ui text-[13.5px] leading-relaxed text-ink-muted">
            Monte Carlo variance across {summary.runCount.toLocaleString()} simulated {summary.durationSec.toFixed(1)}s encounters
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex border border-line-gold bg-panel p-1 rounded-[2px]">
            {[1000, 5000, 10000].map(preset => (
              <button
                key={preset}
                type="button"
                onClick={() => setRunCount(preset)}
                className={`px-3 py-1.5 font-data text-[12px] font-medium transition-colors rounded-[1px] ${
                  runCount === preset ? "bg-gold-wash text-gold border border-gold/45" : "text-ink-muted hover:text-ink"
                }`}
              >
                {preset.toLocaleString()}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setSeed(s => s + 97)}
            className="codex-btn-gold flex items-center gap-2 px-4 py-2 text-[11.5px] font-semibold"
          >
            <Dices className="h-4 w-4" />
            <span>Cast Again</span>
          </button>
        </div>
      </div>

      {/* Interactive Smooth SVG Bell Curve */}
      <section className="codex-plaque-double p-6 sm:p-7">
        <CornerFiligree size={12} />
        <div className="codex-rule-b flex flex-wrap items-baseline justify-between gap-2 pb-3.5">
          <div>
            <h2 className="font-display text-[13px] font-semibold tracking-[0.14em] uppercase text-gold">
              Damage Output Density Curve
            </h2>
            <p className="mt-0.5 font-ui text-[13.5px] leading-relaxed text-ink-muted">
              Hover across the curve to inspect specific DPS likelihood bands
            </p>
          </div>
          <div className="font-data text-[12.5px] text-ink-muted">
            {hovered ? (
              <span className="text-gold">
                ~{fmt(hovered.bin.midpoint, 0)} DPS · {hovered.bin.count} runs ({((hovered.bin.count / summary.runCount) * 100).toFixed(1)}%)
              </span>
            ) : (
              <span>
                Mean <strong className="text-ink">{fmt(summary.meanDps, 1)}</strong> DPS · Spread {fmt(summary.minDps, 0)}–{fmt(summary.maxDps, 0)}
              </span>
            )}
          </div>
        </div>

        <div className="mt-5 w-full overflow-hidden">
          <svg
            viewBox={`0 0 ${svgGeometry.W} ${svgGeometry.H}`}
            className="h-[250px] w-full select-none"
            onMouseLeave={() => setHoverIdx(null)}
          >
            <defs>
              <linearGradient id="codexCurveFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.34" />
                <stop offset="65%" stopColor="var(--indigo)" stopOpacity="0.12" />
                <stop offset="100%" stopColor="var(--indigo)" stopOpacity="0.01" />
              </linearGradient>
              <clipPath id="p5Clip">
                <rect x="0" y="0" width={svgGeometry.p5X} height={svgGeometry.H} />
              </clipPath>
              <clipPath id="p95Clip">
                <rect x={svgGeometry.p95X} y="0" width={svgGeometry.W} height={svgGeometry.H} />
              </clipPath>
            </defs>

            {/* Horizontal subtle ledger grid lines */}
            {[0.25, 0.5, 0.75].map(t => {
              const y = svgGeometry.padTop + t * (svgGeometry.baseLineY - svgGeometry.padTop)
              return (
                <line
                  key={t}
                  x1={svgGeometry.padX}
                  x2={svgGeometry.W - svgGeometry.padX}
                  y1={y}
                  y2={y}
                  stroke="var(--line)"
                  strokeDasharray="3 6"
                />
              )
            })}

            {/* Base curve area & tail highlights */}
            <path d={svgGeometry.areaD} fill="url(#codexCurveFill)" />
            <path d={svgGeometry.areaD} fill="var(--cinnabar)" fillOpacity="0.22" clipPath="url(#p5Clip)" />
            <path d={svgGeometry.areaD} fill="var(--celadon)" fillOpacity="0.22" clipPath="url(#p95Clip)" />

            {/* Stroke curve */}
            <path d={svgGeometry.lineD} fill="none" stroke="var(--gold)" strokeWidth="2.2" />

            {/* Baseline */}
            <line
              x1={svgGeometry.padX}
              x2={svgGeometry.W - svgGeometry.padX}
              y1={svgGeometry.baseLineY}
              y2={svgGeometry.baseLineY}
              stroke="var(--gold-dim)"
              strokeWidth="1"
            />

            {/* P5 / P50 / P95 Meridian markers */}
            <line
              x1={svgGeometry.p5X}
              x2={svgGeometry.p5X}
              y1={svgGeometry.padTop}
              y2={svgGeometry.baseLineY}
              stroke="var(--cinnabar)"
              strokeDasharray="3 3"
              strokeWidth="1.2"
            />
            <line
              x1={svgGeometry.p50X}
              x2={svgGeometry.p50X}
              y1={svgGeometry.padTop - 8}
              y2={svgGeometry.baseLineY}
              stroke="var(--gold-bright)"
              strokeWidth="1.6"
            />
            <line
              x1={svgGeometry.p95X}
              x2={svgGeometry.p95X}
              y1={svgGeometry.padTop}
              y2={svgGeometry.baseLineY}
              stroke="var(--celadon)"
              strokeDasharray="3 3"
              strokeWidth="1.2"
            />

            {/* Labels */}
            <text
              x={svgGeometry.p5X}
              y={svgGeometry.H - 10}
              textAnchor="middle"
              fill="var(--cinnabar)"
              fontSize="11.5"
              fontWeight="600"
              fontFamily="JetBrains Mono"
            >
              P5
            </text>
            <text
              x={svgGeometry.p50X}
              y={16}
              textAnchor="middle"
              fill="var(--gold)"
              fontSize="11.5"
              fontWeight="600"
              letterSpacing="0.06em"
              fontFamily="Manrope"
            >
              MEDIAN P50
            </text>
            <text
              x={svgGeometry.p95X}
              y={svgGeometry.H - 10}
              textAnchor="middle"
              fill="var(--celadon)"
              fontSize="11.5"
              fontWeight="600"
              fontFamily="JetBrains Mono"
            >
              P95
            </text>

            {/* Hover Crosshair */}
            {hovered && (
              <>
                <line
                  x1={hovered.x}
                  x2={hovered.x}
                  y1={svgGeometry.padTop}
                  y2={svgGeometry.baseLineY}
                  stroke="var(--ink)"
                  strokeOpacity="0.45"
                  strokeDasharray="2 3"
                />
                <circle cx={hovered.x} cy={hovered.y} r="4.5" fill="var(--gold)" stroke="var(--panel)" strokeWidth="2" />
              </>
            )}

            {/* Invisible hover hit targets */}
            {svgGeometry.points.map((pt, idx) => {
              const bandW = (svgGeometry.W - svgGeometry.padX * 2) / Math.max(1, svgGeometry.points.length)
              return (
                <rect
                  key={pt.bin.id}
                  x={pt.x - bandW / 2}
                  y={svgGeometry.padTop}
                  width={bandW}
                  height={svgGeometry.baseLineY - svgGeometry.padTop}
                  fill="transparent"
                  onMouseEnter={() => setHoverIdx(idx)}
                />
              )
            })}
          </svg>
        </div>

        {/* 3 Museum Plaque Readouts */}
        <div className="codex-rule-t mt-6 grid grid-cols-1 gap-4 pt-6 sm:grid-cols-3">
          <div className="border border-cinnabar/35 bg-cinnabar-wash p-5 rounded-[2px]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-ui text-[11.5px] font-semibold uppercase tracking-[0.06em] text-cinnabar">
                P5 · Unlucky Floor
              </span>
              <ChopSeal text="下" tone="cinnabar" size="xs" />
            </div>
            <div className="mt-2.5 font-data text-[28px] leading-tight font-semibold text-ink">{fmt(summary.p5Dps, 0)}</div>
            <div className="mt-1.5 font-data text-[12.5px] text-ink-muted">
              Glancing share {summary.outcomeShares.abrasionPct.toFixed(1)}%
            </div>
          </div>

          <div className="relative border border-gold/55 bg-gold-wash p-5 rounded-[2px]">
            <CornerFiligree size={8} />
            <div className="flex items-center justify-between gap-2">
              <span className="font-ui text-[11.5px] font-semibold uppercase tracking-[0.06em] text-gold">
                P50 · Median Expected
              </span>
              <ChopSeal text="中" tone="gold" size="xs" />
            </div>
            <div className="mt-2.5 font-data text-[28px] leading-tight font-semibold text-gold">{fmt(summary.p50Dps, 0)}</div>
            <div className="mt-1.5 font-data text-[12.5px] text-ink-muted">
              Crit {summary.outcomeShares.critPct.toFixed(0)}% · Aff {summary.outcomeShares.affinityPct.toFixed(0)}%
            </div>
          </div>

          <div className="border border-celadon/35 bg-celadon-wash p-5 rounded-[2px]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-ui text-[11.5px] font-semibold uppercase tracking-[0.06em] text-celadon">
                P95 · High-Roll Peak
              </span>
              <ChopSeal text="上" tone="celadon" size="xs" />
            </div>
            <div className="mt-2.5 font-data text-[28px] leading-tight font-semibold text-ink">{fmt(summary.p95Dps, 0)}</div>
            <div className="mt-1.5 font-data text-[12.5px] text-ink-muted">
              Peak Observed {fmt(summary.bestDps, 0)} DPS
            </div>
          </div>
        </div>
      </section>

      <ScrollDivider label="Reference Almanacs" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setDrawer("percentiles")}
          className="codex-plaque flex items-center justify-between gap-4 p-5 text-left transition-colors hover:border-gold"
        >
          <div className="flex items-center gap-4">
            <span className="codex-sprite-well flex h-10 w-10 shrink-0 items-center justify-center text-gold">
              <TrendingUp className="h-4.5 w-4.5" />
            </span>
            <div>
              <div className="font-display text-[13px] font-semibold tracking-[0.06em] uppercase text-ink">
                Full Percentile Ledger
              </div>
              <div className="mt-0.5 font-ui text-[13.5px] leading-relaxed text-ink-muted">
                Best, P99, P95, P90, P75, P50, Mean &amp; Floor
              </div>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-gold" />
        </button>

        <button
          type="button"
          onClick={() => setDrawer("caps")}
          className="codex-plaque flex items-center justify-between gap-4 p-5 text-left transition-colors hover:border-gold"
        >
          <div className="flex items-center gap-4">
            <span className="codex-sprite-well flex h-10 w-10 shrink-0 items-center justify-center text-indigo">
              <Shield className="h-4.5 w-4.5" />
            </span>
            <div>
              <div className="font-display text-[13px] font-semibold tracking-[0.06em] uppercase text-ink">
                Breakthrough Almanac (BT17–BT25)
              </div>
              <div className="mt-0.5 font-ui text-[13.5px] leading-relaxed text-ink-muted">
                Solo levels, defense &amp; resistance scaling
              </div>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-gold" />
        </button>
      </div>

      <CodexDrawer open={drawer === "percentiles"} onClose={() => setDrawer(null)} title="Percentile Breakdown" seal="率">
        <div className="space-y-3.5">
          {[
            ["Peak Roll", summary.bestDps],
            ["P99 (1% Fortune)", summary.p99Dps],
            ["P95", summary.p95Dps],
            ["P90", summary.p90Dps],
            ["P75", summary.p75Dps],
            ["P50 (Median)", summary.p50Dps],
            ["Mean", summary.meanDps],
            ["P5 (Floor)", summary.p5Dps],
            ["Lowest Roll", summary.minDps],
          ].map(([label, val]) => (
            <div key={String(label)} className="flex items-baseline text-[13.5px]">
              <span className="text-ink">{label}</span>
              <span className="codex-dotted-leader" />
              <span className="font-data font-semibold text-gold">{fmt(Number(val), 1)} DPS</span>
            </div>
          ))}
        </div>
      </CodexDrawer>

      <CodexDrawer
        open={drawer === "caps"}
        onClose={() => setDrawer(null)}
        title="Breakthrough Almanac"
        subtitle="Global (BT17–BT19) & CN Apex (BT20–BT25)"
        seal="境"
        width="lg"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <thead>
              <tr className="codex-rule-b font-ui text-[11.5px] font-semibold tracking-[0.06em] uppercase text-ink-subtle">
                <th className="py-2.5">Tier</th>
                <th className="py-2.5 text-right">Gear Lv</th>
                <th className="py-2.5 text-right">Def</th>
                <th className="py-2.5 text-right">Res (Phys/Path)</th>
                <th className="py-2.5 text-right">Judge Res</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60 font-data">
              {ENEMY_BRACKETS.map(b => (
                <tr key={b.id} className={b.id === enemy.id ? "bg-gold-wash" : ""}>
                  <td className="py-3 font-semibold text-gold">{b.id}</td>
                  <td className="py-3 text-right text-ink">Lv.{b.gearTier}</td>
                  <td className="py-3 text-right text-ink">{b.defense}</td>
                  <td className="py-3 text-right text-ink-muted">
                    {b.resistancePct}% / {b.pathResistance}%
                  </td>
                  <td className="py-3 text-right text-cinnabar">{b.judgementResistancePct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CodexDrawer>
    </div>
  )
}
