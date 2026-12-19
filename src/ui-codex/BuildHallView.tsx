import {
  Camera,
  ChevronRight,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Swords,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"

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
import { CodexDrawer } from "./CodexDrawer"
import { CodexSelect, type CodexSelectOption } from "./CodexSelect"
import { ConditionGlyph, MetricGlyph, PathBadgeIcon, setIconUrl, weaponIconUrl } from "./icons"
import { ArmillaryRing, ChopSeal, CornerFiligree, ScrollDivider } from "./Ornaments"

type DrawerKind = null | "presets" | "advice" | "loadout" | "conditions" | "stats"

function formatNum(value: number, digits = 0): string {
  return value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

function splitDps(value: number): { whole: string; frac: string } {
  const safe = Number.isFinite(value) ? value : 0
  const fixed = safe.toFixed(1)
  const [intPart, decPart] = fixed.split(".")
  const whole = Number(intPart).toLocaleString("en-US")
  return { whole, frac: decPart ?? "0" }
}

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

function gradeSealTone(grade: string): "cinnabar" | "gold" | "celadon" | "indigo" {
  if (grade.startsWith("S")) return "cinnabar"
  if (grade.startsWith("A")) return "gold"
  if (grade.startsWith("B")) return "celadon"
  return "indigo"
}

function useIsSmUp(): boolean {
  const [isSmUp, setIsSmUp] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 640px)").matches : true,
  )
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)")
    const onChange = (event: MediaQueryListEvent) => setIsSmUp(event.matches)
    setIsSmUp(mq.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])
  return isSmUp
}

