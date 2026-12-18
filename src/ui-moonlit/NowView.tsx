import { Camera } from "lucide-react"
import { useMemo, useState } from "react"

import {
  BOW_RING_OPTIONS,
  DIVINECRAFT_OPTIONS,
  ENEMY_BRACKETS,
  FOOD_OPTIONS,
  PATH_LABELS,
  SCRIPT_OPTIONS,
} from "@/data/catalog"
import { INNER_WAYS } from "@/data/innerWays"
import { BUILD_PRESETS } from "@/data/presets"
import { WEAPONS } from "@/data/weapons"
import type {
  BuildConfig,
  CombatConditions,
  DamageResult,
  DirectStatOverrides,
  EnemyBracketSpec,
  EnemyLevelBracket,
  GraduationSummary,
  MarginalUpgrade,
  RotationResult,
  StatRecommendation,
} from "@/engine/types"

import { FlexBar } from "./Bars"
import { ConditionGlyph, MetricGlyph, PathBadgeIcon, setIconUrl, weaponIconUrl } from "./icons"
import { IconSelect, type IconSelectOption } from "./IconSelect"
import { SlideOverDrawer } from "./SlideOverDrawer"

function formatNum(value: number, digits = 0): string {
  return value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

type DrawerKind = null | "advice" | "loadout" | "conditions" | "stats" | "presets"

function dominantSetId(slots: BuildConfig["gearSlots"]): string | undefined {
  const counts = new Map<string, number>()
  for (const slot of slots) {
    if (!slot.setId) continue
    counts.set(slot.setId, (counts.get(slot.setId) ?? 0) + 1)
  }
  let bestId: string | undefined
  let bestCount = 0
  for (const [setId, count] of counts) {
    if (count > bestCount) {
      bestId = setId
      bestCount = count
    }
  }
  return bestId ?? slots[0]?.setId
}

export function NowView({
  config,
  enemy,
  damage,
  rotation,
  graduation,
  marginalUpgrades,
  recommendations,
  onSelectPreset,
  onSelectBracket,
  onUpdateConditions,
  onUpdateDirectOverride,
  onResetDirectOverride,
  onUpdateInnerWay,
  onSelectWeaponPair,
  onJumpToGear,
  onJumpToStats,
  onOpenScanner,
}: {
  config: BuildConfig
  enemy: EnemyBracketSpec
  damage: DamageResult
  rotation: RotationResult
  graduation: GraduationSummary
  marginalUpgrades: MarginalUpgrade[]
  recommendations: StatRecommendation[]
  onSelectPreset: (presetId: string) => void
  onSelectBracket: (bracket: EnemyLevelBracket) => void
  onUpdateConditions: (patch: Partial<CombatConditions>) => void
  onUpdateDirectOverride: (patch: Partial<DirectStatOverrides>) => void
  onResetDirectOverride: () => void
  onUpdateInnerWay: (slotIndex: number, id: string, tier: number) => void
  onSelectWeaponPair: (weapon1Id: string, weapon2Id: string) => void
  onJumpToGear: () => void
  onJumpToStats?: () => void
  onOpenScanner: (mode: "auto" | "gear" | "stats") => void
}) {
  const [drawer, setDrawer] = useState<DrawerKind>(null)
  const handleJumpToStats = () => {
    if (onJumpToStats) {
      onJumpToStats()
    } else {
      setDrawer("stats")
    }
  }

  const primaryWeapon = WEAPONS.find(w => w.id === config.weaponId) ?? WEAPONS[0]
  const secondaryWeapon = WEAPONS.find(w => w.id === config.secondaryWeaponId) ?? WEAPONS[1]
  const resolved = damage.resolved

  const mainDps = config.rotation.length > 0 ? rotation.rotationDps : damage.dps
  const topUpgrade = marginalUpgrades[0]
  const overcapIssue = recommendations.find(r => r.status === "overcapped")
  const primaryInsight = overcapIssue
    ? overcapIssue.advice
    : topUpgrade && topUpgrade.dpsGain > 0
      ? `${topUpgrade.deltaLabel} yields +${formatNum(topUpgrade.dpsGain, 1)} DPS (+${topUpgrade.dpsGainPct.toFixed(2)}%).`
      : `Measured across ${config.rotation.length} rotation steps vs Lv.${enemy.soloLevel} target.`

  const activeIwCount = config.innerWays.filter(i => Boolean(i.id)).length
  const precisionWastePct = Math.max(0, resolved.uncappedPrecisionPct - 100)
  const critWastePct = damage.probabilities.critSqueezedPct
  const mainStatAttrLabel = PATH_LABELS[primaryWeapon.path].toUpperCase()

  const tuneSteps = useMemo(
    () => [
      { label: `${primaryWeapon.name} + ${secondaryWeapon.name.split(" ")[0]}`, tone: "sand" as const },
      { label: `${config.gearSlots.length}/8 Gear Slots`, tone: "sage" as const },
      { label: `${activeIwCount}/4 Inner Ways`, tone: "mist" as const },
      {
        label: overcapIssue ? "Overcap Alert" : "Caps Clean",
        tone: overcapIssue ? ("rose" as const) : ("sage" as const),
      },
    ],
    [primaryWeapon.name, secondaryWeapon.name, config.gearSlots.length, activeIwCount, overcapIssue],
  )

  const statRows = [
    {
      metric: "precision" as const,
      label: "Hit Accuracy",
      subtitle: `Sheet ${resolved.rawPrecisionPct.toFixed(1)}% → ${resolved.effectivePrecisionPct.toFixed(1)}% Effective`,
      display: `${resolved.effectivePrecisionPct.toFixed(1)}%`,
      capLabel: "100.0%",
      barPct: Math.min(100, resolved.effectivePrecisionPct),
      wastePct: precisionWastePct > 0.5 ? Math.min(18, precisionWastePct) : 0,
      tone: "bg-sage",
    },
    {
      metric: "crit" as const,
      label: "Critical Chance",
      subtitle: `Base + Direct ${resolved.directCritPct.toFixed(1)}% bonus`,
      display: `${resolved.finalCritPct.toFixed(1)}%`,
      capLabel: "80–100%",
      barPct: Math.min(100, resolved.finalCritPct),
      wastePct: critWastePct > 0.5 ? Math.min(18, critWastePct) : 0,
      tone: "bg-sand",
    },
    {
      metric: "affinity" as const,
      label: "Affinity Chance",
      subtitle: `Converted ${resolved.cappedAffinityPct.toFixed(1)}% + Direct ${resolved.directAffinityPct.toFixed(1)}%`,
      display: `${resolved.finalAffinityPct.toFixed(1)}%`,
      capLabel: "100.0%",
      barPct: Math.min(100, resolved.finalAffinityPct),
      wastePct: 0,
      tone: "bg-mist",
    },
    {
      metric: "attack" as const,
      label: "Attack Power",
      subtitle: `${mainStatAttrLabel} ${formatNum(resolved.minPathAtk)}–${formatNum(resolved.maxPathAtk)} · Pen ${resolved.penetration.toFixed(1)}`,
      display: formatNum(resolved.maxPhysAtk),
      capLabel: `Bench ${formatNum(enemy.physAtkBenchmark)}`,
      barPct: Math.min(100, (resolved.maxPhysAtk / Math.max(1, enemy.physAtkBenchmark)) * 100),
      wastePct: 0,
      tone: "bg-sand/85",
    },
  ]

  const popularCombos = useMemo(() => {
    const seen = new Set<string>()
    const combos: Array<{
      key: string
      primary: (typeof WEAPONS)[number]
      secondary: (typeof WEAPONS)[number]
      tierLabel: string
    }> = []
    for (const w of WEAPONS) {
      if (w.globalTier !== "T0.5" && w.globalTier !== "S" && w.cnTier !== "T0.5") continue
      const pairId = w.bestPairIds[0]
      if (!pairId) continue
      const pair = WEAPONS.find(candidate => candidate.id === pairId)
      if (!pair) continue
      const pairKey = [w.id, pair.id].sort().join("::")
      if (seen.has(pairKey)) continue
      seen.add(pairKey)
      combos.push({
        key: pairKey,
        primary: w,
        secondary: pair,
        tierLabel: w.releasedGlobal ? `Global ${w.globalTier}` : `CN ${w.cnTier}`,
      })
      if (combos.length >= 6) break
    }
    return combos
  }, [])

  const bracketOptions: IconSelectOption[] = useMemo(
    () =>
      ENEMY_BRACKETS.map(b => ({
        value: b.id,
        label: `${b.id} (Solo Lv.${b.soloLevel})`,
        subLabel: `Lv.${b.gearTier} Gear · Def ${b.defense} · Judge ${b.judgementResistancePct}%`,
        icon: <ConditionGlyph kind="bracket" className="h-4 w-4" />,
      })),
    [],
  )

  const weaponOptions: IconSelectOption[] = useMemo(
    () =>
      WEAPONS.map(w => {
        const spr = weaponIconUrl(w.id)
        return {
          value: w.id,
          label: w.name,
          subLabel: `${w.subPathLabel} · ${w.role}`,
          badge: w.globalTier,
          icon: spr ? <img src={spr} alt="" className="h-5 w-5 object-contain" /> : <PathBadgeIcon pathId={w.path} />,
        }
      }),
    [],
  )

  const innerWayOptions: IconSelectOption[] = useMemo(
    () => [
      {
        value: "",
        label: "None (Empty Slot)",
        icon: <ConditionGlyph kind="innerWay" className="h-4 w-4 opacity-50" />,
      },
      ...INNER_WAYS.map(iw => ({
        value: iw.id,
        label: iw.name,
        subLabel: iw.summary,
        badge: iw.tierRank,
        icon: <ConditionGlyph kind="innerWay" className="h-4 w-4" />,
      })),
    ],
    [],
  )

  const innerWayTierOptions: IconSelectOption[] = useMemo(
    () =>
      [0, 1, 2, 3, 4, 5, 6].map(t => ({
        value: String(t),
        label: `T${t}`,
        icon: <ConditionGlyph kind="tier" className="h-3.5 w-3.5" />,
      })),
    [],
  )

  const divinecraftOptions: IconSelectOption[] = useMemo(
    () =>
      DIVINECRAFT_OPTIONS.map(opt => ({
        value: opt.id,
        label: opt.label,
        subLabel: opt.note,
        icon: <ConditionGlyph kind="divinecraft" id={opt.id} className="h-4 w-4" />,
      })),
    [],
  )

  const scriptOptions: IconSelectOption[] = useMemo(
    () =>
      SCRIPT_OPTIONS.map(opt => ({
        value: opt.id,
        label: opt.label,
        icon: <ConditionGlyph kind="script" className="h-4 w-4" />,
      })),
    [],
  )

  const bowRingOptions: IconSelectOption[] = useMemo(
    () =>
      BOW_RING_OPTIONS.map(opt => ({
        value: opt.id,
        label: opt.label,
        icon: <ConditionGlyph kind="bowRing" className="h-4 w-4" />,
      })),
    [],
  )

  const foodOptions: IconSelectOption[] = useMemo(
    () =>
      FOOD_OPTIONS.map(opt => ({
        value: opt.id,
        label: opt.label,
        icon: <ConditionGlyph kind="food" className="h-4 w-4" />,
      })),
    [],
  )

  const ringR = 56
  const ringC = 2 * Math.PI * ringR
  const ringOffset = ringC * (1 - Math.max(0.05, Math.min(1, graduation.graduationPct / 100)))

  const weaponAccSlots = config.gearSlots.filter(
    g => g.slotId === "weapon1" || g.slotId === "weapon2" || g.slotId === "disc" || g.slotId === "pendant",
  )
  const armorSlots = config.gearSlots.filter(
    g => g.slotId === "helmet" || g.slotId === "armor" || g.slotId === "greaves" || g.slotId === "wristguards",
  )
  const weaponSetSprite = setIconUrl(dominantSetId(weaponAccSlots))
  const armorSetSprite = setIconUrl(dominantSetId(armorSlots))
  const primaryWeaponSprite = weaponIconUrl(primaryWeapon.id)
  const secondaryWeaponSprite = weaponIconUrl(secondaryWeapon.id)

  return (
    <div className="space-y-6">
      {/* Top Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDrawer("presets")}
            className="flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[13px] font-medium text-ink transition-colors hover:border-sand/50"
          >
            <span className="h-2 w-2 rounded-full bg-sand" />
            <span>{config.name}</span>
            <span className="material-symbols-outlined text-[16px] text-ink-muted">swap_horiz</span>
          </button>

          <span className="hidden items-center gap-1.5 rounded-full border border-line bg-surface-2/70 px-3 py-1.5 text-[12px] text-ink-muted sm:inline-flex">
            <span className="material-symbols-outlined text-[15px] text-mist">timeline</span>
            {config.rotation.length} rotation skills · {rotation.totalDurationSec.toFixed(1)}s
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenScanner("auto")}
            className="flex items-center gap-1.5 rounded-full border border-sand/40 bg-sand-container/40 px-3 py-1.5 text-[12px] font-medium text-sand transition-colors hover:border-sand"
            title="Import stats or gear from screenshot"
          >
            <Camera className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Scan Picture</span>
          </button>

          <div className="w-[190px]">
            <IconSelect
              size="sm"
              ariaLabel="Breakthrough Tier"
              options={bracketOptions}
              value={config.conditions.enemyBracket}
              onChange={val => onSelectBracket(val as EnemyLevelBracket)}
              searchable={false}
            />
          </div>
        </div>
      </div>

      {/* Hero Lantern Card */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-8">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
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
                <span className="font-hero text-[28px] font-bold leading-none text-sand">{graduation.grade}</span>
                <span className="mt-1 font-data text-[11px] text-ink-muted">
                  {Math.round(graduation.graduationPct)}% Cap
                </span>
              </div>
            </div>

            <div className="text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                  Expected Rotation Output
                </span>
                {config.directOverride.enabled && (
                  <span className="rounded-full bg-mist-container px-2 py-0.5 font-data text-[10px] font-medium text-mist">
                    Custom Sheet Active
                  </span>
                )}
              </div>

              <div className="mt-1 flex items-baseline justify-center gap-2.5 sm:justify-start">
                <h1 className="font-data text-[36px] font-semibold tracking-tight text-ink tabular-nums sm:text-[46px]">
                  {formatNum(mainDps, 2)}
                </h1>
                <span className="text-[14px] font-medium text-ink-muted">DPS</span>
              </div>

              <p className="mt-2 max-w-[460px] text-[13px] leading-relaxed text-ink-muted">{primaryInsight}</p>
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-row items-center justify-between gap-3 rounded-xl border border-line bg-surface-2/60 p-3.5 sm:w-auto sm:flex-col sm:items-end sm:justify-center">
            <div className="flex items-center gap-2">
              {[primaryWeapon, secondaryWeapon].map(w => {
                const icon = weaponIconUrl(w.id)
                return (
                  <div
                    key={w.id}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-[#1b1f26] p-1"
                    title={w.name}
                  >
                    {icon ? (
                      <img src={icon} alt={w.name} className="h-full w-full object-contain" />
                    ) : (
                      <span className="material-symbols-outlined text-[18px] text-ink-muted">swords</span>
                    )}
                  </div>
                )
              })}
            </div>
            <div className="text-right">
              <div className="text-[11px] text-ink-subtle">BiS Reference</div>
              <div className="font-data text-[13px] font-medium text-ink">
                {formatNum(graduation.bisReferenceDps, 0)} DPS
              </div>
            </div>
          </div>
        </div>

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

      {/* Clean 3-Step Visual Action Strip */}
      <section className="grid gap-3 sm:grid-cols-3" aria-label="3-Step Build Guide">
        <button
          type="button"
          onClick={() => setDrawer("presets")}
          className="group flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 text-left transition-colors hover:border-sand/60 hover:bg-surface-2/40"
        >
          <div className="flex shrink-0 items-center -space-x-1.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-[#1b1f26] p-1">
              {primaryWeaponSprite ? (
                <img src={primaryWeaponSprite} alt={primaryWeapon.name} className="h-full w-full object-contain" />
              ) : (
                <span className="material-symbols-outlined text-[18px] text-sand">swords</span>
              )}
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-[#1b1f26] p-1">
              {secondaryWeaponSprite ? (
                <img src={secondaryWeaponSprite} alt={secondaryWeapon.name} className="h-full w-full object-contain" />
              ) : (
                <span className="material-symbols-outlined text-[18px] text-ink-muted">swords</span>
              )}
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-sand">Step 1 · Pick Build</div>
            <div className="truncate text-[14px] font-semibold text-ink group-hover:text-sand">{config.name}</div>
            <div className="truncate text-[11px] text-ink-muted">
              {primaryWeapon.name} + {secondaryWeapon.name}
            </div>
          </div>
          <span className="material-symbols-outlined shrink-0 text-[18px] text-ink-muted group-hover:text-sand">
            chevron_right
          </span>
        </button>

        <button
          type="button"
          onClick={onJumpToGear}
          className="group flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 text-left transition-colors hover:border-sand/60 hover:bg-surface-2/40"
        >
          <div className="flex shrink-0 items-center -space-x-1.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-[#1b1f26] p-1">
              {weaponSetSprite ? (
                <img src={weaponSetSprite} alt={resolved.activeWeaponSetName} className="h-full w-full object-contain" />
              ) : (
                <span className="material-symbols-outlined text-[18px] text-sand">hardware</span>
              )}
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-[#1b1f26] p-1">
              {armorSetSprite ? (
                <img src={armorSetSprite} alt={resolved.activeArmorSetName} className="h-full w-full object-contain" />
              ) : (
                <span className="material-symbols-outlined text-[18px] text-mist">shield</span>
              )}
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-sage">
              Step 2 · Weapon &amp; Armor
            </div>
            <div className="truncate text-[14px] font-semibold text-ink group-hover:text-sand">
              {config.gearSlots.length}/8 Gear Slots
            </div>
            <div className="truncate text-[11px] text-ink-muted">
              {resolved.activeWeaponSetName} · {resolved.activeArmorSetName}
            </div>
          </div>
          <span className="material-symbols-outlined shrink-0 text-[18px] text-ink-muted group-hover:text-sand">
            chevron_right
          </span>
        </button>

        <button
          type="button"
          onClick={handleJumpToStats}
          className="group flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 text-left transition-colors hover:border-sand/60 hover:bg-surface-2/40"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-mist-container/60 text-mist">
            <span className="material-symbols-outlined text-[20px]">tune</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-mist">
              Step 3 · Character Stats
            </div>
            <div className="truncate text-[14px] font-semibold text-ink group-hover:text-sand">
              {config.directOverride.enabled ? "Custom Sheet Active" : "Auto from Gear"}
            </div>
            <div className="truncate font-data text-[11px] text-ink-muted">
              {formatNum(resolved.minPhysAtk)}–{formatNum(resolved.maxPhysAtk)} Attack
            </div>
          </div>
          <span className="material-symbols-outlined shrink-0 text-[18px] text-ink-muted group-hover:text-sand">
            chevron_right
          </span>
        </button>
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
              {topUpgrade ? `Prioritize ${topUpgrade.deltaLabel}` : "Inspect upgrade priorities"}
            </h2>
            <p className="mt-1 text-[13px] text-ink-muted">
              {topUpgrade
                ? `Estimated +${formatNum(topUpgrade.dpsGain, 1)} DPS (+${topUpgrade.dpsGainPct.toFixed(2)}%) against ${enemy.id}.`
                : "Click below to view all stat & gear improvements."}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setDrawer("advice")}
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

      {/* Plain-English Stat Summary Card */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div>
            <h2 className="text-[16px] font-semibold text-ink">Key Combat Numbers</h2>
            <p className="text-[12px] text-ink-muted">Striped tips highlight stats that went past enemy caps</p>
          </div>
          <div className="flex items-center gap-2">
            {onJumpToStats && (
              <button
                type="button"
                onClick={() => setDrawer("stats")}
                className="rounded-lg border border-line bg-surface-2/70 px-2.5 py-1.5 text-[12px] font-medium text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
              >
                Quick Sheet
              </button>
            )}
            <button
              type="button"
              onClick={handleJumpToStats}
              className="rounded-lg border border-sand/40 bg-sand-container/35 px-3 py-1.5 text-[12px] font-medium text-sand transition-colors hover:border-sand hover:bg-sand-container/60"
            >
              Edit Character Numbers →
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {statRows.map(row => (
            <div key={row.label} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <MetricGlyph metric={row.metric} className="h-4 w-4 shrink-0" />
                  <span className="text-[14px] font-medium text-ink">{row.label}</span>
                  <span className="ml-1 hidden text-[12px] text-ink-subtle sm:inline">{row.subtitle}</span>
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
                    title="Overcap wasted roll"
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 border-t border-line pt-4 sm:grid-cols-4">
          <div className="rounded-xl bg-surface-2/60 px-3 py-2">
            <div className="flex items-center gap-1.5 text-[11px] text-ink-subtle">
              <MetricGlyph metric="abrasion" className="h-3.5 w-3.5" />
              <span>Glancing</span>
            </div>
            <div className="font-data text-[14px] font-medium text-rose">
              {(damage.probabilities.abrasion * 100).toFixed(1)}%
            </div>
          </div>
          <div className="rounded-xl bg-surface-2/60 px-3 py-2">
            <div className="flex items-center gap-1.5 text-[11px] text-ink-subtle">
              <MetricGlyph metric="normal" className="h-3.5 w-3.5" />
              <span>Normal</span>
            </div>
            <div className="font-data text-[14px] font-medium text-ink">
              {(damage.probabilities.normal * 100).toFixed(1)}%
            </div>
          </div>
          <div className="rounded-xl bg-surface-2/60 px-3 py-2">
            <div className="flex items-center gap-1.5 text-[11px] text-ink-subtle">
              <MetricGlyph metric="crit" className="h-3.5 w-3.5" />
              <span>Critical</span>
            </div>
            <div className="font-data text-[14px] font-medium text-sand">
              {(damage.probabilities.crit * 100).toFixed(1)}%
            </div>
          </div>
          <div className="rounded-xl bg-surface-2/60 px-3 py-2">
            <div className="flex items-center gap-1.5 text-[11px] text-ink-subtle">
              <MetricGlyph metric="affinity" className="h-3.5 w-3.5" />
              <span>Affinity</span>
            </div>
            <div className="font-data text-[14px] font-medium text-mist">
              {(damage.probabilities.affinity * 100).toFixed(1)}%
            </div>
          </div>
        </div>
      </section>

      {/* 3 Layers Drawers */}
      <section className="space-y-2.5">
        <div className="px-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">Build Layers</div>

        <button
          type="button"
          onClick={() => setDrawer("loadout")}
          className="flex w-full items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4 text-left transition-colors hover:border-line-strong hover:bg-surface-2/40"
        >
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1b1f26] p-1.5 text-sand">
              {weaponSetSprite ? (
                <img src={weaponSetSprite} alt="" className="h-full w-full object-contain" />
              ) : (
                <span className="material-symbols-outlined text-[20px]">auto_stories</span>
              )}
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-ink">Loadout, Inner Ways & Consumables</div>
              <div className="truncate text-[12px] text-ink-muted">
                {resolved.activeWeaponSetName} · {resolved.activeArmorSetName} · {activeIwCount}/4 Inner Ways
              </div>
            </div>
          </div>
          <span className="material-symbols-outlined text-[20px] text-ink-muted">chevron_right</span>
        </button>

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
              <div className="text-[14px] font-semibold text-ink">Target Enemy, Breakthrough & Combat State</div>
              <div className="truncate text-[12px] text-ink-muted">
                {enemy.id} · Def {enemy.defense} · Res {enemy.resistancePct}%/{enemy.pathResistance}% · Judge{" "}
                {enemy.judgementResistancePct}%
              </div>
            </div>
          </div>
          <span className="material-symbols-outlined text-[20px] text-ink-muted">chevron_right</span>
        </button>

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
              <div className="text-[14px] font-semibold text-ink">Full Character Sheet & Direct Overrides</div>
              <div className="truncate text-[12px] text-ink-muted">
                Inspect all combat multipliers or test target stats with Direct Override mode
              </div>
            </div>
          </div>
          <span className="material-symbols-outlined text-[20px] text-ink-muted">chevron_right</span>
        </button>
      </section>

      {/* DRAWER: Visual Icon Build Picker & Quick Weapon Pair */}
      <SlideOverDrawer
        open={drawer === "presets"}
        onClose={() => setDrawer(null)}
        title="Pick Your Build"
        subtitle="Load a curated meta build or pair any two weapons"
        width="lg"
      >
        <div className="space-y-6">
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Curated Meta Builds ({BUILD_PRESETS.length})
            </h3>
            <div className="mt-2.5 space-y-2">
              {BUILD_PRESETS.map(p => {
                const w1Icon = weaponIconUrl(p.config.weaponId)
                const w2Icon = weaponIconUrl(p.config.secondaryWeaponId)
                const isActive =
                  p.config.weaponId === config.weaponId &&
                  p.config.secondaryWeaponId === config.secondaryWeaponId &&
                  p.id === config.id
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectPreset(p.id)
                      setDrawer(null)
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                      isActive
                        ? "border-sand/60 bg-sand-container/35"
                        : "border-line bg-surface-2/60 hover:border-sand/50"
                    }`}
                  >
                    <div className="flex shrink-0 items-center -space-x-1.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-[#1b1f26] p-1">
                        {w1Icon ? (
                          <img src={w1Icon} alt="" className="h-full w-full object-contain" />
                        ) : (
                          <span className="material-symbols-outlined text-[16px] text-sand">swords</span>
                        )}
                      </div>
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-[#1b1f26] p-1">
                        {w2Icon ? (
                          <img src={w2Icon} alt="" className="h-full w-full object-contain" />
                        ) : (
                          <span className="material-symbols-outlined text-[16px] text-ink-muted">swords</span>
                        )}
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[13px] font-semibold text-ink">{p.name}</span>
                        <span className="shrink-0 rounded bg-surface px-2 py-0.5 font-data text-[10px] font-medium text-sand">
                          {p.region === "global" ? "Global" : "CN"}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-ink-muted">{p.subtitle}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="border-t border-line pt-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Quick Weapon Selector
            </h3>
            <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <span className="text-[12px] text-ink-muted">Main Weapon</span>
                <IconSelect
                  ariaLabel="Primary Weapon"
                  options={weaponOptions}
                  value={config.weaponId}
                  onChange={nextW1 => onSelectWeaponPair(nextW1, config.secondaryWeaponId)}
                />
              </div>

              <div className="space-y-1">
                <span className="text-[12px] text-ink-muted">Secondary Weapon</span>
                <IconSelect
                  ariaLabel="Offhand Weapon"
                  options={weaponOptions}
                  value={config.secondaryWeaponId}
                  onChange={nextW2 => onSelectWeaponPair(config.weaponId, nextW2)}
                />
              </div>
            </div>
          </div>

          <div className="border-t border-line pt-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Popular Combos (One-Click Pair)
            </h3>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {popularCombos.map(combo => {
                const icon1 = weaponIconUrl(combo.primary.id)
                const icon2 = weaponIconUrl(combo.secondary.id)
                const isPairActive =
                  combo.primary.id === config.weaponId && combo.secondary.id === config.secondaryWeaponId
                return (
                  <button
                    key={combo.key}
                    type="button"
                    onClick={() => {
                      onSelectWeaponPair(combo.primary.id, combo.secondary.id)
                      setDrawer(null)
                    }}
                    className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors ${
                      isPairActive
                        ? "border-sand/60 bg-sand-container/35"
                        : "border-line bg-surface-2/50 hover:border-sand/50"
                    }`}
                  >
                    <div className="flex shrink-0 items-center -space-x-1.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-[#1b1f26] p-1">
                        {icon1 ? (
                          <img src={icon1} alt={combo.primary.name} className="h-full w-full object-contain" />
                        ) : (
                          <span className="material-symbols-outlined text-[15px] text-sand">swords</span>
                        )}
                      </div>
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-[#1b1f26] p-1">
                        {icon2 ? (
                          <img src={icon2} alt={combo.secondary.name} className="h-full w-full object-contain" />
                        ) : (
                          <span className="material-symbols-outlined text-[15px] text-ink-muted">swords</span>
                        )}
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12px] font-semibold text-ink">
                        {combo.primary.name} + {combo.secondary.name}
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] text-ink-muted">
                        <span className="font-data text-sand">{combo.tierLabel}</span>
                        <span>·</span>
                        <span className="truncate">{PATH_LABELS[combo.primary.path]}</span>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </SlideOverDrawer>

      {/* DRAWER: Marginal Upgrades & Stat Recommendations */}
      <SlideOverDrawer
        open={drawer === "advice"}
        onClose={() => setDrawer(null)}
        title="How to Improve DPS"
        subtitle={`Marginal roll value measured against ${enemy.id}`}
        width="lg"
      >
        <div className="space-y-6">
          <div>
            <h3 className="text-[12px] font-semibold uppercase tracking-wider text-ink-muted">Cap & Audit Diagnostics</h3>
            <div className="mt-2.5 space-y-2">
              {recommendations.map(rec => (
                <div key={rec.id} className="rounded-xl border border-line bg-surface-2/60 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-ink">{rec.title}</span>
                    <span
                      className={`rounded px-2 py-0.5 font-data text-[10px] font-semibold uppercase ${
                        rec.status === "optimal"
                          ? "bg-sage-container text-sage"
                          : rec.status === "overcapped"
                            ? "bg-rose-container text-rose"
                            : "bg-sand-container text-sand"
                      }`}
                    >
                      {rec.status}
                    </span>
                  </div>
                  <div className="mt-1 font-data text-[11px] text-ink-muted">
                    {rec.currentText} · Target: {rec.targetText}
                  </div>
                  <p className="mt-1.5 text-[12px] text-ink-muted">{rec.advice}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-[12px] font-semibold uppercase tracking-wider text-ink-muted">
              DPS Gain Per Max Affix Roll
            </h3>
            <div className="mt-2.5 space-y-2">
              {marginalUpgrades.map(row => (
                <div
                  key={row.stat}
                  className="flex items-center justify-between rounded-xl border border-line bg-surface-2/50 px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-[13px] font-medium text-ink">{row.deltaLabel}</div>
                    <div className="text-[11px] capitalize text-ink-subtle">{row.priority} priority</div>
                  </div>
                  <div className="text-right font-data">
                    <div className="text-[13px] font-semibold text-sage">+{formatNum(row.dpsGain, 1)} DPS</div>
                    <div className="text-[11px] text-ink-muted">+{row.dpsGainPct.toFixed(2)}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SlideOverDrawer>

      {/* DRAWER: Loadout, Inner Ways & Consumables */}
      <SlideOverDrawer
        open={drawer === "loadout"}
        onClose={() => setDrawer(null)}
        title="Inner Ways & Consumables"
        subtitle="Cumulative tier scaling (T0–T6) + Divinecraft / Script / Food"
        width="lg"
      >
        <div className="space-y-6">
          <div>
            <h3 className="text-[12px] font-semibold uppercase tracking-wider text-ink-muted">Equipped Inner Ways</h3>
            <div className="mt-2.5 space-y-2.5">
              {[0, 1, 2, 3].map(idx => {
                const slot = config.innerWays[idx] ?? { id: "", tier: 5 }
                return (
                  <div key={`iw-slot-${idx}`} className="flex items-center gap-2 rounded-xl border border-line bg-surface-2/50 p-2.5">
                    <div className="min-w-0 flex-1">
                      <IconSelect
                        size="sm"
                        ariaLabel={`Inner Way Slot ${idx + 1}`}
                        options={innerWayOptions}
                        value={slot.id}
                        onChange={nextId => onUpdateInnerWay(idx, nextId, slot.tier)}
                      />
                    </div>
                    <div className="w-24 shrink-0">
                      <IconSelect
                        size="sm"
                        ariaLabel={`Inner Way ${idx + 1} Tier`}
                        options={innerWayTierOptions}
                        value={String(slot.tier)}
                        onChange={nextTier => onUpdateInnerWay(idx, slot.id, Number(nextTier))}
                        searchable={false}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <span className="text-[12px] font-medium text-ink-muted">Divinecraft</span>
              <IconSelect
                ariaLabel="Divinecraft"
                options={divinecraftOptions}
                value={config.conditions.divinecraft}
                onChange={v => onUpdateConditions({ divinecraft: v as CombatConditions["divinecraft"] })}
                searchable={false}
              />
            </div>

            <div className="space-y-1">
              <span className="text-[12px] font-medium text-ink-muted">Tactical Script</span>
              <IconSelect
                ariaLabel="Tactical Script"
                options={scriptOptions}
                value={config.conditions.script}
                onChange={v => onUpdateConditions({ script: v as CombatConditions["script"] })}
              />
            </div>

            <div className="space-y-1">
              <span className="text-[12px] font-medium text-ink-muted">Bow / Ring Set</span>
              <IconSelect
                ariaLabel="Bow / Ring Set"
                options={bowRingOptions}
                value={config.conditions.bowRingSet}
                onChange={v => onUpdateConditions({ bowRingSet: v as CombatConditions["bowRingSet"] })}
                searchable={false}
              />
            </div>

            <div className="space-y-1">
              <span className="text-[12px] font-medium text-ink-muted">Combat Food</span>
              <IconSelect
                ariaLabel="Combat Food"
                options={foodOptions}
                value={config.conditions.foodBuff}
                onChange={v => onUpdateConditions({ foodBuff: v as CombatConditions["foodBuff"] })}
                searchable={false}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                ["includeArsenal", "Include Arsenal"],
                ["includeOddities", "Include Oddities"],
                ["includeAttributeConversions", "Attr Conversions"],
                ["useMedicine", "Medicine Active"],
              ] as const
            ).map(([field, label]) => (
              <label
                key={field}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-surface-2/50 px-3 py-2.5 text-[13px] text-ink"
              >
                <input
                  type="checkbox"
                  checked={config.conditions[field]}
                  onChange={e => onUpdateConditions({ [field]: e.target.checked })}
                  className="h-4 w-4 accent-[#e0c9a0]"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>
      </SlideOverDrawer>

      {/* DRAWER: Conditions & BT17-25 */}
      <SlideOverDrawer
        open={drawer === "conditions"}
        onClose={() => setDrawer(null)}
        title="Enemy & Combat Conditions"
        subtitle="Set Breakthrough bracket and boss conditional triggers"
      >
        <div className="space-y-5">
          <div className="space-y-1">
            <span className="text-[12px] font-medium text-ink-muted">Breakthrough Bracket</span>
            <IconSelect
              ariaLabel="Condition Breakthrough Bracket"
              options={bracketOptions}
              value={config.conditions.enemyBracket}
              onChange={v => onSelectBracket(v as EnemyLevelBracket)}
              searchable={false}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                ["isBossTarget", "Boss Target"],
                ["parryCancelMystic", "Parry-Cancel Mystic"],
                ["hasHpShield", "Qi Shield Active"],
                ["isTargetExhausted", "Target Qi Exhausted"],
                ["isTargetControlled", "Target Controlled"],
                ["targetBelow40Qi", "Target <40% Qi"],
                ["targetAbove60Qi", "Target >60% Qi"],
                ["targetBelow40Hp", "Target <40% HP"],
              ] as const
            ).map(([field, label]) => (
              <label
                key={field}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-surface-2/50 px-3 py-2.5 text-[13px] text-ink"
              >
                <input
                  type="checkbox"
                  checked={config.conditions[field]}
                  onChange={e => onUpdateConditions({ [field]: e.target.checked })}
                  className="h-4 w-4 accent-[#e0c9a0]"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>
      </SlideOverDrawer>

      {/* DRAWER: Full Stat Sheet & Direct Overrides */}
      <SlideOverDrawer
        open={drawer === "stats"}
        onClose={() => setDrawer(null)}
        title="Full Stat Sheet & Direct Overrides"
        subtitle="Inspect resolved values or override exact sheet numbers"
        width="lg"
      >
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand/30 bg-sand-container/30 p-3.5">
            <div>
              <div className="text-[13px] font-semibold text-ink">Direct Sheet Override Mode</div>
              <div className="text-[11px] text-ink-muted">
                Bypass gear aggregation to test raw stats directly or scan your Character Details screenshot
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenScanner("stats")}
                className="flex items-center gap-1.5 rounded-lg border border-sand/50 bg-surface px-3 py-1.5 text-[12px] font-medium text-sand hover:bg-sand-container/40"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Scan Stats Sheet</span>
              </button>
              <input
                type="checkbox"
                aria-label="Enable Direct Override"
                checked={config.directOverride.enabled}
                onChange={e => onUpdateDirectOverride({ enabled: e.target.checked })}
                className="h-5 w-5 accent-[#e0c9a0]"
              />
            </div>
          </div>

          {config.directOverride.enabled && (
            <div className="space-y-3 rounded-xl border border-line bg-surface-2/40 p-4">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-sand">Override Inputs</span>
                <button
                  type="button"
                  onClick={onResetDirectOverride}
                  className="text-[11px] text-ink-muted hover:text-ink hover:underline"
                >
                  Reset defaults
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {(
                  [
                    ["minPhysAtk", "Min Phys ATK"],
                    ["maxPhysAtk", "Max Phys ATK"],
                    ["maxPathAtk", "Max Path ATK"],
                    ["precisionRatePct", "Raw Precision %"],
                    ["critRatePct", "Raw Crit %"],
                    ["directCritRatePct", "Direct Crit %"],
                    ["affinityRatePct", "Raw Affinity %"],
                    ["critDmgBonusPct", "Crit DMG %"],
                    ["penetration", "Phys Pen"],
                  ] as const
                ).map(([field, label]) => (
                  <label key={field} className="space-y-1">
                    <span className="text-[11px] text-ink-muted">{label}</span>
                    <input
                      type="number"
                      step="0.5"
                      value={config.directOverride[field]}
                      onChange={e => onUpdateDirectOverride({ [field]: Number(e.target.value) || 0 })}
                      className="w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 font-data text-[12px] text-ink focus:border-sand focus:outline-none"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Resolved Combat Stat Readout */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[
              ["Min–Max Phys ATK", `${formatNum(resolved.minPhysAtk)}–${formatNum(resolved.maxPhysAtk)}`],
              ["Min–Max Path ATK", `${formatNum(resolved.minPathAtk)}–${formatNum(resolved.maxPathAtk)}`],
              ["Formless ATK", formatNum(resolved.formlessAtk)],
              ["Agility / Power / Mom", `${formatNum(resolved.agility)} / ${formatNum(resolved.power)} / ${formatNum(resolved.momentum)}`],
              ["Effective Precision", `${resolved.effectivePrecisionPct.toFixed(1)}%`],
              ["Final Crit / Affinity", `${resolved.finalCritPct.toFixed(1)}% / ${resolved.finalAffinityPct.toFixed(1)}%`],
              ["Crit DMG Multiplier", `×${damage.critMultiplier.toFixed(2)}`],
              ["Affinity Multiplier", `×${damage.affinityMultiplier.toFixed(2)}`],
              ["Physical Penetration", resolved.penetration.toFixed(1)],
              ["Weapon DMG Boost", `+${resolved.weaponDmgBoostPct.toFixed(1)}%`],
              ["Charged / Mystic Boost", `+${resolved.chargedDmgBoostPct.toFixed(1)}% / +${resolved.mysticDmgBoostPct.toFixed(1)}%`],
              ["Hawkwing Exp Stacks", resolved.expectedHawkwingStacks.toFixed(2)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-line bg-surface-2/40 p-3">
                <div className="text-[11px] text-ink-subtle">{label}</div>
                <div className="mt-0.5 font-data text-[13px] font-semibold text-ink">{value}</div>
              </div>
            ))}
          </div>
        </div>
      </SlideOverDrawer>
    </div>
  )
}
