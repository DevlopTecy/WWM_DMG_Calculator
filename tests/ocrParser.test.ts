import { describe, expect, it } from "vitest"

import { BUILD_PRESETS } from "@/data/presets"
import { detectOcrScreenshotKind, parseCharacterStatsOcr, parseGearTooltipOcr } from "@/engine/ocrParser"

describe("Screenshot OCR Parsers (MIT)", () => {
  it("parses WWM weapon tooltip OCR with [Turn], Void ATK, Attunement, and Set Bonus", () => {
    const ocrSample = `
      Mirage Keening
      Weapon - Mo Blade
      Mastery
      975
      Gear Tier Tier 96
      Physical Attack 65~151
      • Max Physical Attack 👍 55.0
      • Art of Mo Blade DMG Boost 👍 6.0%
      • [Turn]Max Physical Attack 👍 77.8
      • Critical Rate 👍 8.8%
      • Max Void Attack 👍 40.6
      ❖ Physical Penetration 👍 10.0
      Cleftpeak Set4/4
      • 2 Pieces [Effective from: Lv.94]
    `

    expect(detectOcrScreenshotKind(ocrSample)).toBe("gear")
    const res = parseGearTooltipOcr(ocrSample, {
      fallbackPiece: BUILD_PRESETS[0].config.gearSlots[0],
    })

    expect(res.pieceName).toBe("Mirage Keening")
    expect(res.slotId).toBe("weapon1")
    expect(res.levelTier).toBe(96)
    expect(res.setId).toBe("cleftpeak")
    expect(res.lines[0]).toMatchObject({ stat: "maxPhysAtk", value: 55.0, isFixedLine1: true })
    expect(res.lines[1]).toMatchObject({ stat: "weaponDmgBoostPct", value: 6.0 })
    expect(res.lines[2]).toMatchObject({ stat: "maxPhysAtk", value: 77.8 })
    expect(res.lines[3]).toMatchObject({ stat: "critRatePct", value: 8.8 })
    expect(res.lines[4]).toMatchObject({ stat: "formlessAtk", value: 40.6 })
    expect(res.hasAttunement).toBe(true)
    expect(res.attunementStat).toBe("penetration")
    expect(res.attunementValue).toBe(10.0)
  })

  it("recovers missing decimals in noisy armor tooltip OCR", () => {
    const ocrSample = `
      Eaglerise Iron Helm
      Helmet
      Gear Tier Tier 100
      Max Physical Attack 86.0
      Critical Rate 88%
      Precision Rate 8.4%
      Armor Skill Attunement 6.4%
      Agility 49.2
      Formbend Set 4/4
    `

    const res = parseGearTooltipOcr(ocrSample, { targetSlotId: "helmet" })
    expect(res.slotId).toBe("helmet")
    expect(res.levelTier).toBe(100)
    expect(res.setId).toBe("formbend")
    expect(res.lines[1]).toMatchObject({ stat: "critRatePct", value: 8.8 })
    expect(res.warnings.length).toBeGreaterThanOrEqual(1)
  })

  it("parses Character Detail Stats screenshots including ranges and Direct Crit/Affinity", () => {
    const statsSample = `
      Character Details · Attributes
      Physical Attack 1840~3925
      Bellstrike Attack 542~1018
      Precision Rate 96.4%
      Critical Rate 71.2%
      Direct Critical Rate 14.5%
      Critical DMG Bonus 168.0%
      Affinity Rate 26.8%
      Direct Affinity Rate 7.5%
      Affinity DMG Bonus 145.0%
      Physical Penetration 32.5
      Agility 312
      Power 284
      Momentum 260
    `

    expect(detectOcrScreenshotKind(statsSample)).toBe("stats")
    const parsed = parseCharacterStatsOcr(statsSample)

    expect(parsed.patch.minPhysAtk).toBe(1840)
    expect(parsed.patch.maxPhysAtk).toBe(3925)
    expect(parsed.patch.minPathAtk).toBe(542)
    expect(parsed.patch.maxPathAtk).toBe(1018)
    expect(parsed.patch.precisionRatePct).toBe(96.4)
    expect(parsed.patch.critRatePct).toBe(71.2)
    expect(parsed.patch.directCritRatePct).toBe(14.5)
    expect(parsed.patch.critDmgBonusPct).toBe(168.0)
    expect(parsed.patch.affinityRatePct).toBe(26.8)
    expect(parsed.patch.directAffinityRatePct).toBe(7.5)
    expect(parsed.patch.affinityDmgBonusPct).toBe(145.0)
    expect(parsed.patch.penetration).toBe(32.5)
    expect(parsed.patch.agility).toBe(312)
  })

  it("handles real raw Tesseract punctuation artifacts (*, &, |, Artof)", () => {
    const noisyRealOcr = `
      | Mirage Keening
      Weapon - Mo Blade
      Mastery
      Gear Tier Tier 96
      Physical Attack 65~151
      * Max Physical Attack & | 55.0
       Artof Mo Blade DMG Boost I 6.0%
      * [Turn]Max Physical Attack & | 77.8
      e Critical Rate I 8.8%
      * Max Void Attack & | 40.6
      & Physical Penetration IJ 10.0
      Cleftpeak Set4/4 Za
      ® 2 Pieces [Effective from: Lv.94]
    `

    const res = parseGearTooltipOcr(noisyRealOcr)
    expect(res.pieceName).toBe("Mirage Keening")
    expect(res.levelTier).toBe(96)
    expect(res.setId).toBe("cleftpeak")
    expect(res.lines[0]).toMatchObject({ stat: "maxPhysAtk", value: 55.0 })
    expect(res.lines[1]).toMatchObject({ stat: "weaponDmgBoostPct", value: 6.0 })
    expect(res.lines[2]).toMatchObject({ stat: "maxPhysAtk", value: 77.8 })
    expect(res.lines[3]).toMatchObject({ stat: "critRatePct", value: 8.8 })
    expect(res.lines[4]).toMatchObject({ stat: "formlessAtk", value: 40.6 })
    expect(res.hasAttunement).toBe(true)
    expect(res.attunementStat).toBe("penetration")
    expect(res.attunementValue).toBe(10.0)
    expect(res.matchedLineCount).toBe(6)
  })

  it("parses full in-game Character Details screenshot format with path-specific, martial arts, HP, and defense stats", () => {
    const fullCharacterDetailsSample = `
      Character Details · Attributes
      Max HP 254582
      Body 205
      Agility 205
      Power 745
      Momentum 529
      Defense 205
      Physical Defense 561.05
      Physical Attack 1334~4692
      Min Bellstrike Attack 391.4
      Max Bellstrike Attack 832.12
      Bellstrike Penetration 31.2
      Min Formless Attack 39.6
      Max Formless Attack 39.6
      Precision Rate 100.7%
      Critical Rate 39.6%
      Affinity Rate 73.7%
      Direct Affinity Rate 4.6%
      Critical DMG Bonus 50.0%
      Affinity DMG Bonus 40.2%
      Bellstrike DMG Bonus 12.6%
      All Martial Arts Boost 6.77%
      Sword DMG Boost 6.96%
      Boss DMG Bonus 7.14%
    `

    expect(detectOcrScreenshotKind(fullCharacterDetailsSample)).toBe("stats")
    const parsed = parseCharacterStatsOcr(fullCharacterDetailsSample)

    expect(parsed.patch).toEqual({
      maxHp: 254582,
      body: 205,
      agility: 205,
      power: 745,
      momentum: 529,
      defense: 205,
      physicalDefense: 561.0,
      minPhysAtk: 1334,
      maxPhysAtk: 4692,
      bellstrikeMinAtk: 391.4,
      bellstrikeMaxAtk: 832.1,
      bellstrikePenetration: 31.2,
      minFormlessAtk: 39.6,
      maxFormlessAtk: 39.6,
      precisionRatePct: 100.7,
      critRatePct: 39.6,
      affinityRatePct: 73.7,
      directAffinityRatePct: 4.6,
      critDmgBonusPct: 50.0,
      affinityDmgBonusPct: 40.2,
      bellstrikeDmgBoostPct: 12.6,
      weaponDmgBoostPct: 6.8,
      primaryWeaponDmgBoostPct: 7.0,
      bossDmgBoostPct: 7.1,
    })
  })
})
