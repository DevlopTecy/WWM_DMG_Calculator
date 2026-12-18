import { Flame, Sparkles, Wand2 } from "lucide-react"
import { useMemo, useState } from "react"

import { MYSTIC_SKILLS } from "@/data/mystics"
import { WEAPONS } from "@/data/weapons"
import type { BuildConfig, DamageResult, RotationEntry, RotationResult, RotationSource } from "@/engine/types"

import { FlexBar } from "./Bars"
import { weaponIconUrl } from "./icons"

function formatNum(v: number, d = 0) {
  return v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })
}

type SubTab = "sources" | "timeline" | "order"
const SAND_RAMPS = ["bg-sand", "bg-sand/70", "bg-sand/45", "bg-sand/25"] as const

export function DamageView({
  config,
  damage,
  rotation,
  onSetRotation,
}: {
  config: BuildConfig
  damage: DamageResult
  rotation: RotationResult
  onSetRotation: (entries: RotationEntry[]) => void
}) {
  const [subTab, setSubTab] = useState<SubTab>("sources")

  const primaryWeapon = WEAPONS.find(w => w.id === config.weaponId) ?? WEAPONS[0]
  const secondaryWeapon = WEAPONS.find(w => w.id === config.secondaryWeaponId) ?? WEAPONS[1]

  const categories = useMemo(() => {
    const totals: Record<RotationSource, number> = { weapon1: 0, weapon2: 0, mystic: 0 }
    for (const s of rotation.skills) totals[s.source] += s.totalDamage
    const dotDmg = damage.divinecraftDotDps * Math.max(1, rotation.totalDurationSec)
    const sum = Math.max(1, rotation.totalDamage + dotDmg)
    return [
      { id: "weapon1", name: primaryWeapon.name, damage: totals.weapon1, pct: (totals.weapon1 / sum) * 100 },
      { id: "weapon2", name: secondaryWeapon.name, damage: totals.weapon2, pct: (totals.weapon2 / sum) * 100 },
      { id: "mystic", name: "Mystic Skills", damage: totals.mystic, pct: (totals.mystic / sum) * 100 },
      { id: "dot", name: "Divinecraft DoT", damage: dotDmg, pct: (dotDmg / sum) * 100 },
    ].filter(c => c.damage > 0)
  }, [rotation, damage.divinecraftDotDps, primaryWeapon.name, secondaryWeapon.name])

  const rankedSkills = useMemo(() => {
    const map = new Map<string, { name: string; casts: number; duration: number; damage: number; sharePct: number }>()
    for (const s of rotation.skills) {
      const existing = map.get(s.name) ?? { name: s.name, casts: 0, duration: 0, damage: 0, sharePct: 0 }
      existing.casts += 1
      existing.duration += s.durationSec
      existing.damage += s.totalDamage
      existing.sharePct += s.dpsSharePct
      map.set(s.name, existing)
    }
    return [...map.values()].sort((a, b) => b.damage - a.damage)
  }, [rotation.skills])

  const moveStep = (index: number, dir: -1 | 1) => {
    const target = index + dir
    if (target < 0 || target >= config.rotation.length) return
    const next = [...config.rotation]
    const [item] = next.splice(index, 1)
    next.splice(target, 0, item)
    onSetRotation(next)
  }

  const removeStep = (index: number) => {
    onSetRotation(config.rotation.filter((_, i) => i !== index))
  }

  const appendSkill = (source: RotationSource, skillId: string) => {
    onSetRotation([
      ...config.rotation,
      { id: `rot-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`, source, skillId, useParryCancel: source === "mystic" },
    ])
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold tracking-tight text-ink">Damage Breakdown</h1>
          <p className="text-[12px] text-ink-muted">
            {rotation.totalDurationSec.toFixed(1)}s sequence · {formatNum(rotation.totalDamage)} total damage ·{" "}
            <span className="font-data text-sand">{formatNum(rotation.rotationDps, 1)} DPS</span>
          </p>
        </div>

        <div className="inline-flex rounded-full border border-line bg-surface p-1">
          {(
            [
              { id: "sources", label: "Sources" },
              { id: "timeline", label: "Timeline" },
              { id: "order", label: "Order" },
            ] as const
          ).map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${
                subTab === t.id ? "bg-sand text-on-sand shadow-sm" : "text-ink-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === "sources" && (
        <div className="space-y-5">
          <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <h2 className="text-[15px] font-semibold text-ink">Where your DPS comes from</h2>
            <p className="text-[12px] text-ink-muted">Weapon, Mystic & Divinecraft contribution across rotation</p>

            <div className="mt-5 flex h-4 w-full overflow-hidden rounded-full bg-surface-2">
              {categories.map((cat, idx) => (
                <FlexBar
                  key={cat.id}
                  className={`h-full transition-all duration-500 ${SAND_RAMPS[idx] ?? "bg-mist/40"}`}
                  widthPct={Math.max(2, cat.pct)}
                  title={`${cat.name}: ${cat.pct.toFixed(1)}%`}
                />
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {categories.map((cat, idx) => {
                const iconUrl =
                  cat.id === "weapon1"
                    ? weaponIconUrl(primaryWeapon.id)
                    : cat.id === "weapon2"
                      ? weaponIconUrl(secondaryWeapon.id)
                      : undefined
                return (
                  <div key={cat.id} className="flex items-center justify-between gap-2 rounded-xl bg-surface-2/60 px-3 py-2">
                    <div className="flex min-w-0 items-center gap-2">
                      {iconUrl ? (
                        <img
                          src={iconUrl}
                          alt=""
                          className="h-6 w-6 shrink-0 rounded-lg border border-line bg-[#1b1f26] object-contain p-0.5"
                        />
                      ) : cat.id === "mystic" ? (
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-mist-container text-mist">
                          <Wand2 className="h-3.5 w-3.5" />
                        </span>
                      ) : (
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-sand-container text-sand">
                          <Flame className="h-3.5 w-3.5" />
                        </span>
                      )}
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span className={`h-2 w-2 shrink-0 rounded-full ${SAND_RAMPS[idx] ?? "bg-mist"}`} />
                        <span className="truncate text-[12px] font-medium text-ink">{cat.name}</span>
                      </div>
                    </div>
                    <span className="font-data text-[12px] font-semibold text-ink-muted">{cat.pct.toFixed(1)}%</span>
                  </div>
                )
              })}
            </div>
          </section>

          {/* 5-Stage Hit Waterfall */}
          <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <h2 className="text-[15px] font-semibold text-ink">Hit Formula Waterfall (MV 1.0 Baseline)</h2>
            <p className="text-[12px] text-ink-muted">
              Expected hit {formatNum(damage.expectedDph, 0)} · Crit {formatNum(damage.critAvg, 0)} · Affinity{" "}
              {formatNum(damage.affinityHit, 0)}
            </p>
            <div className="mt-4 space-y-2.5">
              {damage.waterfall.map(stage => {
                const maxVal = Math.max(1, damage.waterfall[damage.waterfall.length - 1]?.value ?? 1)
                const pct = Math.min(100, (stage.value / maxVal) * 100)
                return (
                  <div key={stage.stage} className="space-y-1">
                    <div className="flex items-baseline justify-between text-[13px]">
                      <span className="font-medium text-ink">
                        {stage.stage} <span className="ml-1.5 text-[11px] text-ink-subtle">{stage.detail}</span>
                      </span>
                      <span className="font-data font-semibold text-sand">{formatNum(stage.value, 0)}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                      <FlexBar className="h-full rounded-full bg-sand/75" widthPct={Math.max(5, pct)} />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      )}

      {subTab === "timeline" && (
        <section className="space-y-5 rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-surface-2/60 p-3">
              <div className="text-[11px] text-ink-subtle">Rotation DPS</div>
              <div className="font-data text-[16px] font-semibold text-sand">{formatNum(rotation.rotationDps, 1)}</div>
            </div>
            <div className="rounded-xl bg-surface-2/60 p-3">
              <div className="text-[11px] text-ink-subtle">Window Duration</div>
              <div className="font-data text-[16px] font-semibold text-ink">{rotation.totalDurationSec.toFixed(1)}s</div>
            </div>
            <div className="rounded-xl bg-surface-2/60 p-3">
              <div className="text-[11px] text-ink-subtle">Net Vitality</div>
              <div className={`font-data text-[16px] font-semibold ${rotation.netVitality >= 0 ? "text-sage" : "text-rose"}`}>
                {rotation.netVitality >= 0 ? "+" : ""}
                {rotation.netVitality.toFixed(1)}
              </div>
            </div>
            <div className="rounded-xl bg-surface-2/60 p-3">
              <div className="text-[11px] text-ink-subtle">DMG / Vitality</div>
              <div className="font-data text-[16px] font-semibold text-mist">{formatNum(rotation.damagePerVitality, 0)}</div>
            </div>
          </div>

          {/* Add Skill Quick Picker */}
          <div className="rounded-xl border border-line bg-surface-2/40 p-3.5">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Append Skill to Sequence
            </div>
            <div className="flex flex-wrap gap-1.5">
              {primaryWeapon.skills.map(s => (
                <button
                  key={`w1-${s.id}`}
                  type="button"
                  onClick={() => appendSkill("weapon1", s.id)}
                  className="rounded-lg border border-sand/30 bg-sand-container/30 px-2.5 py-1 text-[11px] font-medium text-ink hover:border-sand"
                >
                  + {s.name}
                </button>
              ))}
              {secondaryWeapon.skills.map(s => (
                <button
                  key={`w2-${s.id}`}
                  type="button"
                  onClick={() => appendSkill("weapon2", s.id)}
                  className="rounded-lg border border-sage/30 bg-sage-container/30 px-2.5 py-1 text-[11px] font-medium text-ink hover:border-sage"
                >
                  + {s.name}
                </button>
              ))}
              {MYSTIC_SKILLS.slice(0, 6).map(m => (
                <button
                  key={`m-${m.id}`}
                  type="button"
                  onClick={() => appendSkill("mystic", m.id)}
                  className="rounded-lg border border-mist/30 bg-mist-container/30 px-2.5 py-1 text-[11px] font-medium text-ink hover:border-mist"
                >
                  + {m.name}
                </button>
              ))}
            </div>
          </div>

          {/* Sequence List */}
          <div className="space-y-2">
            {rotation.skills.map((sr, idx) => {
              const wIcon =
                sr.source === "weapon1"
                  ? weaponIconUrl(primaryWeapon.id)
                  : sr.source === "weapon2"
                    ? weaponIconUrl(secondaryWeapon.id)
                    : undefined
              return (
                <div
                  key={sr.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/40 px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="font-data text-[11px] text-ink-subtle">#{idx + 1}</span>
                    {wIcon ? (
                      <img
                        src={wIcon}
                        alt=""
                        className="h-7 w-7 shrink-0 rounded-lg border border-line bg-[#1b1f26] object-contain p-0.5"
                      />
                    ) : (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-mist-container text-mist">
                        <Sparkles className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[13px] font-semibold text-ink">{sr.name}</span>
                        <span className="rounded bg-surface px-1.5 py-0.5 font-data text-[10px] text-ink-muted">
                          {sr.durationSec.toFixed(2)}s
                        </span>
                      </div>
                      {sr.notes && <div className="text-[11px] text-ink-subtle">{sr.notes}</div>}
                    </div>
                  </div>

                <div className="flex items-center gap-2">
                  <div className="text-right font-data">
                    <div className="text-[13px] font-semibold text-sand">{formatNum(sr.totalDamage, 0)}</div>
                    <div className="text-[10px] text-ink-muted">{sr.dpsSharePct.toFixed(1)}%</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => moveStep(idx, -1)}
                    aria-label="Move step up"
                    className="rounded border border-line bg-surface px-1.5 py-1 text-[12px] text-ink-muted hover:text-ink"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => moveStep(idx, 1)}
                    aria-label="Move step down"
                    className="rounded border border-line bg-surface px-1.5 py-1 text-[12px] text-ink-muted hover:text-ink"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => removeStep(idx)}
                    aria-label="Remove step"
                    className="rounded border border-line bg-surface px-1.5 py-1 text-[12px] text-rose hover:border-rose"
                  >
                    ×
                  </button>
                </div>
              </div>
              )
            })}
          </div>
        </section>
      )}

      {subTab === "order" && (
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <h2 className="text-[15px] font-semibold text-ink">Ranked Skill Contribution</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-line text-[11px] uppercase tracking-wider text-ink-muted">
                  <th className="py-2 pr-3 font-medium">Skill</th>
                  <th className="px-3 py-2 text-right font-medium">Casts</th>
                  <th className="px-3 py-2 text-right font-medium">Time</th>
                  <th className="px-3 py-2 text-right font-medium">Damage</th>
                  <th className="py-2 pl-3 text-right font-medium">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60 font-data">
                {rankedSkills.map(row => (
                  <tr key={row.name} className="hover:bg-surface-2/40">
                    <td className="py-2.5 pr-3 font-hero font-medium text-ink">{row.name}</td>
                    <td className="px-3 py-2.5 text-right text-ink-muted">{row.casts}</td>
                    <td className="px-3 py-2.5 text-right text-ink-muted">{row.duration.toFixed(2)}s</td>
                    <td className="px-3 py-2.5 text-right font-semibold text-ink">{formatNum(row.damage, 0)}</td>
                    <td className="py-2.5 pl-3 text-right text-sand">{row.sharePct.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}
