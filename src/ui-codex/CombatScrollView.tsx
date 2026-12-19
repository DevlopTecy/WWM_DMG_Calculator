import { ArrowLeft, ArrowRight, Flame, Plus, Sparkles, Trash2, Wand2 } from "lucide-react"
import { useMemo, useState } from "react"

import { MYSTIC_SKILLS } from "@/data/mystics"
import { WEAPONS } from "@/data/weapons"
import type { BuildConfig, DamageResult, RotationEntry, RotationResult, RotationSource } from "@/engine/types"

import { FlexBar } from "./Bars"
import { weaponIconUrl } from "./icons"
import { ChopSeal, CornerFiligree, ScrollDivider } from "./Ornaments"

function formatNum(v: number, d = 0) {
  return v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })
}

type SubTab = "sources" | "timeline" | "order"
const INK_SEGMENTS = ["bg-gold", "bg-celadon", "bg-indigo", "bg-cinnabar"] as const

export function CombatScrollView({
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
    const map = new Map<string, { name: string; source: RotationSource; casts: number; duration: number; damage: number; sharePct: number }>()
    for (const s of rotation.skills) {
      const existing = map.get(s.name) ?? { name: s.name, source: s.source, casts: 0, duration: 0, damage: 0, sharePct: 0 }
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
      {
        id: `rot-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        source,
        skillId,
        useParryCancel: source === "mystic",
      },
    ])
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2.5">
            <ChopSeal text="式" tone="cinnabar" size="sm" />
            <h1 className="font-display text-[22px] font-semibold tracking-[0.1em] uppercase text-ink sm:text-[26px]">
              Combat Scroll
            </h1>
          </div>
          <p className="mt-1.5 font-ui text-[14px] leading-relaxed text-ink-muted">
            {rotation.totalDurationSec.toFixed(1)}s sequence · {formatNum(rotation.totalDamage)} total damage ·{" "}
            <span className="font-data font-semibold text-gold">{formatNum(rotation.rotationDps, 1)} DPS</span>
          </p>
        </div>

        <div className="inline-flex border border-line-gold bg-panel p-1 rounded-[2px]">
          {(
            [
              { id: "sources", label: "Sources" },
              { id: "timeline", label: "Bamboo Scroll" },
              { id: "order", label: "Ranked" },
            ] as const
          ).map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-1.5 font-ui text-[12px] font-semibold tracking-[0.05em] uppercase transition-colors rounded-[1px] ${
                subTab === t.id ? "bg-gold text-on-gold" : "text-ink-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === "sources" && (
        <div className="space-y-6">
          <section className="codex-plaque-double p-6 sm:p-7">
            <CornerFiligree size={10} />
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-[13px] font-semibold tracking-[0.14em] uppercase text-gold">
                Damage Share by Discipline
              </h2>
              <span className="font-ui text-[13.5px] leading-relaxed text-ink-muted">
                Weapon, Mystic Art &amp; Divinecraft contribution
              </span>
            </div>

            <div className="mt-6 flex h-5 w-full gap-0.5 overflow-hidden bg-panel-sunken p-0.5 border border-line rounded-[2px]">
              {categories.map((cat, idx) => (
                <FlexBar
                  key={cat.id}
                  className={`h-full transition-all duration-500 ${INK_SEGMENTS[idx] ?? "bg-gold/60"}`}
                  widthPct={Math.max(2, cat.pct)}
                  title={`${cat.name}: ${cat.pct.toFixed(1)}%`}
                />
              ))}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((cat, idx) => {
                const iconUrl =
                  cat.id === "weapon1"
                    ? weaponIconUrl(primaryWeapon.id)
                    : cat.id === "weapon2"
                      ? weaponIconUrl(secondaryWeapon.id)
                      : undefined
                return (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between gap-3 border-t border-line/75 pt-3.5 pb-1"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="codex-sprite-well flex h-9 w-9 shrink-0 items-center justify-center p-1.5">
                        {iconUrl ? (
                          <img src={iconUrl} alt="" className="codex-sprite-img h-full w-full object-contain" />
                        ) : cat.id === "mystic" ? (
                          <Wand2 className="h-4 w-4 text-indigo" />
                        ) : (
                          <Flame className="h-4 w-4 text-cinnabar" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`h-1.5 w-1.5 shrink-0 rotate-45 ${INK_SEGMENTS[idx] ?? "bg-gold"}`} />
                          <span className="truncate text-[13px] font-semibold text-ink">{cat.name}</span>
                        </div>
                        <div className="mt-0.5 font-data text-[11.5px] text-ink-muted">{formatNum(cat.damage, 0)} DMG</div>
                      </div>
                    </div>
                    <span className="font-data text-[14px] font-semibold text-gold">{cat.pct.toFixed(1)}%</span>
                  </div>
                )
              })}
            </div>
          </section>

          <ScrollDivider label="Hit Formula Waterfall · MV 1.0" />

          <section className="codex-plaque p-6 sm:p-7">
            <CornerFiligree size={9} />
            <div className="codex-rule-b flex flex-wrap items-baseline justify-between gap-2 pb-3.5">
              <span className="font-ui text-[11.5px] font-semibold tracking-[0.06em] uppercase text-ink-muted">
                Five-Stage Settlement Ledger
              </span>
              <span className="font-data text-[12.5px] text-ink-muted">
                Expected <span className="text-gold">{formatNum(damage.expectedDph, 0)}</span> · Crit{" "}
                <span className="text-celadon">{formatNum(damage.critAvg, 0)}</span> · Affinity{" "}
                <span className="text-indigo">{formatNum(damage.affinityHit, 0)}</span>
              </span>
            </div>

            <div className="mt-5 space-y-4.5">
              {damage.waterfall.map((stage, i) => {
                const maxVal = Math.max(1, damage.waterfall[damage.waterfall.length - 1]?.value ?? 1)
                const pct = Math.min(100, (stage.value / maxVal) * 100)
                return (
                  <div key={stage.stage} className="space-y-2">
                    <div className="flex items-baseline gap-1.5 text-[13.5px]">
                      <span className="font-data text-[11.5px] font-semibold text-gold/85 mr-1">
                        {["I.", "II.", "III.", "IV.", "V."][i] ?? `${i + 1}.`}
                      </span>
                      <span className="font-semibold text-ink">{stage.stage}</span>
                      <span className="hidden font-ui text-[13px] leading-relaxed text-ink-subtle sm:inline ml-1.5">
                        {stage.detail}
                      </span>
                      <span className="codex-dotted-leader" />
                      <span className="font-data text-[13.5px] font-semibold text-gold">{formatNum(stage.value, 0)}</span>
                    </div>
                    <div className="h-[4px] w-full bg-panel-sunken rounded-[1px]">
                      <FlexBar className="h-full bg-gradient-to-r from-indigo/70 via-celadon/80 to-gold rounded-[1px]" widthPct={Math.max(5, pct)} />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      )}

      {subTab === "timeline" && (
        <section className="space-y-6">
          {/* Telemetry Ledger Strip */}
          <div className="codex-plaque grid grid-cols-2 divide-y divide-line sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {[
              { label: "Rotation DPS", value: formatNum(rotation.rotationDps, 1), tone: "text-gold" },
              { label: "Window Duration", value: `${rotation.totalDurationSec.toFixed(1)}s`, tone: "text-ink" },
              {
                label: "Net Vitality",
                value: `${rotation.netVitality >= 0 ? "+" : ""}${rotation.netVitality.toFixed(1)}`,
                tone: rotation.netVitality >= 0 ? "text-celadon" : "text-cinnabar",
              },
              { label: "DMG / Vitality", value: formatNum(rotation.damagePerVitality, 0), tone: "text-indigo" },
            ].map(cell => (
              <div key={cell.label} className="p-5 text-center">
                <div className="font-ui text-[11.5px] font-semibold tracking-[0.06em] uppercase text-ink-subtle">{cell.label}</div>
                <div className={`mt-1.5 font-data text-[20px] font-semibold ${cell.tone}`}>{cell.value}</div>
              </div>
            ))}
          </div>

          {/* Horizontal Scrollable Bamboo-Slip Rotation Ribbon */}
          <div className="codex-plaque-double p-6 sm:p-7">
            <CornerFiligree size={10} />
            <div className="codex-rule-b mb-5 flex items-center justify-between gap-2 pb-3">
              <span className="font-display text-[13px] font-semibold tracking-[0.12em] uppercase text-gold">
                Active Choreography Scroll ({rotation.skills.length} Slips)
              </span>
              <span className="font-ui text-[13px] leading-relaxed text-ink-muted">Scroll horizontally →</span>
            </div>

            <div className="codex-no-scrollbar flex gap-3 overflow-x-auto pb-3">
              {rotation.skills.map((sr, idx) => {
                const wIcon =
                  sr.source === "weapon1"
                    ? weaponIconUrl(primaryWeapon.id)
                    : sr.source === "weapon2"
                      ? weaponIconUrl(secondaryWeapon.id)
                      : undefined
                const sourceAccent =
                  sr.source === "weapon1"
                    ? "border-t-gold"
                    : sr.source === "weapon2"
                      ? "border-t-celadon"
                      : "border-t-indigo"
                return (
                  <div
                    key={sr.id}
                    className={`flex w-[180px] shrink-0 flex-col justify-between border border-line/80 border-t-2 ${sourceAccent} bg-panel-sunken p-4 rounded-[2px]`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-data text-[11.5px] text-ink-subtle">#{idx + 1}</span>
                        <span className="font-data text-[11.5px] font-medium text-gold">{sr.durationSec.toFixed(2)}s</span>
                      </div>

                      <div className="mt-3 flex justify-center">
                        <span className="codex-sprite-well flex h-11 w-11 items-center justify-center p-1.5">
                          {wIcon ? (
                            <img src={wIcon} alt="" className="codex-sprite-img h-full w-full object-contain" />
                          ) : (
                            <Sparkles className="h-5 w-5 text-indigo" />
                          )}
                        </span>
                      </div>

                      <div className="mt-3 text-center text-[13px] font-semibold text-ink leading-snug line-clamp-2 min-h-[36px]">
                        {sr.name}
                      </div>
                      <div className="mt-1.5 text-center font-data text-[13px] font-semibold text-gold">
                        {formatNum(sr.totalDamage, 0)}
                      </div>
                      <div className="mt-0.5 text-center font-data text-[11.5px] text-ink-subtle">
                        {sr.dpsSharePct.toFixed(1)}% share
                      </div>
                    </div>

                    <div className="codex-rule-t mt-3.5 flex items-center justify-center gap-1.5 pt-2.5">
                      <button
                        type="button"
                        onClick={() => moveStep(idx, -1)}
                        aria-label="Move slip left"
                        className="codex-btn-ink p-1.5 text-ink-muted"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveStep(idx, 1)}
                        aria-label="Move slip right"
                        className="codex-btn-ink p-1.5 text-ink-muted"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeStep(idx)}
                        aria-label="Remove slip"
                        className="codex-btn-seal p-1.5"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Append Skill Palette */}
          <div className="codex-plaque p-6 sm:p-7">
            <div className="mb-3.5 flex items-center gap-2 font-ui text-[11.5px] font-semibold tracking-[0.06em] uppercase text-ink-muted">
              <Plus className="h-3.5 w-3.5 text-gold" />
              <span>Inscribe Skill onto Scroll</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {primaryWeapon.skills.map(s => (
                <button
                  key={`w1-${s.id}`}
                  type="button"
                  onClick={() => appendSkill("weapon1", s.id)}
                  className="rounded-[2px] border border-gold/40 bg-gold-wash px-3 py-1.5 text-[12px] font-medium text-ink hover:border-gold hover:text-gold"
                >
                  + {s.name}
                </button>
              ))}
              {secondaryWeapon.skills.map(s => (
                <button
                  key={`w2-${s.id}`}
                  type="button"
                  onClick={() => appendSkill("weapon2", s.id)}
                  className="rounded-[2px] border border-celadon/40 bg-celadon-wash px-3 py-1.5 text-[12px] font-medium text-ink hover:border-celadon hover:text-celadon"
                >
                  + {s.name}
                </button>
              ))}
              {MYSTIC_SKILLS.slice(0, 6).map(m => (
                <button
                  key={`m-${m.id}`}
                  type="button"
                  onClick={() => appendSkill("mystic", m.id)}
                  className="rounded-[2px] border border-indigo/40 bg-indigo-wash px-3 py-1.5 text-[12px] font-medium text-ink hover:border-indigo hover:text-indigo"
                >
                  + {m.name}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {subTab === "order" && (
        <section className="codex-plaque p-6 sm:p-7">
          <CornerFiligree size={9} />
          <h2 className="font-display text-[13px] font-semibold tracking-[0.14em] uppercase text-gold">
            Ranked Technique Contribution
          </h2>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-[13.5px]">
              <thead>
                <tr className="codex-rule-b font-ui text-[11.5px] font-semibold tracking-[0.06em] uppercase text-ink-subtle">
                  <th className="py-3 pr-3">Technique</th>
                  <th className="px-3 py-3 text-right">Casts</th>
                  <th className="px-3 py-3 text-right">Duration</th>
                  <th className="px-3 py-3 text-right">Total DMG</th>
                  <th className="py-3 pl-3 text-right">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60 font-data">
                {rankedSkills.map(row => (
                  <tr key={row.name} className="transition-colors hover:bg-panel-raised/60">
                    <td className="py-3.5 pr-3 font-ui font-medium text-ink">{row.name}</td>
                    <td className="px-3 py-3.5 text-right text-ink-muted">{row.casts}</td>
                    <td className="px-3 py-3.5 text-right text-ink-muted">{row.duration.toFixed(2)}s</td>
                    <td className="px-3 py-3.5 text-right font-semibold text-ink">{formatNum(row.damage, 0)}</td>
                    <td className="py-3.5 pl-3 text-right text-gold">{row.sharePct.toFixed(1)}%</td>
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
