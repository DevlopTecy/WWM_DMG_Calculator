import { SLOT_LABELS, TUNING_STAT_BY_KEY, tierAffixAnchor } from "@/data/catalog"
import { GEAR_SETS } from "@/data/sets"
import type { DirectStatOverrides, GearPiece, GearSlotId, TuningLine, TuningStatKey } from "@/engine/types"

export type OcrScreenshotKind = "gear" | "stats"

export type ParsedGearFieldWarning = {
  lineIndex: number // 0..4 or 5 for attunement
  message: string
  suggestedValue?: number
}

export type ParsedGearTooltipResult = {
  kind: "gear"
  pieceName: string
  slotId: GearSlotId
  levelTier: number
  setId: string
  lines: TuningLine[]
  hasAttunement: boolean
  attunementStat: TuningStatKey
  attunementValue: number
  warnings: ParsedGearFieldWarning[]
  matchedLineCount: number
  rawLines: string[]
}

export type ParsedCharacterStatMatch = {
  key: keyof Omit<DirectStatOverrides, "enabled">
  label: string
  value: number
  unit: "%" | ""
  sourceLine: string
}

export type ParsedCharacterStatsResult = {
  kind: "stats"
  patch: Partial<Omit<DirectStatOverrides, "enabled">>
  matches: ParsedCharacterStatMatch[]
  rawLines: string[]
}

function levenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j)
  for (let i = 1; i <= m; i++) {
    let prev = dp[0]
    dp[0] = i
    for (let j = 1; j <= n; j++) {
      const temp = dp[j]
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost)
      prev = temp
    }
  }
  return dp[n]
}

