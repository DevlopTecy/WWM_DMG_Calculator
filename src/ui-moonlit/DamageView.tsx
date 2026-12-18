import { useState } from "react"

import type { PathId } from "@/application/contracts"
import { formatNumber, formatThroughput, skillDisplayName } from "@/application/formatting"
import { allSkillDefinitions, effectDefinitions } from "@/application/gameData/skills"
import type { RotationMetrics } from "@/calculations/rotationMetrics"
import { BreakdownTab } from "@/features/analysis/BreakdownTab"
import { gameText } from "@/i18n"

import { FlexBar } from "./Bars"
import { SlideOverDrawer } from "./SlideOverDrawer"

type DamageSubTab = "sources" | "timeline" | "order"

const sandRamps = ["bg-sand", "bg-sand/70", "bg-sand/45", "bg-sand/25"] as const
const dotColors = ["bg-sand", "bg-sand/70", "bg-sand/45", "bg-sand/25"] as const

export function DamageView({
  metrics,
  pathId,
  activeRotationDisplayName,
  rotationEditorElement,
}: {
  metrics: RotationMetrics | undefined
  pathId: PathId
  activeRotationDisplayName: string
  rotationEditorElement: React.ReactNode
}) {
  const [subTab, setSubTab] = useState<DamageSubTab>("sources")
  const [multipliersOpen, setMultipliersOpen] = useState(false)

  const categories = metrics?.breakdown.categories ?? []
  const topCategories = categories.slice(0, 4)
  const topSkills = [...(metrics?.breakdown.skills ?? [])].sort((a, b) => b.damage - a.damage)
  const casts = [...(metrics?.breakdown.casts ?? [])].sort((a, b) => b.damage - a.damage)
  const buffCoverage = metrics?.breakdown.buffCoverage ?? []
  const debuffCoverage = metrics?.breakdown.debuffCoverage ?? []
  const damageTypes = metrics?.breakdown.damageTypes ?? []

  return (
    <div className="space-y-6">
      {/* Segmented Control */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold tracking-tight text-ink">Damage Breakdown</h1>
          <p className="text-[12px] text-ink-muted">
            Rotation: <span className="text-ink">{activeRotationDisplayName}</span> ·{" "}
            {metrics ? `${formatThroughput(metrics.totalDamage)} total damage` : "Calculating…"}
          </p>
        </div>

        <div className="inline-flex rounded-full border border-line bg-surface p-1">
          {(
            [
              { id: "sources", label: "Sources" },
              { id: "timeline", label: "Timeline" },
              { id: "order", label: "Order" },
            ] as const
          ).map(tab => {
            const active = subTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${
                  active ? "bg-sand text-on-sand shadow-sm" : "text-ink-muted hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* SOURCES SUB-VIEW */}
      {subTab === "sources" && (
        <div className="space-y-5">
          {/* 16px Stacked Sand-Ramp Composition Bar */}
          <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[15px] font-semibold text-ink">Where your DPS comes from</h2>
                <p className="text-[12px] text-ink-muted">Top damage categories over full rotation</p>
              </div>
              <button
                type="button"
                onClick={() => setMultipliersOpen(true)}
                className="rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-[12px] font-medium text-ink transition-colors hover:border-sand/50 hover:text-sand"
              >
                Multipliers & Buffs
              </button>
            </div>

            {/* 16px Stacked Bar */}
            <div className="mt-5 flex h-4 w-full overflow-hidden rounded-full bg-surface-2">
              {topCategories.length > 0 ? (
                topCategories.map((cat, idx) => (
                  <FlexBar
                    key={cat.id}
                    className={`h-full transition-all duration-500 ${sandRamps[idx] ?? "bg-mist/40"}`}
                    widthPct={Math.max(2, cat.percentage)}
                    title={`${gameText(cat.name)}: ${cat.percentage.toFixed(1)}%`}
                  />
                ))
              ) : (
                <div className="h-full w-full bg-surface-3" />
              )}
            </div>

            {/* Inline Legend */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {topCategories.map((cat, idx) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-surface-2/60 px-3 py-2"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotColors[idx] ?? "bg-mist"}`} />
                    <span className="truncate text-[12px] font-medium text-ink">{gameText(cat.name)}</span>
                  </div>
                  <span className="font-data text-[12px] font-semibold text-ink-muted">
                    {cat.percentage.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Top Skills Ranked */}
          <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between pb-3">
              <h2 className="text-[15px] font-semibold text-ink">Top Skills</h2>
              <span className="font-data text-[12px] text-ink-muted">{topSkills.length} active</span>
            </div>

            <div className="divide-y divide-line/70">
              {topSkills.slice(0, 12).map(skill => {
                const name = skillDisplayName(allSkillDefinitions[skill.id], skill.name, skill.id)
                return (
                  <div
                    key={`${skill.id}-${skill.skillBreakdownCategory ?? ""}`}
                    className="py-3.5 first:pt-1 last:pb-1"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate text-[14px] font-semibold text-ink">{name}</div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 font-data text-[11px] text-ink-muted">
                          <span>{skill.hits} hits</span>
                          <span>·</span>
                          <span className="text-sand">{formatNumber(skill.criticalRate)}% Crit</span>
                          <span>·</span>
                          <span className="text-mist">{formatNumber(skill.affinityRate)}% Aff</span>
                        </div>
                      </div>
                      <div className="shrink-0 text-right font-data">
                        <div className="text-[14px] font-semibold text-ink">{formatThroughput(skill.damage)}</div>
                        <div className="text-[11px] text-sand">{skill.percentage.toFixed(1)}%</div>
                      </div>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                      <FlexBar
                        className="h-full rounded-full bg-sand/75 transition-all duration-500"
                        widthPct={Math.min(100, Math.max(2, skill.percentage))}
                      />
                    </div>
                  </div>
                )
              })}
              {topSkills.length === 0 && (
                <p className="py-6 text-center text-[13px] text-ink-muted">No skill breakdown calculated yet.</p>
              )}
            </div>
          </section>
        </div>
      )}

      {/* TIMELINE SUB-VIEW (Full Interactive WBM Rotation Editor) */}
      {subTab === "timeline" && (
        <section className="moonlit-embedded-host rounded-2xl border border-line bg-surface p-3 sm:p-5">
          {rotationEditorElement}
        </section>
      )}

      {/* ORDER SUB-VIEW (Cast-by-Cast Breakdown) */}
      {subTab === "order" && (
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between pb-4">
            <div>
              <h2 className="text-[15px] font-semibold text-ink">Cast-by-Cast Contribution</h2>
              <p className="text-[12px] text-ink-muted">Average cast duration, vitality efficiency, and share</p>
            </div>
            <button
              type="button"
              onClick={() => setSubTab("timeline")}
              className="rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-[12px] font-medium text-ink hover:border-sand/50"
            >
              Edit Sequence
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-line text-[11px] uppercase tracking-wider text-ink-muted">
                  <th className="py-2 pr-3 font-medium">Skill</th>
                  <th className="px-3 py-2 text-right font-medium">Casts</th>
                  <th className="px-3 py-2 text-right font-medium">Avg Time</th>
                  <th className="px-3 py-2 text-right font-medium">Avg DPS</th>
                  <th className="px-3 py-2 text-right font-medium">Total</th>
                  <th className="py-2 pl-3 text-right font-medium">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60 font-data">
                {casts.map(row => (
                  <tr key={row.id} className="hover:bg-surface-2/40">
                    <td className="py-2.5 pr-3 font-hero font-medium text-ink">
                      {allSkillDefinitions[row.skillId]
                        ? gameText(allSkillDefinitions[row.skillId].name)
                        : skillDisplayName(row.skillId, row.name)}
                    </td>
                    <td className="px-3 py-2.5 text-right text-ink-muted">{row.casts.toFixed(1)}</td>
                    <td className="px-3 py-2.5 text-right text-ink-muted">{row.averageCastTime.toFixed(2)}s</td>
                    <td className="px-3 py-2.5 text-right text-ink">
                      {row.averageDps ? formatThroughput(row.averageDps) : "—"}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-ink">{formatThroughput(row.damage)}</td>
                    <td className="py-2.5 pl-3 text-right text-sand">{row.percentage.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Multipliers & Uptime Drawer */}
      <SlideOverDrawer
        open={multipliersOpen}
        onClose={() => setMultipliersOpen(false)}
        title="Damage Types, Buffs & Uptime"
        subtitle={activeRotationDisplayName}
        width="xl"
      >
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-surface-2/40 p-4">
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-ink-muted">Damage Types</h3>
              <div className="mt-3 space-y-2">
                {damageTypes.map(dt => (
                  <div key={dt.id} className="flex items-center justify-between text-[13px]">
                    <span className="text-ink">{gameText(dt.name)}</span>
                    <span className="font-data text-sand">{dt.percentage.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-line bg-surface-2/40 p-4">
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-ink-muted">
                Buff & Debuff Coverage
              </h3>
              <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
                {[...buffCoverage, ...debuffCoverage].slice(0, 12).map(cov => {
                  const def = effectDefinitions[cov.id]
                  const label = def ? gameText(def.name) : cov.id
                  return (
                    <div key={cov.id} className="flex items-center justify-between text-[13px]">
                      <span className="truncate text-ink">{label}</span>
                      <span className="shrink-0 font-data text-sage">{cov.averageStacks.toFixed(2)} avg</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <BreakdownTab metrics={metrics} pathId={pathId} />
        </div>
      </SlideOverDrawer>
    </div>
  )
}