export function BuildHallView({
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
  onJumpToStats: () => void
  onOpenScanner: (mode: "auto" | "gear" | "stats") => void
}) {
  const [drawer, setDrawer] = useState<DrawerKind>(null)
  const isSmUp = useIsSmUp()

  const primaryWeapon = WEAPONS.find(w => w.id === config.weaponId) ?? WEAPONS[0]
  const secondaryWeapon = WEAPONS.find(w => w.id === config.secondaryWeaponId) ?? WEAPONS[1]
  const primaryWeaponSprite = weaponIconUrl(primaryWeapon.id)
  const secondaryWeaponSprite = weaponIconUrl(secondaryWeapon.id)
  const resolved = damage.resolved

  const mainDps = config.rotation.length > 0 ? rotation.rotationDps : damage.dps
  const dpsParts = splitDps(mainDps)
  const topUpgrade = marginalUpgrades[0]
  const overcapIssue = recommendations.find(r => r.status === "overcapped")
  const primaryInsight = overcapIssue
    ? overcapIssue.advice
    : topUpgrade && topUpgrade.dpsGain > 0
      ? `${topUpgrade.deltaLabel} adds +${formatNum(topUpgrade.dpsGain, 1)} DPS (+${topUpgrade.dpsGainPct.toFixed(2)}%) against ${enemy.id}.`
      : `Measured across ${config.rotation.length} rotation steps versus Lv.${enemy.soloLevel} target.`

  const activeIwCount = config.innerWays.filter(i => Boolean(i.id)).length
  const precisionWastePct = Math.max(0, resolved.uncappedPrecisionPct - 100)
  const critWastePct = damage.probabilities.critSqueezedPct
  const mainPathLabel = PATH_LABELS[primaryWeapon.path]

  const weaponAccSlots = config.gearSlots.filter(
    g => g.slotId === "weapon1" || g.slotId === "weapon2" || g.slotId === "disc" || g.slotId === "pendant",
  )
  const armorSlots = config.gearSlots.filter(
    g => g.slotId === "helmet" || g.slotId === "armor" || g.slotId === "greaves" || g.slotId === "wristguards",
  )
  const weaponSetSprite = setIconUrl(dominantSetId(weaponAccSlots))
  const armorSetSprite = setIconUrl(dominantSetId(armorSlots))

  const statRows = [
    {
      metric: "precision" as const,
      label: "Hit Accuracy",
      subtitle: `Sheet ${resolved.rawPrecisionPct.toFixed(1)}% → ${resolved.effectivePrecisionPct.toFixed(1)}% effective`,
      display: `${resolved.effectivePrecisionPct.toFixed(1)}%`,
      capLabel: "100.0%",
      barPct: Math.min(100, resolved.effectivePrecisionPct),
      wastePct: precisionWastePct > 0.5 ? Math.min(18, precisionWastePct) : 0,
      fillClass: "bg-celadon",
      valueClass: "text-celadon",
    },
    {
      metric: "crit" as const,
      label: "Critical Chance",
      subtitle: `Base + Direct ${resolved.directCritPct.toFixed(1)}% bonus`,
      display: `${resolved.finalCritPct.toFixed(1)}%`,
      capLabel: "80–100%",
      barPct: Math.min(100, resolved.finalCritPct),
      wastePct: critWastePct > 0.5 ? Math.min(18, critWastePct) : 0,
      fillClass: "bg-gold",
      valueClass: "text-gold",
    },
    {
      metric: "affinity" as const,
      label: "Affinity Chance",
      subtitle: `Converted ${resolved.cappedAffinityPct.toFixed(1)}% + Direct ${resolved.directAffinityPct.toFixed(1)}%`,
      display: `${resolved.finalAffinityPct.toFixed(1)}%`,
      capLabel: "100.0%",
      barPct: Math.min(100, resolved.finalAffinityPct),
      wastePct: 0,
      fillClass: "bg-indigo",
      valueClass: "text-indigo",
    },
    {
      metric: "attack" as const,
      label: "Attack Power",
      subtitle: `${mainPathLabel} ${formatNum(resolved.minPathAtk)}–${formatNum(resolved.maxPathAtk)} · Pen ${resolved.penetration.toFixed(1)}`,
      display: formatNum(resolved.maxPhysAtk),
      capLabel: `Bench ${formatNum(enemy.physAtkBenchmark)}`,
      barPct: Math.min(100, (resolved.maxPhysAtk / Math.max(1, enemy.physAtkBenchmark)) * 100),
      wastePct: 0,
      fillClass: "bg-gradient-to-r from-gold/70 to-gold-bright",
      valueClass: "text-ink",
    },
  ]

  const outcomeSeals = [
    {
      id: "glancing",
      seal: "擦",
      label: "Glancing",
      pct: damage.probabilities.abrasion * 100,
      sealTone: "cinnabar" as const,
      valueClass: "text-cinnabar",
      metric: "abrasion" as const,
    },
    {
      id: "normal",
      seal: "普",
      label: "Normal",
      pct: damage.probabilities.normal * 100,
      sealTone: "gold" as const,
      valueClass: "text-ink",
      metric: "normal" as const,
    },
    {
      id: "critical",
      seal: "暴",
      label: "Critical",
      pct: damage.probabilities.crit * 100,
      sealTone: "gold" as const,
      valueClass: "text-gold",
      metric: "crit" as const,
    },
    {
      id: "affinity",
      seal: "会",
      label: "Affinity",
      pct: damage.probabilities.affinity * 100,
      sealTone: "indigo" as const,
      valueClass: "text-indigo",
      metric: "affinity" as const,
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
        tierLabel: w.releasedGlobal ? `GL ${w.globalTier}` : `CN ${w.cnTier}`,
      })
      if (combos.length >= 6) break
    }
    return combos
  }, [])

  const bracketOptions: CodexSelectOption[] = useMemo(
    () =>
      ENEMY_BRACKETS.map(b => ({
        value: b.id,
        label: `${b.id} · Solo Lv.${b.soloLevel}`,
        subLabel: `Lv.${b.gearTier} Gear · Def ${b.defense} · Judge ${b.judgementResistancePct}%`,
        icon: <ConditionGlyph kind="bracket" className="h-4 w-4" />,
      })),
    [],
  )

  const weaponOptions: CodexSelectOption[] = useMemo(
    () =>
      WEAPONS.map(w => {
        const spr = weaponIconUrl(w.id)
        return {
          value: w.id,
          label: w.name,
          subLabel: `${w.subPathLabel} · ${w.role}`,
          badge: w.releasedGlobal ? w.globalTier : `CN ${w.cnTier}`,
          icon: spr ? (
            <img src={spr} alt="" className="codex-sprite-img h-5 w-5 object-contain" />
          ) : (
            <PathBadgeIcon pathId={w.path} className="h-4 w-4" />
          ),
        }
      }),
    [],
  )

  const innerWayOptions: CodexSelectOption[] = useMemo(
    () => [
      {
        value: "",
        label: "Empty Slot",
        icon: <ConditionGlyph kind="innerWay" className="h-4 w-4 opacity-45" />,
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

  const innerWayTierOptions: CodexSelectOption[] = useMemo(
    () =>
      [0, 1, 2, 3, 4, 5, 6].map(t => ({
        value: String(t),
        label: `Tier ${t}`,
        icon: <ConditionGlyph kind="tier" className="h-3.5 w-3.5" />,
      })),
    [],
  )

  const divinecraftOptions: CodexSelectOption[] = useMemo(
    () =>
      DIVINECRAFT_OPTIONS.map(opt => ({
        value: opt.id,
        label: opt.label,
        subLabel: opt.note,
        icon: <ConditionGlyph kind="divinecraft" id={opt.id} className="h-4 w-4" />,
      })),
    [],
  )

  const scriptOptions: CodexSelectOption[] = useMemo(
    () =>
      SCRIPT_OPTIONS.map(opt => ({
        value: opt.id,
        label: opt.label,
        subLabel: opt.note,
        icon: <ConditionGlyph kind="script" className="h-4 w-4" />,
      })),
    [],
  )

  const bowRingOptions: CodexSelectOption[] = useMemo(
    () =>
      BOW_RING_OPTIONS.map(opt => ({
        value: opt.id,
        label: opt.label,
        subLabel: opt.note,
        icon: <ConditionGlyph kind="bowRing" className="h-4 w-4" />,
      })),
    [],
  )

  const foodOptions: CodexSelectOption[] = useMemo(
    () =>
      FOOD_OPTIONS.map(opt => ({
        value: opt.id,
        label: opt.label,
        subLabel: opt.note,
        icon: <ConditionGlyph kind="food" className="h-4 w-4" />,
      })),
    [],
  )

  return (
    <div className="space-y-8">
      {/* Subtle Top Ledger Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawer("presets")}
            className="codex-btn-ink flex min-w-0 max-w-full items-center gap-2.5 px-3.5 py-2 text-left"
          >
            <ChopSeal text="谱" tone="gold" size="xs" />
            <span className="truncate font-ui text-[13px] font-semibold text-ink">
              {config.name}
            </span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-gold" />
          </button>

          <span className="hidden items-center gap-2 font-ui text-[13px] leading-snug text-ink-muted sm:inline-flex">
            <span className="h-1 w-1 rotate-45 bg-gold/60" aria-hidden="true" />
            {config.rotation.length} sequence steps · {rotation.totalDurationSec.toFixed(1)}s cycle
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {config.directOverride.enabled && (
            <button
              type="button"
              onClick={() => setDrawer("stats")}
              className="inline-flex items-center gap-1.5 rounded-[2px] border border-indigo/55 bg-indigo-wash px-3 py-2 font-ui text-[11.5px] font-semibold tracking-[0.08em] uppercase text-indigo transition-colors hover:border-indigo"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Custom Sheet</span>
            </button>
          )}
          <div className="w-[190px] sm:w-[210px]">
            <CodexSelect
              size="sm"
              ariaLabel="Breakthrough Tier"
              options={bracketOptions}
              value={config.conditions.enemyBracket}
              onChange={val => onSelectBracket(val as EnemyLevelBracket)}
              searchable={false}
              maxMenuWidth={300}
            />
          </div>
        </div>
      </div>

      {/* 1. MONUMENTAL ASYMMETRIC IMPERIAL HALL HERO */}
      <section className="codex-plaque-double overflow-hidden">
        <CornerFiligree size={14} />

        <div className="grid grid-cols-1 gap-8 p-6 sm:p-9 lg:grid-cols-12 lg:gap-10 lg:p-10">
          {/* Left: Centerpiece Armillary + DPS Readout (7 cols) */}
          <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-center lg:col-span-7 lg:gap-10">
            <ArmillaryRing pct={graduation.graduationPct} size={isSmUp ? 236 : 200}>
              <ChopSeal
                text={graduation.grade}
                tone={gradeSealTone(graduation.grade)}
                size="lg"
                title={`Build Grade ${graduation.grade} — ${graduation.tierLabel}`}
              />
              <span className="mt-2.5 font-ui text-[11px] font-semibold tracking-[0.08em] uppercase text-ink-muted">
                {graduation.tierLabel}
              </span>
              <span className="mt-1 font-data text-[12px] font-medium text-gold">
                {Math.round(graduation.graduationPct)}% of BiS
              </span>
            </ArmillaryRing>

            <div className="flex min-w-0 flex-1 flex-col items-center text-center sm:items-start sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="font-ui text-[11.5px] font-semibold tracking-[0.08em] uppercase text-gold">
                  Expected DPS
                </span>
                <span className="h-1 w-1 rotate-45 bg-gold/55" aria-hidden="true" />
                <span className="font-data text-[11.5px] font-medium uppercase text-ink-subtle">{enemy.id}</span>
              </div>

              <div className="mt-2 flex items-baseline justify-center sm:justify-start">
                <h1 className="font-data text-[40px] leading-none font-semibold tracking-tight text-ink sm:text-[52px]">
                  {dpsParts.whole}
                </h1>
                <span className="font-data text-[22px] leading-none font-medium text-gold/80 sm:text-[26px]">
                  .{dpsParts.frac}
                </span>
              </div>

              <p className="mt-3.5 max-w-[440px] font-ui text-[14px] leading-relaxed text-ink-muted">
                {primaryInsight}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                <button
                  type="button"
                  onClick={onJumpToGear}
                  className="codex-btn-gold inline-flex items-center gap-2 px-5 py-2.5 text-[12px] font-semibold"
                >
                  <span>Open Armory</span>
                  <span aria-hidden="true">→</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenScanner("auto")}
                  className="codex-btn-seal inline-flex items-center gap-2 px-4 py-2.5 font-ui text-[12.5px] font-semibold"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>Scan Picture</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right: Dual-Weapon Exhibition Pedestal + Ruled 3-Step Index (5 cols) */}
          <div className="flex flex-col justify-between gap-7 border-t border-line pt-7 lg:col-span-5 lg:border-t-0 lg:border-l lg:border-line/70 lg:pt-0 lg:pl-10">
            {/* Dual-Weapon Pedestal */}
            <div>
              <div className="flex items-center justify-between gap-2 pb-4">
                <span className="font-ui text-[11.5px] font-semibold tracking-[0.08em] uppercase text-ink-subtle">
                  Weapon Exhibition
                </span>
                <span className="font-data text-[12px] font-medium text-gold">
                  BiS {formatNum(graduation.bisReferenceDps, 0)} DPS
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                {[
                  { weapon: primaryWeapon, sprite: primaryWeaponSprite, roleLabel: "Primary" },
                  { weapon: secondaryWeapon, sprite: secondaryWeaponSprite, roleLabel: "Secondary" },
                ].map(({ weapon: w, sprite, roleLabel }) => (
                  <button
                    key={`${roleLabel}-${w.id}`}
                    type="button"
                    onClick={() => setDrawer("presets")}
                    className="group flex flex-col items-center gap-3 rounded-[3px] border border-transparent bg-panel-sunken/70 px-4 py-4 text-center transition-colors hover:border-gold/45 hover:bg-panel-raised/70"
                  >
                    <div className="codex-sprite-well flex h-16 w-16 items-center justify-center p-2 transition-transform group-hover:scale-105">
                      {sprite ? (
                        <img src={sprite} alt={w.name} className="codex-sprite-img h-full w-full object-contain" />
                      ) : (
                        <PathBadgeIcon pathId={w.path} className="h-7 w-7" />
                      )}
                    </div>
                    <div className="min-w-0 w-full">
                      <div className="font-ui text-[11px] font-semibold tracking-[0.08em] uppercase text-gold">
                        {roleLabel}
                      </div>
                      <div className="mt-1 font-ui text-[13.5px] font-semibold leading-snug text-ink group-hover:text-gold">
                        {w.name}
                      </div>
                      <div className="mt-0.5 truncate font-ui text-[13px] leading-snug text-ink-muted">
                        {w.subPathLabel}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Ruled 3-Step Codex Index (No boxy cards!) */}
            <nav aria-label="Build steps" className="divide-y divide-line border-t border-line pt-1">
              <button
                type="button"
                onClick={() => setDrawer("presets")}
                className="group -mx-2.5 flex w-[calc(100%+1.25rem)] items-center gap-4 rounded-[2px] px-2.5 py-4 text-left transition-colors hover:bg-gold-wash/45"
              >
                <span className="w-7 shrink-0 font-display text-[14px] font-semibold tracking-[0.04em] text-gold">
                  I.
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-[14px] font-semibold leading-snug tracking-[0.02em] text-ink group-hover:text-gold">
                    Select Build
                  </div>
                  <div className="mt-0.5 truncate font-ui text-[13px] leading-snug text-ink-muted">
                    {config.name} · {activeIwCount}/4 Inner Ways
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-gold" />
              </button>

              <button
                type="button"
                onClick={onJumpToGear}
                className="group -mx-2.5 flex w-[calc(100%+1.25rem)] items-center gap-4 rounded-[2px] px-2.5 py-4 text-left transition-colors hover:bg-gold-wash/45"
              >
                <span className="w-7 shrink-0 font-display text-[14px] font-semibold tracking-[0.04em] text-celadon">
                  II.
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-[14px] font-semibold leading-snug tracking-[0.02em] text-ink group-hover:text-gold">
                    Forged Weapons &amp; Armor
                  </div>
                  <div className="mt-0.5 truncate font-ui text-[13px] leading-snug text-ink-muted">
                    {config.gearSlots.length}/8 slots ·{" "}
                    {resolved.activeWeaponSetName === resolved.activeArmorSetName
                      ? resolved.activeWeaponSetName
                      : `${resolved.activeWeaponSetName} & ${resolved.activeArmorSetName}`}
                  </div>
                </div>
                <div className="hidden shrink-0 items-center -space-x-1 sm:flex">
                  {weaponSetSprite && (
                    <span className="codex-sprite-well flex h-6 w-6 items-center justify-center p-0.5">
                      <img src={weaponSetSprite} alt="" className="codex-sprite-img h-full w-full object-contain" />
                    </span>
                  )}
                  {armorSetSprite && (
                    <span className="codex-sprite-well flex h-6 w-6 items-center justify-center p-0.5">
                      <img src={armorSetSprite} alt="" className="codex-sprite-img h-full w-full object-contain" />
                    </span>
                  )}
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-gold" />
              </button>

              <button
                type="button"
                onClick={onJumpToStats}
                className="group -mx-2.5 flex w-[calc(100%+1.25rem)] items-center gap-4 rounded-[2px] px-2.5 py-4 text-left transition-colors hover:bg-gold-wash/45"
              >
                <span className="w-7 shrink-0 font-display text-[14px] font-semibold tracking-[0.04em] text-indigo">
                  III.
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-[14px] font-semibold leading-snug tracking-[0.02em] text-ink group-hover:text-gold">
                    Character Stats Ledger
                  </div>
                  <div className="mt-0.5 truncate font-ui text-[13px] leading-snug text-ink-muted">
                    {config.directOverride.enabled ? "Custom Sheet Active" : "Derived from Gear"} ·{" "}
                    <span className="font-data text-[12px]">
                      {formatNum(resolved.minPhysAtk)}–{formatNum(resolved.maxPhysAtk)}
                    </span>{" "}
                    ATK
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-gold" />
              </button>
            </nav>
          </div>
        </div>
      </section>

      {/* 2. SCROLL DIVIDER */}
      <ScrollDivider label="Key Combat Numbers" />

      {/* 3. CALLIGRAPHIC STAT RIBBON */}
      <section className="codex-plaque overflow-hidden">
        <CornerFiligree size={10} />

        <div className="codex-rule-b flex flex-wrap items-center justify-between gap-4 bg-panel-raised/35 px-6 py-5 sm:px-7">
          <p className="font-ui text-[13.5px] leading-relaxed text-ink-muted">
            Horizontal ink gauges against {enemy.id} benchmarks — cinnabar hatching marks wasted overcap.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawer("stats")}
              className="codex-btn-ink px-3.5 py-2 font-ui text-[12px] font-semibold text-ink-muted"
            >
              Quick Sheet
            </button>
            <button
              type="button"
              onClick={onJumpToStats}
              className="codex-btn-ink border-gold/55 px-4 py-2 font-ui text-[12px] font-semibold text-gold"
            >
              Edit Character Numbers →
            </button>
          </div>
        </div>

        {/* 4 Ink-Wash Gauges */}
        <div className="space-y-5 p-6 sm:p-7">
          {statRows.map(row => (
            <div key={row.label} className="space-y-2.5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-3">
                  <MetricGlyph metric={row.metric} className="mt-0.5 h-4 w-4 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-display text-[14px] font-semibold leading-snug tracking-[0.02em] text-ink">
                      {row.label}
                    </div>
                    <div className="mt-0.5 font-ui text-[13px] leading-relaxed text-ink-muted">
                      {row.subtitle}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-baseline gap-2 pt-0.5 font-data">
                  <span className={`text-[16px] font-semibold ${row.valueClass}`}>{row.display}</span>
                  <span className="text-[12px] text-ink-subtle">/ {row.capLabel}</span>
                </div>
              </div>

              <div className="relative flex h-[5px] w-full overflow-hidden rounded-full bg-panel-sunken">
                <FlexBar
                  className={`h-full transition-all duration-500 ${row.fillClass}`}
                  widthPct={Math.max(3, row.barPct - row.wastePct)}
                />
                {row.wastePct > 0 && (
                  <FlexBar
                    className="codex-hatch h-full border-l border-cinnabar"
                    widthPct={row.wastePct}
                    title={`Overcapped by ~${row.wastePct.toFixed(1)}%`}
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* 4 Engraved Hit Outcome Seals */}
        <div className="codex-rule-t grid grid-cols-2 divide-y divide-line bg-panel-sunken/35 sm:grid-cols-4 sm:divide-y-0 sm:divide-x">
          {outcomeSeals.map(seal => (
            <div key={seal.id} className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <ChopSeal text={seal.seal} tone={seal.sealTone} size="sm" />
                <div className="min-w-0">
                  <div className="font-ui text-[12px] font-semibold tracking-[0.04em] text-ink-muted">
                    {seal.label}
                  </div>
                  <div className={`mt-0.5 font-data text-[15px] font-semibold leading-tight ${seal.valueClass}`}>
                    {seal.pct.toFixed(1)}%
                  </div>
                </div>
              </div>
              <MetricGlyph metric={seal.metric} className="hidden h-4 w-4 shrink-0 opacity-60 lg:block" />
            </div>
          ))}
        </div>
      </section>

      {/* 4. NEXT BEST MOVE PLAQUE */}
      <section className="codex-plaque-elevated overflow-hidden p-6 sm:p-7">
        <CornerFiligree size={12} tone={overcapIssue ? "cinnabar" : "gold"} />

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex min-w-0 items-start gap-4">
            <ChopSeal
              text="策"
              tone={overcapIssue ? "cinnabar" : "gold"}
              size="lg"
              title="Strategic Counsel"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-ui text-[11.5px] font-semibold tracking-[0.08em] uppercase text-gold">
                  Next Best Move
                </span>
                {overcapIssue && (
                  <span className="inline-flex items-center gap-1 rounded-[2px] bg-cinnabar-wash px-2 py-0.5 font-ui text-[11px] font-semibold tracking-[0.04em] uppercase text-cinnabar">
                    <ShieldAlert className="h-3 w-3" />
                    Overcap
                  </span>
                )}
              </div>
              <h2 className="mt-1.5 font-display text-[17px] font-semibold leading-snug tracking-[0.02em] text-ink sm:text-[19px]">
                {overcapIssue
                  ? overcapIssue.title
                  : topUpgrade
                    ? `Prioritize ${topUpgrade.deltaLabel}`
                    : "Review upgrade priorities"}
              </h2>
              <p className="mt-1.5 max-w-[620px] font-ui text-[14px] leading-relaxed text-ink-muted">
                {overcapIssue
                  ? overcapIssue.advice
                  : topUpgrade
                    ? `Estimated +${formatNum(topUpgrade.dpsGain, 1)} DPS (+${topUpgrade.dpsGainPct.toFixed(2)}%) per max roll against ${enemy.id}.`
                    : "Open the counsel scroll to audit every cap and marginal roll gain."}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawer("advice")}
              className="codex-btn-gold inline-flex items-center gap-1.5 px-4 py-2.5 text-[12px] font-semibold"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>View Advice</span>
            </button>
            <button
              type="button"
              onClick={() => setDrawer("loadout")}
              className="codex-btn-ink px-4 py-2.5 font-ui text-[12.5px] font-semibold text-ink"
            >
              Open Loadout &amp; Buffs
            </button>
            <button
              type="button"
              onClick={() => setDrawer("conditions")}
              className="codex-btn-ink px-4 py-2.5 font-ui text-[12.5px] font-semibold text-ink-muted"
            >
              Enemy Rules
            </button>
          </div>
        </div>
      </section>

      {/* DRAWER 1: VISUAL BUILD GALLERY ("presets") */}
      <CodexDrawer
        open={drawer === "presets"}
        onClose={() => setDrawer(null)}
        title="Build Gallery"
        subtitle="Load a curated meta build or pair any two martial weapons"
        seal="谱"
        width="lg"
      >
        <div className="space-y-8">
          <div>
            <div className="mb-3.5 flex items-center justify-between gap-2">
              <span className="font-ui text-[11.5px] font-semibold tracking-[0.08em] uppercase text-ink-subtle">
                Curated Presets ({BUILD_PRESETS.length})
              </span>
              <span className="font-ui text-[13px] text-ink-muted">Click any scroll to equip</span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {BUILD_PRESETS.map(p => {
                const w1 = WEAPONS.find(w => w.id === p.config.weaponId)
                const w2 = WEAPONS.find(w => w.id === p.config.secondaryWeaponId)
                const w1Icon = weaponIconUrl(p.config.weaponId)
                const w2Icon = weaponIconUrl(p.config.secondaryWeaponId)
                const isActive =
                  p.id === config.id &&
                  p.config.weaponId === config.weaponId &&
                  p.config.secondaryWeaponId === config.secondaryWeaponId

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectPreset(p.id)
                      setDrawer(null)
                    }}
                    className={`codex-plaque flex flex-col gap-3 p-3.5 text-left transition-colors ${
                      isActive ? "border-gold bg-gold-wash/60" : "hover:border-gold/55 hover:bg-panel-raised/70"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex shrink-0 items-center -space-x-2">
                        <span className="codex-sprite-well flex h-11 w-11 items-center justify-center p-1.5">
                          {w1Icon ? (
                            <img src={w1Icon} alt={w1?.name ?? ""} className="codex-sprite-img h-full w-full object-contain" />
                          ) : (
                            <Swords className="h-4 w-4 text-gold" />
                          )}
                        </span>
                        <span className="codex-sprite-well flex h-11 w-11 items-center justify-center p-1.5">
                          {w2Icon ? (
                            <img src={w2Icon} alt={w2?.name ?? ""} className="codex-sprite-img h-full w-full object-contain" />
                          ) : (
                            <Swords className="h-4 w-4 text-ink-muted" />
                          )}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {isActive && <ChopSeal text="用" tone="cinnabar" size="xs" />}
                        <span
                          className={`rounded-[2px] px-2 py-0.5 font-ui text-[11px] font-semibold uppercase ${
                            p.region === "global"
                              ? "bg-celadon-wash text-celadon"
                              : "bg-gold-wash text-gold"
                          }`}
                        >
                          {p.region === "global" ? "Global" : "CN"}
                        </span>
                      </div>
                    </div>

                    <div className="min-w-0">
                      <div className="truncate font-display text-[14px] font-semibold leading-snug tracking-[0.02em] text-ink">
                        {p.name}
                      </div>
                      <p className="mt-1 line-clamp-2 font-ui text-[13px] leading-relaxed text-ink-muted">
                        {p.subtitle}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <ScrollDivider label="Quick Weapon Pair" />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <span className="font-ui text-[11.5px] font-semibold tracking-[0.08em] uppercase text-ink-subtle">
                Primary Weapon
              </span>
              <CodexSelect
                ariaLabel="Primary Weapon"
                options={weaponOptions}
                value={config.weaponId}
                onChange={nextW1 => onSelectWeaponPair(nextW1, config.secondaryWeaponId)}
              />
            </div>
            <div className="space-y-2">
              <span className="font-ui text-[11.5px] font-semibold tracking-[0.08em] uppercase text-ink-subtle">
                Secondary Weapon
              </span>
              <CodexSelect
                ariaLabel="Secondary Weapon"
                options={weaponOptions}
                value={config.secondaryWeaponId}
                onChange={nextW2 => onSelectWeaponPair(config.weaponId, nextW2)}
              />
            </div>
          </div>

          <div>
            <div className="mb-3 font-ui text-[11.5px] font-semibold tracking-[0.08em] uppercase text-ink-subtle">
              Popular Weapon Combos
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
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
                    className={`codex-plaque flex items-center gap-3 p-3.5 text-left transition-colors ${
                      isPairActive ? "border-gold bg-gold-wash/60" : "hover:border-gold/55"
                    }`}
                  >
                    <div className="flex shrink-0 items-center -space-x-1.5">
                      <span className="codex-sprite-well flex h-9 w-9 items-center justify-center p-1">
                        {icon1 ? (
                          <img src={icon1} alt={combo.primary.name} className="codex-sprite-img h-full w-full object-contain" />
                        ) : (
                          <PathBadgeIcon pathId={combo.primary.path} className="h-4 w-4" />
                        )}
                      </span>
                      <span className="codex-sprite-well flex h-9 w-9 items-center justify-center p-1">
                        {icon2 ? (
                          <img src={icon2} alt={combo.secondary.name} className="codex-sprite-img h-full w-full object-contain" />
                        ) : (
                          <PathBadgeIcon pathId={combo.secondary.path} className="h-4 w-4" />
                        )}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-ui text-[13.5px] font-semibold leading-snug text-ink">
                        {combo.primary.name} + {combo.secondary.name}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 font-ui text-[13px] text-ink-muted">
                        <span className="font-data text-[12px] text-gold">{combo.tierLabel}</span>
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
      </CodexDrawer>

      {/* DRAWER 2: ADVICE & MARGINAL UPGRADES ("advice") */}
      <CodexDrawer
        open={drawer === "advice"}
        onClose={() => setDrawer(null)}
        title="Upgrade Counsel"
        subtitle={`Cap diagnostics & max-roll DPS value against ${enemy.id}`}
        seal="策"
        width="lg"
      >
        <div className="space-y-8">
          <div>
            <div className="mb-3 font-ui text-[11.5px] font-semibold tracking-[0.08em] uppercase text-ink-subtle">
              Cap Diagnostics
            </div>
            <div className="space-y-3">
              {recommendations.map(rec => {
                const badgeSeal = rec.status === "optimal" ? "优" : rec.status === "overcapped" ? "溢" : "调"
                const sealTone =
                  rec.status === "optimal" ? "celadon" : rec.status === "overcapped" ? "cinnabar" : "gold"
                const statusLabel =
                  rec.status === "optimal" ? "Optimal" : rec.status === "overcapped" ? "Overcapped" : "Needs Work"
                return (
                  <div key={rec.id} className="codex-plaque p-3.5 sm:p-4">
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <ChopSeal text={badgeSeal} tone={sealTone} size="xs" />
                        <span className="truncate font-display text-[14px] font-semibold leading-snug tracking-[0.02em] text-ink">
                          {rec.title}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 font-ui text-[11.5px] font-semibold tracking-[0.06em] uppercase ${
                          rec.status === "optimal"
                            ? "text-celadon"
                            : rec.status === "overcapped"
                              ? "text-cinnabar"
                              : "text-gold"
                        }`}
                      >
                        {statusLabel}
                      </span>
                    </div>
                    <div className="mt-2 font-data text-[12px] text-ink-subtle">
                      {rec.currentText} <span className="mx-1 text-gold/60">·</span> Target {rec.targetText}
                    </div>
                    <p className="mt-2 font-ui text-[13.5px] leading-relaxed text-ink-muted">
                      {rec.advice}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>

          <div>
            <div className="mb-3 font-ui text-[11.5px] font-semibold tracking-[0.08em] uppercase text-ink-subtle">
              DPS Gain Per Max Roll
            </div>
            <div className="codex-plaque divide-y divide-line">
              {marginalUpgrades.map(row => (
                <div key={row.stat} className="flex items-baseline justify-between gap-3 px-4 py-3.5">
                  <div className="min-w-0">
                    <span className="font-ui text-[13.5px] font-semibold text-ink">
                      {row.deltaLabel}
                    </span>
                    <span
                      className={`ml-2 font-ui text-[11.5px] font-semibold tracking-[0.06em] uppercase ${
                        row.priority === "high"
                          ? "text-cinnabar"
                          : row.priority === "medium"
                            ? "text-gold"
                            : "text-ink-subtle"
                      }`}
                    >
                      {row.priority}
                    </span>
                  </div>
                  <span className="codex-dotted-leader hidden sm:block" aria-hidden="true" />
                  <div className="shrink-0 text-right font-data">
                    <span className="text-[14px] font-semibold text-celadon">+{formatNum(row.dpsGain, 1)}</span>
                    <span className="ml-1.5 text-[12px] text-ink-subtle">(+{row.dpsGainPct.toFixed(2)}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CodexDrawer>

      {/* DRAWER 3: LOADOUT & BUFFS ("loadout") */}
      <CodexDrawer
        open={drawer === "loadout"}
        onClose={() => setDrawer(null)}
        title="Loadout & Buffs"
        subtitle="Inner Ways (T0–T6), Divinecraft, Script, Bow Ring & Combat Food"
        seal="法"
        width="lg"
      >
        <div className="space-y-7">
          <div>
            <div className="mb-3 font-ui text-[11.5px] font-semibold tracking-[0.08em] uppercase text-ink-subtle">
              Equipped Inner Ways ({activeIwCount}/4)
            </div>
            <div className="space-y-3">
              {[0, 1, 2, 3].map(idx => {
                const slot = config.innerWays[idx] ?? { id: "", tier: 5 }
                return (
                  <div
                    key={`iw-slot-${idx}`}
                    className="codex-plaque flex flex-col gap-2.5 p-3 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <CodexSelect
                        size="sm"
                        ariaLabel={`Inner Way Slot ${idx + 1}`}
                        options={innerWayOptions}
                        value={slot.id}
                        onChange={nextId => onUpdateInnerWay(idx, nextId, slot.tier)}
                      />
                    </div>
                    <div className="w-full sm:w-28 sm:shrink-0">
                      <CodexSelect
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

          <ScrollDivider label="Infusions & Provisions" />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <span className="font-ui text-[11.5px] font-semibold tracking-[0.08em] uppercase text-ink-subtle">
                Divinecraft
              </span>
              <CodexSelect
                ariaLabel="Divinecraft"
                options={divinecraftOptions}
                value={config.conditions.divinecraft}
                onChange={v => onUpdateConditions({ divinecraft: v as CombatConditions["divinecraft"] })}
                searchable={false}
              />
            </div>

            <div className="space-y-2">
              <span className="font-ui text-[11.5px] font-semibold tracking-[0.08em] uppercase text-ink-subtle">
                Tactical Script
              </span>
              <CodexSelect
                ariaLabel="Tactical Script"
                options={scriptOptions}
                value={config.conditions.script}
                onChange={v => onUpdateConditions({ script: v as CombatConditions["script"] })}
              />
            </div>

            <div className="space-y-2">
              <span className="font-ui text-[11.5px] font-semibold tracking-[0.08em] uppercase text-ink-subtle">
                Bow &amp; Ring Set
              </span>
              <CodexSelect
                ariaLabel="Bow and Ring Set"
                options={bowRingOptions}
                value={config.conditions.bowRingSet}
                onChange={v => onUpdateConditions({ bowRingSet: v as CombatConditions["bowRingSet"] })}
                searchable={false}
              />
            </div>

            <div className="space-y-2">
              <span className="font-ui text-[11.5px] font-semibold tracking-[0.08em] uppercase text-ink-subtle">
                Combat Food
              </span>
              <CodexSelect
                ariaLabel="Combat Food"
                options={foodOptions}
                value={config.conditions.foodBuff}
                onChange={v => onUpdateConditions({ foodBuff: v as CombatConditions["foodBuff"] })}
                searchable={false}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                className={`codex-plaque flex cursor-pointer items-center gap-3 px-3.5 py-3 font-ui text-[13.5px] transition-colors ${
                  config.conditions[field] ? "border-gold/60 bg-gold-wash/40 text-ink" : "text-ink-muted"
                }`}
              >
                <input
                  type="checkbox"
                  checked={config.conditions[field]}
                  onChange={e => onUpdateConditions({ [field]: e.target.checked })}
                  className="h-4 w-4 accent-[var(--gold)]"
                />
                <span className="font-medium">{label}</span>
              </label>
            ))}
          </div>
        </div>
      </CodexDrawer>

      {/* DRAWER 4: ENEMY RULES & BREAKTHROUGH ("conditions") */}
      <CodexDrawer
        open={drawer === "conditions"}
        onClose={() => setDrawer(null)}
        title="Enemy Rules"
        subtitle="Breakthrough bracket and boss conditional triggers"
        seal="律"
        width="md"
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <span className="font-ui text-[11.5px] font-semibold tracking-[0.08em] uppercase text-ink-subtle">
              Breakthrough Tier
            </span>
            <CodexSelect
              ariaLabel="Condition Breakthrough Tier"
              options={bracketOptions}
              value={config.conditions.enemyBracket}
              onChange={v => onSelectBracket(v as EnemyLevelBracket)}
              searchable={false}
            />
          </div>

          <div className="codex-plaque grid grid-cols-3 divide-x divide-line bg-panel-sunken/50 py-3.5 text-center">
            <div>
              <div className="font-ui text-[11px] font-semibold tracking-[0.08em] uppercase text-ink-subtle">
                Defense
              </div>
              <div className="mt-1 font-data text-[14px] font-semibold text-ink">{enemy.defense}</div>
            </div>
            <div>
              <div className="font-ui text-[11px] font-semibold tracking-[0.08em] uppercase text-ink-subtle">
                Resistance
              </div>
              <div className="mt-1 font-data text-[14px] font-semibold text-ink">
                {enemy.resistancePct}% / {enemy.pathResistance}
              </div>
            </div>
            <div>
              <div className="font-ui text-[11px] font-semibold tracking-[0.08em] uppercase text-ink-subtle">
                Judgement
              </div>
              <div className="mt-1 font-data text-[14px] font-semibold text-gold">
                {enemy.judgementResistancePct}%
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                className={`codex-plaque flex cursor-pointer items-center gap-3 px-3.5 py-3 font-ui text-[13.5px] transition-colors ${
                  config.conditions[field] ? "border-gold/60 bg-gold-wash/40 text-ink" : "text-ink-muted"
                }`}
              >
                <input
                  type="checkbox"
                  checked={config.conditions[field]}
                  onChange={e => onUpdateConditions({ [field]: e.target.checked })}
                  className="h-4 w-4 accent-[var(--gold)]"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>
      </CodexDrawer>

      {/* DRAWER 5: QUICK CHARACTER SHEET & DIRECT OVERRIDES ("stats") */}
      <CodexDrawer
        open={drawer === "stats"}
        onClose={() => setDrawer(null)}
        title="Quick Stat Sheet"
        subtitle="Inspect resolved numbers or toggle direct overrides"
        seal="脉"
        width="lg"
      >
        <div className="space-y-7">
          <div className="codex-plaque-elevated flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
            <div className="min-w-0">
              <div className="font-display text-[14px] font-semibold leading-snug tracking-[0.02em] text-ink">
                Direct Sheet Override
              </div>
              <p className="mt-1 font-ui text-[13px] leading-relaxed text-ink-muted">
                Test custom character sheet values directly or import from a screenshot.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenScanner("stats")}
                className="codex-btn-seal inline-flex items-center gap-1.5 px-3.5 py-2 font-ui text-[12px] font-semibold"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Scan Stats</span>
              </button>
              <label className="flex cursor-pointer items-center gap-2 font-data text-[12px] font-medium text-ink">
                <input
                  type="checkbox"
                  aria-label="Enable Direct Override"
                  checked={config.directOverride.enabled}
                  onChange={e => onUpdateDirectOverride({ enabled: e.target.checked })}
                  className="h-4 w-4 accent-[var(--gold)]"
                />
                <span>{config.directOverride.enabled ? "ON" : "OFF"}</span>
              </label>
            </div>
          </div>

          {config.directOverride.enabled && (
            <div className="codex-plaque space-y-4 p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="font-ui text-[11.5px] font-semibold tracking-[0.08em] uppercase text-gold">
                  Override Values
                </span>
                <button
                  type="button"
                  onClick={onResetDirectOverride}
                  className="codex-btn-ink inline-flex items-center gap-1.5 px-3 py-1.5 font-ui text-[12px] font-medium text-ink-muted"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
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
                  <label key={field} className="space-y-1.5">
                    <span className="block font-ui text-[11px] font-semibold tracking-[0.06em] uppercase text-ink-subtle">
                      {label}
                    </span>
                    <input
                      type="number"
                      step="0.5"
                      value={config.directOverride[field]}
                      onChange={e => onUpdateDirectOverride({ [field]: Number(e.target.value) || 0 })}
                      className="codex-input w-full px-2.5 py-2 text-[13.5px]"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="codex-plaque divide-y divide-line">
            {[
              ["Min–Max Phys ATK", `${formatNum(resolved.minPhysAtk)}–${formatNum(resolved.maxPhysAtk)}`],
              ["Min–Max Path ATK", `${formatNum(resolved.minPathAtk)}–${formatNum(resolved.maxPathAtk)}`],
              ["Formless ATK", formatNum(resolved.formlessAtk)],
              [
                "Agility / Power / Momentum",
                `${formatNum(resolved.agility)} / ${formatNum(resolved.power)} / ${formatNum(resolved.momentum)}`,
              ],
              ["Effective Precision", `${resolved.effectivePrecisionPct.toFixed(1)}%`],
              [
                "Final Crit / Affinity",
                `${resolved.finalCritPct.toFixed(1)}% / ${resolved.finalAffinityPct.toFixed(1)}%`,
              ],
              ["Crit DMG Multiplier", `×${damage.critMultiplier.toFixed(2)}`],
              ["Affinity Multiplier", `×${damage.affinityMultiplier.toFixed(2)}`],
              ["Physical Penetration", resolved.penetration.toFixed(1)],
              ["Weapon DMG Boost", `+${resolved.weaponDmgBoostPct.toFixed(1)}%`],
              [
                "Charged / Mystic Boost",
                `+${resolved.chargedDmgBoostPct.toFixed(1)}% / +${resolved.mysticDmgBoostPct.toFixed(1)}%`,
              ],
              ["Hawkwing Exp Stacks", resolved.expectedHawkwingStacks.toFixed(2)],
            ].map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-3 px-4 py-3">
                <span className="font-ui text-[13.5px] text-ink-muted">{label}</span>
                <span className="codex-dotted-leader hidden sm:block" aria-hidden="true" />
                <span className="font-data text-[13.5px] font-semibold text-ink">{value}</span>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setDrawer(null)
                onJumpToStats()
              }}
              className="codex-btn-gold px-5 py-2.5 text-[12px] font-semibold"
            >
              Open Full Stats Ledger →
            </button>
          </div>
        </div>
      </CodexDrawer>
    </div>
  )
}