function cleanOcrLine(line: string): string {
  return line
    .replace(/[•·●○◆◇❖★☆👍✓✔|[\]*&]/g, " ")
    .replace(/\b(Turn|Tuned|Fixed|Attuned|Attunement|Retuned)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function extractTrailingNumber(line: string): number | null {
  // Normalize comma decimal or letter O accidentally read in decimals like 10.O -> 10.0
  const normalized = line
    .replace(/(\d)[,](\d)/g, "$1.$2")
    .replace(/(\d)\.[Oo]/g, "$1.0")
    .replace(/[Oo]\.(\d)/g, "0.$1")
  const matches = [...normalized.matchAll(/[+-]?\d+(?:\.\d+)?%?/g)]
  if (matches.length === 0) return null
  const last = matches[matches.length - 1][0].replace("%", "")
  const parsed = Number(last)
  return Number.isFinite(parsed) ? parsed : null
}

function extractRangePair(line: string): [number, number] | null {
  const normalized = line.replace(/(\d)[,](\d)/g, "$1.$2").replace(/(\d)\.[Oo]/g, "$1.0")
  const m = normalized.match(/(\d+(?:\.\d+)?)\s*[~\-–—]+\s*(\d+(?:\.\d+)?)/)
  if (!m) return null
  const lo = Number(m[1])
  const hi = Number(m[2])
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return null
  return lo <= hi ? [lo, hi] : [hi, lo]
}

export function detectOcrScreenshotKind(rawText: string): OcrScreenshotKind {
  const lower = rawText.toLowerCase()
  let gearScore = 0
  let statsScore = 0

  if (/gear\s*tier|tier\s*(91|96|100|105|110|115)/.test(lower)) gearScore += 3
  if (/weapon\s*[-–]|mastery|\bpieces\b|effective from/.test(lower)) gearScore += 2
  if (/\[turn\]|set\s*\d\s*\/\s*\d/.test(lower)) gearScore += 2

  const statSignals = [
    /precision\s*rate/,
    /critical\s*rate/,
    /direct\s*critical/,
    /critical\s*dmg|crit\s*dmg/,
    /affinity\s*rate/,
    /direct\s*affinity/,
    /physical\s*penetration/,
    /bellstrike|bamboocut|stonesplit|silkbind/,
  ]
  for (const re of statSignals) {
    if (re.test(lower)) statsScore += 1
  }
  if (/min\s*physical|max\s*physical.*~|details|attributes/i.test(lower) && !/gear\s*tier/i.test(lower)) {
    statsScore += 2
  }

  return statsScore > gearScore + 1 ? "stats" : "gear"
}

export function detectSlotFromText(rawText: string, fallback: GearSlotId = "weapon1"): GearSlotId {
  const lower = rawText.toLowerCase()
  if (/weapon\s*[-–]/.test(lower) || /\b(mo blade|hengdao|heng blade|longspear|spear|sword|twinblades|rope dart|umbrella|panlong|staff|drum|fan)\b/.test(lower)) {
    return "weapon1"
  }
  if (/\b(disc|jade disc)\b/.test(lower)) return "disc"
  if (/\b(pendant|necklace|charm|jade pendant)\b/.test(lower)) return "pendant"
  if (/\b(helmet|helm|crown|headgear|headpiece)\b/.test(lower)) return "helmet"
  if (/\b(chestpiece|cuirass|breastplate|armor|robe|scale plate)\b/.test(lower)) return "armor"
  if (/\b(greaves|boots|leggings|shin)\b/.test(lower)) return "greaves"
  if (/\b(bracer|bracers|vambrace|wristguard|wristguards)\b/.test(lower)) return "wristguards"
  return fallback
}

function snapLevelTier(rawText: string, fallbackTier: number): number {
  const tiers = [91, 96, 100, 105, 110, 115]
  const explicitTier = rawText.match(/(?:gear\s*tier|tier)\s*[:\-]?\s*(\d{2,3})/i)
  const lvMatch = rawText.match(/\bLv\.?\s*(\d{2,3})/i)
  const target = Number(explicitTier?.[1] ?? lvMatch?.[1])
  if (!Number.isFinite(target) || target <= 0) return fallbackTier
  return tiers.reduce((best, curr) => (Math.abs(curr - target) < Math.abs(best - target) ? curr : best), tiers[2])
}

function matchSetId(rawText: string, slotId: GearSlotId, fallbackSetId: string): string {
  const lines = rawText.split(/\r?\n/)
  const setLines = lines.filter(l => /\bset\b|\bpieces\b/i.test(l)).join(" ").toLowerCase()
  const lower = rawText.toLowerCase()

  // Priority 1: Explicit "... Set" footer line
  if (setLines) {
    for (const s of GEAR_SETS) {
      if (setLines.includes(s.name.toLowerCase())) return s.id
    }
  }
  // Priority 2: Anywhere in text (reverse-prefer longest name match first)
  for (const s of GEAR_SETS) {
    if (lower.includes(s.name.toLowerCase())) return s.id
  }
  // Fuzzy word match around "Set" line
  const words = lower
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter(w => w.length >= 4)
  let bestId = fallbackSetId
  let bestDist = 3
  for (const s of GEAR_SETS) {
    const firstWord = s.name.toLowerCase().split(/\s+/)[0]
    for (const w of words) {
      const dist = levenshtein(w, firstWord)
      if (dist < bestDist) {
        bestDist = dist
        bestId = s.id
      }
    }
  }
  const found = GEAR_SETS.find(s => s.id === bestId)
  if (found) return found.id
  const isWeaponAcc = slotId === "weapon1" || slotId === "weapon2" || slotId === "disc" || slotId === "pendant"
  return isWeaponAcc ? "hawkwing" : "eaglerise"
}

const AFFIX_MATCHERS: Array<{ stat: TuningStatKey; pattern: RegExp }> = [
  { stat: "formlessPenetration", pattern: /\b(formless|void|attribute|elemental?)\b.*\bpen(?:etration)?\b/i },
  { stat: "penetration", pattern: /\b(phys(?:ical)?\s*)?penetration\b|\bphys\s*pen\b/i },
  { stat: "formlessAtk", pattern: /\b(formless|void)\b.*\b(atk|attack)\b|(?:max|min)\s*void/i },
  { stat: "offPathMinAtk", pattern: /\boff[-\s]?path\b/i },
  { stat: "maxPathAtk", pattern: /\bmax\b.*\b(bellstrike|bamboocut|stonesplit|silkbind|path|matching|attribute)\b/i },
  { stat: "minPathAtk", pattern: /\bmin\b.*\b(bellstrike|bamboocut|stonesplit|silkbind|path|matching|attribute)\b/i },
  { stat: "maxPhysAtk", pattern: /\bmax\b.*\bphys(?:ical)?\b|\bmax\s*atk\b/i },
  { stat: "minPhysAtk", pattern: /\bmin\b.*\bphys(?:ical)?\b|\bmin\s*atk\b/i },
  { stat: "critDmgBonusPct", pattern: /\bcrit(?:ical)?\s*(?:dmg|damage)\b/i },
  { stat: "affinityDmgBonusPct", pattern: /\baffinity\s*(?:dmg|damage)\b/i },
  { stat: "precisionRatePct", pattern: /\bprecision(?:\s*rate)?\b/i },
  { stat: "critRatePct", pattern: /\bcrit(?:ical)?\s*rate\b|\bcrit\b/i },
  { stat: "affinityRatePct", pattern: /\baffinity(?:\s*rate)?\b/i },
  { stat: "mysticDmgBoostPct", pattern: /\bmystic\b.*\b(dmg|damage|boost|skill)\b/i },
  { stat: "bossDmgBoostPct", pattern: /\bboss\b.*\b(dmg|damage|boost|bonus)\b/i },
  { stat: "chargedDmgBoostPct", pattern: /\b(armor\s*skill|charged|attunement)\b.*\b(dmg|damage|boost|skill)?\b/i },
  {
    stat: "weaponDmgBoostPct",
    pattern: /\b(weapon|martial|art\s+of|mo\s*blade|sword|spear|fan|umbrella|twinblade|rope\s*dart|gauntlet|staff|drum|hengdao)\b.*\b(dmg|damage|boost)\b/i,
  },
  { stat: "agility", pattern: /\bagility\b/i },
  { stat: "power", pattern: /\bpower\b/i },
  { stat: "momentum", pattern: /\bmomentum\b/i },
]

function matchAffixStat(cleanedLine: string): TuningStatKey | null {
  for (const m of AFFIX_MATCHERS) {
    if (m.pattern.test(cleanedLine)) return m.stat
  }
  return null
}

function guessPieceName(rawLines: string[], slotId: GearSlotId): string {
  const skipRe = /^(weapon\s*[-–]|mastery|gear\s*tier|tier\s*\d|physical attack|\d+$|\d+~|\d+\.\d)/i
  for (const line of rawLines.slice(0, 5)) {
    const c = cleanOcrLine(line)
    if (c.length >= 4 && /[a-zA-Z]{3,}/.test(c) && !skipRe.test(c) && !matchAffixStat(c)) {
      return c
    }
  }
  return `Scanned ${SLOT_LABELS[slotId]}`
}

export function parseGearTooltipOcr(
  rawText: string,
  options?: { targetSlotId?: GearSlotId; fallbackPiece?: GearPiece },
): ParsedGearTooltipResult {
  const rawLines = rawText
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean)

  const slotId = options?.targetSlotId ?? detectSlotFromText(rawText, options?.fallbackPiece?.slotId ?? "weapon1")
  const levelTier = snapLevelTier(rawText, options?.fallbackPiece?.levelTier ?? 100)
  const setId = matchSetId(rawText, slotId, options?.fallbackPiece?.setId ?? "hawkwing")
  const pieceName = guessPieceName(rawLines, slotId)

  const extracted: Array<{ stat: TuningStatKey; value: number; isAttuneDiamond: boolean }> = []

  for (const raw of rawLines) {
    // Skip header/footer lines like "Physical Attack 65~151" or "2 Pieces [Effective from: Lv.94]"
    if (/~|\bpieces\b|effective from|\bset\s*\d/i.test(raw)) continue
    const isAttuneDiamond = /^[❖◆◇]/.test(raw) || /\battun(?:ement|ed)?\b/i.test(raw)
    const cleaned = cleanOcrLine(raw)
    const stat = matchAffixStat(cleaned)
    if (!stat) continue
    const val = extractTrailingNumber(cleaned)
    if (val === null || val <= 0) continue
    extracted.push({ stat, value: val, isAttuneDiamond })
  }

  const warnings: ParsedGearFieldWarning[] = []
  const fallbackLines = options?.fallbackPiece?.lines ?? []

  // First 5 non-diamond lines go into lines[0..4]; line index 5 or explicit diamond becomes 6th Attunement
  const explicitDiamondIdx = extracted.findIndex((e, idx) => idx >= 5 || e.isAttuneDiamond)
  const attuneCandidate = explicitDiamondIdx >= 5 || extracted.length > 5
    ? (extracted.find((_e, idx) => idx >= 5) ?? (explicitDiamondIdx >= 0 ? extracted[explicitDiamondIdx] : undefined))
    : undefined
  const tuningCandidates = extracted.filter(e => e !== attuneCandidate).slice(0, 5)

  const lines: TuningLine[] = Array.from({ length: 5 }, (_, idx) => {
    const found = tuningCandidates[idx]
    if (found) {
      const cap = tierAffixAnchor(levelTier, found.stat)
      let val = found.value
      if (val > cap * 1.4 && val / 10 <= cap * 1.15 && val / 10 >= cap * 0.2) {
        const fixed = Number((val / 10).toFixed(1))
        warnings.push({
          lineIndex: idx,
          message: `Normalized ${val} → ${fixed} (decimal slip vs Lv.${levelTier} cap ${cap})`,
          suggestedValue: fixed,
        })
        val = fixed
      } else if (val > cap * 1.25) {
        warnings.push({
          lineIndex: idx,
          message: `${val} exceeds Lv.${levelTier} anchor (${cap}) — verify OCR digit`,
        })
      }
      return {
        id: fallbackLines[idx]?.id ?? `ocr-l${idx + 1}`,
        stat: found.stat,
        value: Number(val.toFixed(1)),
        maxAnchor: cap,
        isFixedLine1: idx === 0,
      }
    }
    const prev = fallbackLines[idx]
    const stat = prev?.stat ?? (idx === 0 ? "maxPhysAtk" : "critRatePct")
    const cap = tierAffixAnchor(levelTier, stat)
    return {
      id: prev?.id ?? `ocr-l${idx + 1}`,
      stat,
      value: prev?.value ?? Number((cap * 0.85).toFixed(1)),
      maxAnchor: cap,
      isFixedLine1: idx === 0,
    }
  })

  const attunementStat: TuningStatKey =
    attuneCandidate?.stat ?? options?.fallbackPiece?.attunementStat ?? "penetration"
  const attCap = tierAffixAnchor(levelTier, attunementStat)
  let attunementValue = attuneCandidate?.value ?? options?.fallbackPiece?.attunementValue ?? Number((attCap * 0.9).toFixed(1))
  if (attuneCandidate && attunementValue > attCap * 1.4 && attunementValue / 10 <= attCap * 1.15) {
    const fixed = Number((attunementValue / 10).toFixed(1))
    warnings.push({
      lineIndex: 5,
      message: `Normalized 6th Attunement ${attunementValue} → ${fixed}`,
      suggestedValue: fixed,
    })
    attunementValue = fixed
  }

  return {
    kind: "gear",
    pieceName,
    slotId,
    levelTier,
    setId,
    lines,
    hasAttunement: Boolean(attuneCandidate ?? options?.fallbackPiece?.hasAttunement ?? true),
    attunementStat,
    attunementValue: Number(attunementValue.toFixed(1)),
    warnings,
    matchedLineCount: Math.min(5, tuningCandidates.length) + (attuneCandidate ? 1 : 0),
    rawLines,
  }
}

const CHAR_STAT_PATTERNS: Array<{
  key: keyof Omit<DirectStatOverrides, "enabled">
  label: string
  unit: "%" | ""
  pattern: RegExp
  maxReasonable: number
}> = [
  { key: "directCritRatePct", label: "Direct Critical Rate", unit: "%", pattern: /direct\s*crit(?:ical)?(?:\s*rate)?/i, maxReasonable: 45 },
  { key: "directAffinityRatePct", label: "Direct Affinity Rate", unit: "%", pattern: /direct\s*affinity(?:\s*rate)?/i, maxReasonable: 45 },
  { key: "precisionRatePct", label: "Precision Rate", unit: "%", pattern: /precision(?:\s*rate)?/i, maxReasonable: 160 },
  { key: "critDmgBonusPct", label: "Critical DMG Bonus", unit: "%", pattern: /crit(?:ical)?\s*(?:dmg|damage)/i, maxReasonable: 350 },
  { key: "affinityDmgBonusPct", label: "Affinity DMG Bonus", unit: "%", pattern: /affinity\s*(?:dmg|damage)/i, maxReasonable: 350 },
  { key: "critRatePct", label: "Critical Rate", unit: "%", pattern: /crit(?:ical)?\s*rate|\bcrit\b/i, maxReasonable: 180 },
  { key: "affinityRatePct", label: "Affinity Rate", unit: "%", pattern: /affinity(?:\s*rate)?/i, maxReasonable: 140 },
  { key: "bellstrikePenetration", label: "Bellstrike Penetration", unit: "", pattern: /bellstrike\s*pen(?:etration)?/i, maxReasonable: 150 },
  { key: "stonesplitPenetration", label: "Stonesplit Penetration", unit: "", pattern: /stonesplit\s*pen(?:etration)?/i, maxReasonable: 150 },
  { key: "silkbindPenetration", label: "Silkbind Penetration", unit: "", pattern: /silkbind\s*pen(?:etration)?/i, maxReasonable: 150 },
  { key: "bamboocutPenetration", label: "Bamboocut Penetration", unit: "", pattern: /bamboocut\s*pen(?:etration)?/i, maxReasonable: 150 },
  { key: "formlessPenetration", label: "Formless Penetration", unit: "", pattern: /(formless|void|attribute|elemental?)\s*pen/i, maxReasonable: 150 },
  { key: "penetration", label: "Physical Penetration", unit: "", pattern: /(?:phys(?:ical)?\s*)?penetration/i, maxReasonable: 150 },
  { key: "minPhysAtk", label: "Min Physical Attack", unit: "", pattern: /min\s*phys(?:ical)?\s*(?:atk|attack)/i, maxReasonable: 15000 },
  { key: "maxPhysAtk", label: "Max Physical Attack", unit: "", pattern: /max\s*phys(?:ical)?\s*(?:atk|attack)/i, maxReasonable: 15000 },
  { key: "bellstrikeMinAtk", label: "Min Bellstrike Attack", unit: "", pattern: /min\s*bellstrike\s*(?:atk|attack)/i, maxReasonable: 10000 },
  { key: "bellstrikeMaxAtk", label: "Max Bellstrike Attack", unit: "", pattern: /max\s*bellstrike\s*(?:atk|attack)/i, maxReasonable: 10000 },
  { key: "stonesplitMinAtk", label: "Min Stonesplit Attack", unit: "", pattern: /min\s*stonesplit\s*(?:atk|attack)/i, maxReasonable: 10000 },
  { key: "stonesplitMaxAtk", label: "Max Stonesplit Attack", unit: "", pattern: /max\s*stonesplit\s*(?:atk|attack)/i, maxReasonable: 10000 },
  { key: "silkbindMinAtk", label: "Min Silkbind Attack", unit: "", pattern: /min\s*silkbind\s*(?:atk|attack)/i, maxReasonable: 10000 },
  { key: "silkbindMaxAtk", label: "Max Silkbind Attack", unit: "", pattern: /max\s*silkbind\s*(?:atk|attack)/i, maxReasonable: 10000 },
  { key: "bamboocutMinAtk", label: "Min Bamboocut Attack", unit: "", pattern: /min\s*bamboocut\s*(?:atk|attack)/i, maxReasonable: 10000 },
  { key: "bamboocutMaxAtk", label: "Max Bamboocut Attack", unit: "", pattern: /max\s*bamboocut\s*(?:atk|attack)/i, maxReasonable: 10000 },
  { key: "minPathAtk", label: "Min Path Attack", unit: "", pattern: /min\s*(?:path|attribute)\s*(?:atk|attack)/i, maxReasonable: 10000 },
  { key: "maxPathAtk", label: "Max Path Attack", unit: "", pattern: /max\s*(?:path|attribute)\s*(?:atk|attack)/i, maxReasonable: 10000 },
  { key: "minFormlessAtk", label: "Min Formless Attack", unit: "", pattern: /min\s*(?:formless|void)\s*(?:atk|attack)/i, maxReasonable: 8000 },
  { key: "maxFormlessAtk", label: "Max Formless Attack", unit: "", pattern: /max\s*(?:formless|void)\s*(?:atk|attack)/i, maxReasonable: 8000 },
  { key: "formlessAtk", label: "Formless Attack", unit: "", pattern: /(?:formless|void)\s*(?:atk|attack)/i, maxReasonable: 8000 },
  { key: "agility", label: "Agility", unit: "", pattern: /\bagility\b/i, maxReasonable: 3500 },
  { key: "power", label: "Power", unit: "", pattern: /\bpower\b/i, maxReasonable: 3500 },
  { key: "momentum", label: "Momentum", unit: "", pattern: /\bmomentum\b/i, maxReasonable: 3500 },
  { key: "body", label: "Body", unit: "", pattern: /\bbody\b/i, maxReasonable: 3500 },
  { key: "maxHp", label: "Max HP", unit: "", pattern: /\bmax\s*hp\b/i, maxReasonable: 2500000 },
  { key: "physicalDefense", label: "Physical Defense", unit: "", pattern: /phys(?:ical)?\s*defense/i, maxReasonable: 50000 },
  { key: "defense", label: "Defense", unit: "", pattern: /^\s*defense\b/i, maxReasonable: 50000 },
  { key: "bossDmgBoostPct", label: "Boss DMG Bonus", unit: "%", pattern: /boss\s*(?:dmg|damage)/i, maxReasonable: 120 },
  { key: "mysticDmgBoostPct", label: "All Mystic Skill DMG", unit: "%", pattern: /mystic.*(?:dmg|damage|boost)/i, maxReasonable: 160 },
  { key: "chargedDmgBoostPct", label: "Charged Skill DMG", unit: "%", pattern: /(charged|armor\s*skill).*(?:dmg|damage|boost)/i, maxReasonable: 160 },
  { key: "weaponDmgBoostPct", label: "All Martial Arts Boost", unit: "%", pattern: /all\s*martial|weapon\s*(?:dmg|damage|boost)/i, maxReasonable: 160 },
  { key: "primaryWeaponDmgBoostPct", label: "Weapon Type DMG Boost", unit: "%", pattern: /(sword|spear|mo\s*blade|fan|umbrella|twinblade|rope\s*dart|gauntlet|staff|hengdao)\s*(?:dmg|damage|boost)/i, maxReasonable: 160 },
  { key: "physDmgBoostPct", label: "Physical DMG Bonus", unit: "%", pattern: /phys(?:ical)?\s*(?:dmg|damage)\s*(?:boost|bonus)/i, maxReasonable: 160 },
  { key: "bellstrikeDmgBoostPct", label: "Bellstrike DMG Bonus", unit: "%", pattern: /bellstrike\s*(?:dmg|damage)\s*(?:boost|bonus)/i, maxReasonable: 160 },
  { key: "stonesplitDmgBoostPct", label: "Stonesplit DMG Bonus", unit: "%", pattern: /stonesplit\s*(?:dmg|damage)\s*(?:boost|bonus)/i, maxReasonable: 160 },
  { key: "silkbindDmgBoostPct", label: "Silkbind DMG Bonus", unit: "%", pattern: /silkbind\s*(?:dmg|damage)\s*(?:boost|bonus)/i, maxReasonable: 160 },
  { key: "bamboocutDmgBoostPct", label: "Bamboocut DMG Bonus", unit: "%", pattern: /bamboocut\s*(?:dmg|damage)\s*(?:boost|bonus)/i, maxReasonable: 160 },
  { key: "pathDmgBoostPct", label: "Path DMG Bonus", unit: "%", pattern: /path\s*(?:dmg|damage)\s*(?:boost|bonus)/i, maxReasonable: 160 },
]

export function parseCharacterStatsOcr(rawText: string): ParsedCharacterStatsResult {
  const rawLines = rawText
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean)

  const patch: Partial<Omit<DirectStatOverrides, "enabled">> = {}
  const matches: ParsedCharacterStatMatch[] = []
  const seenKeys = new Set<keyof Omit<DirectStatOverrides, "enabled">>()

  const record = (
    key: keyof Omit<DirectStatOverrides, "enabled">,
    label: string,
    value: number,
    unit: "%" | "",
    sourceLine: string,
  ) => {
    if (seenKeys.has(key)) return
    seenKeys.add(key)
    patch[key] = Number(value.toFixed(1))
    matches.push({ key, label, value: Number(value.toFixed(1)), unit, sourceLine })
  }

  for (const raw of rawLines) {
    const cleaned = cleanOcrLine(raw)

    // Handle range rows like "Physical Attack 1824~3892" or "Bellstrike Attack 540 - 980"
    const range = extractRangePair(cleaned)
    if (range && /phys(?:ical)?\s*(?:atk|attack)/i.test(cleaned)) {
      record("minPhysAtk", "Min Physical ATK", range[0], "", raw)
      record("maxPhysAtk", "Max Physical ATK", range[1], "", raw)
      continue
    }
    const pathMatch = cleaned.match(/(bellstrike|bamboocut|stonesplit|silkbind)\s*(?:atk|attack)/i)
    if (range && pathMatch) {
      const pKey = pathMatch[1].toLowerCase()
      const capPath = pKey[0].toUpperCase() + pKey.slice(1)
      record(`${pKey}MinAtk` as keyof Omit<DirectStatOverrides, "enabled">, `Min ${capPath} Attack`, range[0], "", raw)
      record(`${pKey}MaxAtk` as keyof Omit<DirectStatOverrides, "enabled">, `Max ${capPath} Attack`, range[1], "", raw)
      patch.minPathAtk = Number(range[0].toFixed(1))
      patch.maxPathAtk = Number(range[1].toFixed(1))
      continue
    }
    if (range && /path\s*(?:atk|attack)/i.test(cleaned)) {
      record("minPathAtk", "Min Path Attack", range[0], "", raw)
      record("maxPathAtk", "Max Path Attack", range[1], "", raw)
      continue
    }
    if (range && /(formless|void)\s*(?:atk|attack)/i.test(cleaned)) {
      record("minFormlessAtk", "Min Formless Attack", range[0], "", raw)
      record("maxFormlessAtk", "Max Formless Attack", range[1], "", raw)
      continue
    }

    for (const rule of CHAR_STAT_PATTERNS) {
      if (!rule.pattern.test(cleaned)) continue
      const val = extractTrailingNumber(cleaned)
      if (val === null || val < 0 || val > rule.maxReasonable) continue
      record(rule.key, rule.label, val, rule.unit, raw)
      break
    }
  }

  return {
    kind: "stats",
    patch,
    matches,
    rawLines,
  }
}

export function formatSlotFallbackLabel(key: TuningStatKey): string {
  return TUNING_STAT_BY_KEY[key]?.label ?? key
}
