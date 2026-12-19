import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ClipboardPaste,
  FileText,
  ImagePlus,
  Layers,
  Loader2,
  RotateCcw,
  ScanText,
  Sparkles,
  Upload,
} from "lucide-react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { createWorker } from "tesseract.js"

import { SLOT_LABELS, TUNING_STAT_BY_KEY, TUNING_STAT_META, tierAffixAnchor } from "@/data/catalog"
import { GEAR_SETS } from "@/data/sets"
import { prepareScreenshotForOcr, type NormalizedCrop } from "@/engine/imagePrep"
import {
  detectOcrScreenshotKind,
  parseCharacterStatsOcr,
  parseGearTooltipOcr,
  type OcrScreenshotKind,
  type ParsedCharacterStatMatch,
  type ParsedGearFieldWarning,
} from "@/engine/ocrParser"
import type {
  BuildConfig,
  DirectStatOverrides,
  GearPiece,
  GearSlotId,
  TuningLine,
  TuningStatKey,
} from "@/engine/types"

import { CodexDrawer } from "./CodexDrawer"
import { CodexSelect, type CodexSelectOption } from "./CodexSelect"
import { ConditionGlyph, MetricGlyph, setIconUrl, SlotIcon, StatIcon } from "./icons"
import { CornerFiligree } from "./Ornaments"

const BASE = import.meta.env.BASE_URL

const CROP_PRESETS: Array<{ id: string; label: string; crop: NormalizedCrop }> = [
  { id: "full", label: "Full Image", crop: { xPct: 0, yPct: 0, wPct: 1, hPct: 1 } },
  { id: "left", label: "Left Panel", crop: { xPct: 0, yPct: 0, wPct: 0.52, hPct: 1 } },
  { id: "center", label: "Center Card", crop: { xPct: 0.22, yPct: 0.04, wPct: 0.56, hPct: 0.92 } },
  { id: "right", label: "Right Tooltip", crop: { xPct: 0.48, yPct: 0, wPct: 0.52, hPct: 1 } },
]

export function ScreenshotImportDrawer({
  open,
  initialMode = "auto",
  initialSlotId = "weapon1",
  config,
  onClose,
  onApplyGearPiece,
  onApplyDirectOverride,
}: {
  open: boolean
  initialMode?: "auto" | OcrScreenshotKind
  initialSlotId?: GearSlotId
  config: BuildConfig
  onClose: () => void
  onApplyGearPiece: (slotId: GearSlotId, piece: GearPiece) => void
  onApplyDirectOverride: (patch: Partial<DirectStatOverrides>) => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [sourceBlob, setSourceBlob] = useState<Blob | null>(null)
  const [cropId, setCropId] = useState<string>("full")
  const [modePreference, setModePreference] = useState<"auto" | OcrScreenshotKind>(initialMode)
  const [detectedKind, setDetectedKind] = useState<OcrScreenshotKind>("gear")

  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [processedUrl, setProcessedUrl] = useState<string | null>(null)
  const [showProcessed, setShowProcessed] = useState(false)
  const [showRawText, setShowRawText] = useState(false)

  const [scanning, setScanning] = useState(false)
  const [hasScanResult, setHasScanResult] = useState(false)
  const [progress, setProgress] = useState(0)
  const [statusLabel, setStatusLabel] = useState<string>("")
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [rawText, setRawText] = useState("")

  const [stagedSlotId, setStagedSlotId] = useState<GearSlotId>(initialSlotId)
  const [stagedName, setStagedName] = useState("")
  const [stagedTier, setStagedTier] = useState<number>(100)
  const [stagedSetId, setStagedSetId] = useState<string>("hawkwing")
  const [stagedLines, setStagedLines] = useState<TuningLine[]>([])
  const [stagedAttuneOn, setStagedAttuneOn] = useState<boolean>(true)
  const [stagedAttuneStat, setStagedAttuneStat] = useState<TuningStatKey>("penetration")
  const [stagedAttuneValue, setStagedAttuneValue] = useState<number>(11.5)
  const [gearWarnings, setGearWarnings] = useState<ParsedGearFieldWarning[]>([])

  const [stagedStats, setStagedStats] = useState<
    Record<string, { label: string; value: number; unit: "%" | ""; enabled: boolean }>
  >({})
  const [statsScanCount, setStatsScanCount] = useState(0)

  useEffect(() => {
    if (!open) return
    setModePreference(initialMode)
    if (initialMode === "stats") setDetectedKind("stats")
    setStagedSlotId(initialSlotId)
  }, [open, initialMode, initialSlotId])

  const activeKind: OcrScreenshotKind = modePreference === "auto" ? detectedKind : modePreference

  const applyParsedResults = useCallback(
    (text: string, mergeStats: boolean) => {
      const autoKind = detectOcrScreenshotKind(text)
      setDetectedKind(autoKind)

      const fallbackPiece = config.gearSlots.find(g => g.slotId === stagedSlotId) ?? config.gearSlots[0]
      const gearParsed = parseGearTooltipOcr(text, {
        targetSlotId: modePreference === "gear" ? stagedSlotId : undefined,
        fallbackPiece,
      })

      setStagedSlotId(gearParsed.slotId)
      setStagedName(gearParsed.pieceName)
      setStagedTier(gearParsed.levelTier)
      setStagedSetId(gearParsed.setId)
      setStagedLines(gearParsed.lines)
      setStagedAttuneOn(gearParsed.hasAttunement)
      setStagedAttuneStat(gearParsed.attunementStat)
      setStagedAttuneValue(gearParsed.attunementValue)
      setGearWarnings(gearParsed.warnings)

      const statsParsed = parseCharacterStatsOcr(text)
      setStagedStats(prev => {
        const base = mergeStats ? { ...prev } : {}
        for (const m of statsParsed.matches) {
          base[m.key] = { label: m.label, value: m.value, unit: m.unit, enabled: true }
        }
        return base
      })
      setStatsScanCount(c => (mergeStats ? c + 1 : statsParsed.matches.length > 0 ? 1 : 0))
    },
    [config.gearSlots, modePreference, stagedSlotId],
  )

  const runOcrPipeline = useCallback(
    async (blob: Blob, cropPresetId: string, mergeStats = false) => {
      setScanning(true)
      setHasScanResult(false)
      setErrorMsg(null)
      setProgress(5)
      setStatusLabel("Enhancing screenshot contrast...")

      const cropObj = CROP_PRESETS.find(c => c.id === cropPresetId)?.crop ?? CROP_PRESETS[0].crop
      let worker: Awaited<ReturnType<typeof createWorker>> | null = null

      try {
        const prepared = await prepareScreenshotForOcr(blob, cropObj)
        setPreviewUrl(prepared.previewUrl)
        setProcessedUrl(prepared.invertedCanvas.toDataURL("image/png"))
        setProgress(15)
        setStatusLabel("Loading offline OCR engine...")

        worker = await createWorker("eng", 1, {
          workerPath: `${BASE}ocr/worker.min.js`,
          corePath: `${BASE}ocr`,
          langPath: `${BASE}ocr`,
          workerBlobURL: false,
          gzip: true,
          logger: msg => {
            if (typeof msg.progress === "number" && msg.status === "recognizing text") {
              setProgress(Math.min(92, Math.round(25 + msg.progress * 55)))
              setStatusLabel("Reading inscribed numbers...")
            }
          },
        })

        const pass1 = await worker.recognize(prepared.invertedCanvas)
        let bestText = pass1.data.text

        const gear1 = parseGearTooltipOcr(bestText)
        const stats1 = parseCharacterStatsOcr(bestText)
        if (gear1.matchedLineCount < 4 && stats1.matches.length < 4) {
          setStatusLabel("Running high-contrast secondary pass...")
          setProgress(86)
          const pass2 = await worker.recognize(prepared.thresholdCanvas)
          const gear2 = parseGearTooltipOcr(pass2.data.text)
          const stats2 = parseCharacterStatsOcr(pass2.data.text)
          if (gear2.matchedLineCount > gear1.matchedLineCount || stats2.matches.length > stats1.matches.length) {
            bestText = pass2.data.text
          }
        }

        setRawText(bestText)
        applyParsedResults(bestText, mergeStats)
        setHasScanResult(true)
        setProgress(100)
        setStatusLabel("Extraction complete — review below")
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : typeof err === "string"
              ? err
              : "Failed to recognize screenshot."
        setErrorMsg(message)
      } finally {
        if (worker) {
          await worker.terminate().catch(() => undefined)
        }
        setScanning(false)
      }
    },
    [applyParsedResults],
  )

  const handleFile = useCallback(
    (blob: Blob, mergeStats = false) => {
      setSourceBlob(blob)
      void runOcrPipeline(blob, cropId, mergeStats)
    },
    [cropId, runOcrPipeline],
  )

  useEffect(() => {
    if (!open) return
    const onPaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items
      if (!items) return
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const blob = item.getAsFile()
          if (blob) {
            event.preventDefault()
            handleFile(blob, activeKind === "stats" && statsScanCount > 0)
            break
          }
        }
      }
    }
    window.addEventListener("paste", onPaste)
    return () => window.removeEventListener("paste", onPaste)
  }, [open, handleFile, activeKind, statsScanCount])

  const loadSampleTooltip = async () => {
    setErrorMsg(null)
    try {
      const res = await fetch(`${BASE}ocr/mo-blade-example.png`)
      if (!res.ok) throw new Error("Sample tooltip asset unavailable")
      const blob = await res.blob()
      setModePreference("gear")
      setCropId("full")
      setSourceBlob(blob)
      await runOcrPipeline(blob, "full", false)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not load sample screenshot")
    }
  }

  const slotOptions: CodexSelectOption[] = useMemo(
    () =>
      (Object.keys(SLOT_LABELS) as GearSlotId[]).map(slotId => ({
        value: slotId,
        label: SLOT_LABELS[slotId],
        icon: <SlotIcon slotId={slotId} className="h-4 w-4 text-gold" />,
      })),
    [],
  )

  const setOptions: CodexSelectOption[] = useMemo(
    () =>
      GEAR_SETS.map(s => {
        const icon = setIconUrl(s.id)
        return {
          value: s.id,
          label: s.name,
          subLabel: s.twoPieceEffect,
          badge: s.isWeaponAccessory ? "Wpn/Acc" : "Armor",
          icon: icon ? <img src={icon} alt="" className="codex-sprite-img h-5 w-5 object-contain" /> : <Sparkles className="h-4 w-4 text-gold" />,
        }
      }),
    [],
  )

  const tierOptions: CodexSelectOption[] = useMemo(
    () =>
      [91, 96, 100, 105, 110, 115].map(lvl => ({
        value: String(lvl),
        label: `Lv.${lvl}`,
        subLabel: `Tier ${lvl} affix cap anchors`,
        icon: <ConditionGlyph kind="tier" className="h-4 w-4" />,
      })),
    [],
  )

  const statOptions: CodexSelectOption[] = useMemo(
    () =>
      TUNING_STAT_META.map(m => ({
        value: m.key,
        label: m.label,
        badge: m.unit || "Flat",
        icon: <StatIcon stat={m.key} className="h-4 w-4" />,
      })),
    [],
  )

  const applyGearToBuild = () => {
    const piece: GearPiece = {
      slotId: stagedSlotId,
      name: stagedName.trim() || `Scanned ${SLOT_LABELS[stagedSlotId]}`,
      levelTier: stagedTier,
      setId: stagedSetId,
      lines: stagedLines.map((l, idx) => ({
        ...l,
        maxAnchor: tierAffixAnchor(stagedTier, l.stat),
        isFixedLine1: idx === 0,
      })),
      hasAttunement: stagedAttuneOn,
      attunementStat: stagedAttuneStat,
      attunementValue: stagedAttuneValue,
      attunementMaxAnchor: tierAffixAnchor(stagedTier, stagedAttuneStat),
    }
    onApplyGearPiece(stagedSlotId, piece)
    onClose()
  }

  const applyStatsToBuild = () => {
    const patch: Partial<DirectStatOverrides> = { enabled: true }
    for (const [key, entry] of Object.entries(stagedStats)) {
      if (entry.enabled) {
        ;(patch as Record<string, number | boolean>)[key] = entry.value
      }
    }
    onApplyDirectOverride(patch)
    onClose()
  }

  const statEntries = Object.entries(stagedStats) as Array<[keyof Omit<DirectStatOverrides, "enabled">, ParsedCharacterStatMatch & { enabled: boolean }]>

  return (
    <CodexDrawer
      open={open}
      onClose={onClose}
      title="Picture to Numbers"
      subtitle="Transcribe in-game Gear Tooltips or Character Details directly offline"
      seal="影"
      width="xl"
    >
      <div className="space-y-5">
        {/* Drop Zone */}
        <div
          onDragOver={e => e.preventDefault()}
          onDrop={e => {
            e.preventDefault()
            const f = e.dataTransfer.files?.[0]
            if (f) handleFile(f, activeKind === "stats" && statsScanCount > 0)
          }}
          className="relative border border-dashed border-gold/50 bg-panel-sunken p-5 rounded-[2px]"
        >
          <CornerFiligree size={8} />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={e => {
              const f = e.target.files?.[0]
              if (f) handleFile(f, activeKind === "stats" && statsScanCount > 0)
              e.target.value = ""
            }}
          />

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="codex-sprite-well flex h-11 w-11 shrink-0 items-center justify-center text-gold">
                <ScanText className="h-5 w-5" />
              </span>
              <div>
                <div className="font-display text-[13px] font-semibold tracking-[0.06em] uppercase text-ink">
                  Drop, Upload, or Paste (Ctrl+V)
                </div>
                <p className="mt-1 font-ui text-[13px] leading-relaxed text-ink-muted">
                  Local offline LSTM OCR — no server uploads, no API keys required.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={scanning}
                className="codex-btn-gold flex items-center gap-1.5 px-3.5 py-2 text-[12px] font-semibold disabled:opacity-60"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{sourceBlob ? "New Image" : "Upload Image"}</span>
              </button>

              {sourceBlob && activeKind === "stats" && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={scanning}
                  className="codex-btn-ink flex items-center gap-1.5 px-3 py-2 text-[11.5px] font-medium"
                >
                  <ImagePlus className="h-3.5 w-3.5 text-indigo" />
                  <span>+ Merge Scroll</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => void loadSampleTooltip()}
                disabled={scanning}
                className="codex-btn-ink flex items-center gap-1.5 px-3 py-2 text-[11.5px] font-medium"
              >
                <Camera className="h-3.5 w-3.5 text-gold" />
                <span>Try Sample</span>
              </button>
            </div>
          </div>

          <div className="codex-rule-t mt-4 flex flex-wrap items-center justify-between gap-3 pt-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-0.5 font-ui text-[11.5px] font-semibold tracking-[0.06em] uppercase text-ink-subtle">Mode:</span>
              {(
                [
                  { id: "auto", label: "Auto" },
                  { id: "gear", label: "Gear Tooltip" },
                  { id: "stats", label: "Character Details" },
                ] as const
              ).map(m => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModePreference(m.id)}
                  className={`rounded-[1px] border px-3 py-1 text-[12px] font-medium transition-colors ${
                    modePreference === m.id
                      ? "border-gold bg-gold-wash text-gold"
                      : "border-line bg-panel text-ink-muted hover:text-ink"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {sourceBlob && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-ui text-[11.5px] font-semibold tracking-[0.06em] uppercase text-ink-subtle">Crop:</span>
                {CROP_PRESETS.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    disabled={scanning}
                    onClick={() => {
                      setCropId(p.id)
                      void runOcrPipeline(sourceBlob, p.id, false)
                    }}
                    className={`rounded-[1px] border px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                      cropId === p.id
                        ? "border-gold bg-gold-wash text-gold"
                        : "border-line bg-panel text-ink-muted hover:text-ink"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {scanning && (
          <div className="flex items-center justify-between gap-3 border border-gold/45 bg-gold-wash px-4 py-3 rounded-[2px]">
            <div className="flex items-center gap-2.5">
              <Loader2 className="h-4 w-4 animate-spin text-gold" />
              <span className="text-[13px] font-medium text-ink">{statusLabel || "Reading image..."}</span>
            </div>
            <span className="font-data text-[12px] font-semibold text-gold">{progress}%</span>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center gap-2.5 border border-cinnabar/55 bg-cinnabar-wash px-4 py-3 text-[13px] text-cinnabar rounded-[2px]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {!sourceBlob && !scanning && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="codex-plaque p-5">
              <div className="flex items-center gap-2 font-ui text-[12px] font-semibold tracking-[0.06em] uppercase text-gold">
                <Layers className="h-4 w-4" />
                <span>Weapon &amp; Armor Tooltips</span>
              </div>
              <p className="mt-2 font-ui text-[13px] leading-relaxed text-ink-muted">
                Reads Set Bonus, Tier, Base Line, 4 tuned affixes, and 6th Attunement directly into any slot.
              </p>
            </div>
            <div className="codex-plaque p-5">
              <div className="flex items-center gap-2 font-ui text-[12px] font-semibold tracking-[0.06em] uppercase text-celadon">
                <ClipboardPaste className="h-4 w-4" />
                <span>Character Details Menus</span>
              </div>
              <p className="mt-2 font-ui text-[13px] leading-relaxed text-ink-muted">
                Paste multiple scrolled screenshots via <strong className="font-semibold text-ink">+ Merge Scroll</strong> to fill your Meridian Ledger.
              </p>
            </div>
          </div>
        )}

        {previewUrl && (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="space-y-2.5 lg:col-span-5">
              <div className="flex items-center justify-between">
                <span className="font-ui text-[11.5px] font-semibold tracking-[0.06em] uppercase text-ink-subtle">Source Scroll</span>
                <div className="flex items-center gap-1.5">
                  {processedUrl && (
                    <button
                      type="button"
                      onClick={() => setShowProcessed(p => !p)}
                      className={`border px-2.5 py-1 text-[11.5px] font-medium rounded-[1px] ${
                        showProcessed ? "border-gold bg-gold-wash text-gold" : "border-line text-ink-muted"
                      }`}
                    >
                      {showProcessed ? "OCR View" : "Original"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowRawText(r => !r)}
                    className="flex items-center gap-1 border border-line px-2.5 py-1 text-[11.5px] font-medium text-ink-muted hover:text-ink rounded-[1px]"
                  >
                    <FileText className="h-3 w-3" />
                    <span>Raw</span>
                  </button>
                </div>
              </div>

              <div className="codex-sprite-well p-2">
                <img
                  src={showProcessed && processedUrl ? processedUrl : previewUrl}
                  alt="Screenshot preview"
                  className="max-h-[430px] w-full object-contain"
                />
              </div>

              {showRawText && (
                <textarea
                  aria-label="Raw OCR text"
                  value={rawText}
                  onChange={e => {
                    setRawText(e.target.value)
                    applyParsedResults(e.target.value, false)
                  }}
                  rows={7}
                  className="codex-input w-full p-3 text-[12px] leading-relaxed text-ink-muted"
                />
              )}
            </div>

            {hasScanResult && (
              <div className="codex-plaque space-y-5 p-5 lg:col-span-7">
                {activeKind === "gear" ? (
                  <>
                    <div className="codex-rule-b flex flex-wrap items-center justify-between gap-2 pb-3.5">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-celadon" />
                        <span className="font-display text-[12.5px] font-semibold tracking-[0.08em] uppercase text-ink">
                          Verified Piece Extraction
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={applyGearToBuild}
                        className="codex-btn-gold px-4 py-1.5 text-[12px] font-semibold"
                      >
                        Apply to {SLOT_LABELS[stagedSlotId]}
                      </button>
                    </div>

                    {gearWarnings.length > 0 && (
                      <div className="space-y-1.5 border border-gold/45 bg-gold-wash px-3.5 py-2.5 text-[12.5px] leading-relaxed text-gold rounded-[2px]">
                        {gearWarnings.map((w, idx) => (
                          <div key={`${w.lineIndex}-${idx}`} className="flex items-center gap-1.5">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            <span>{w.message}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="grid gap-3.5 sm:grid-cols-3">
                      <label className="space-y-1.5 sm:col-span-2">
                        <span className="block font-ui text-[11.5px] font-semibold tracking-[0.06em] uppercase text-ink-subtle">Piece Name</span>
                        <input
                          type="text"
                          value={stagedName}
                          onChange={e => setStagedName(e.target.value)}
                          className="codex-input w-full px-3 py-2 text-[13px]"
                        />
                      </label>
                      <div className="space-y-1.5">
                        <span className="block font-ui text-[11.5px] font-semibold tracking-[0.06em] uppercase text-ink-subtle">Target Slot</span>
                        <CodexSelect
                          ariaLabel="Target Gear Slot"
                          options={slotOptions}
                          value={stagedSlotId}
                          onChange={v => setStagedSlotId(v as GearSlotId)}
                          searchable={false}
                        />
                      </div>
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <span className="block font-ui text-[11.5px] font-semibold tracking-[0.06em] uppercase text-ink-subtle">Set Bonus</span>
                        <CodexSelect ariaLabel="Extracted Set Bonus" options={setOptions} value={stagedSetId} onChange={setStagedSetId} />
                      </div>
                      <div className="space-y-1.5">
                        <span className="block font-ui text-[11.5px] font-semibold tracking-[0.06em] uppercase text-ink-subtle">Gear Tier</span>
                        <CodexSelect
                          ariaLabel="Extracted Gear Tier"
                          options={tierOptions}
                          value={String(stagedTier)}
                          onChange={v => setStagedTier(Number(v))}
                          searchable={false}
                        />
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {stagedLines.map((line, idx) => {
                        const cap = tierAffixAnchor(stagedTier, line.stat)
                        const meta = TUNING_STAT_BY_KEY[line.stat]
                        return (
                          <div key={line.id} className="flex flex-wrap items-center gap-2.5 border border-line bg-panel-sunken p-2.5 rounded-[2px]">
                            <span className="w-11 shrink-0 font-data text-[11.5px] font-medium uppercase text-ink-subtle">
                              {idx === 0 ? "Base" : `L${idx + 1}`}
                            </span>
                            <div className="min-w-[170px] flex-1">
                              <CodexSelect
                                size="sm"
                                ariaLabel={`Extracted line ${idx + 1} stat`}
                                options={statOptions}
                                value={line.stat}
                                onChange={nextStat => {
                                  setStagedLines(prev => prev.map((p, i) => (i === idx ? { ...p, stat: nextStat as TuningStatKey } : p)))
                                }}
                              />
                            </div>
                            <input
                              type="number"
                              step="0.1"
                              aria-label={`Extracted line ${idx + 1} value`}
                              value={line.value}
                              onChange={e => {
                                const nextVal = Number(e.target.value) || 0
                                setStagedLines(prev => prev.map((p, i) => (i === idx ? { ...p, value: nextVal } : p)))
                              }}
                              className="codex-input w-20 px-2.5 py-1.5 text-right text-[13px]"
                            />
                            <span className="w-16 text-right font-data text-[11.5px] text-ink-subtle">
                              /{cap}
                              {meta.unit}
                            </span>
                          </div>
                        )
                      })}

                      <div className="flex flex-wrap items-center gap-2.5 border border-indigo/40 bg-indigo-wash p-2.5 rounded-[2px]">
                        <label className="flex w-11 shrink-0 items-center gap-1 font-data text-[11.5px] font-semibold uppercase text-indigo">
                          <input
                            type="checkbox"
                            checked={stagedAttuneOn}
                            onChange={e => setStagedAttuneOn(e.target.checked)}
                            className="accent-indigo"
                          />
                          6th
                        </label>
                        <div className="min-w-[170px] flex-1">
                          <CodexSelect
                            size="sm"
                            ariaLabel="Extracted Attunement Stat"
                            options={statOptions}
                            value={stagedAttuneStat}
                            onChange={v => setStagedAttuneStat(v as TuningStatKey)}
                          />
                        </div>
                        <input
                          type="number"
                          step="0.1"
                          aria-label="Extracted Attunement Value"
                          value={stagedAttuneValue}
                          onChange={e => setStagedAttuneValue(Number(e.target.value) || 0)}
                          className="codex-input w-20 px-2.5 py-1.5 text-right text-[13px] text-indigo"
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="codex-rule-b flex flex-wrap items-center justify-between gap-2 pb-3.5">
                      <div>
                        <div className="flex items-center gap-2">
                          <MetricGlyph metric="gauge" className="h-4 w-4" />
                          <span className="font-display text-[12.5px] font-semibold tracking-[0.08em] uppercase text-ink">
                            Character Stats ({statEntries.length} detected)
                          </span>
                        </div>
                        <p className="mt-0.5 font-ui text-[13px] leading-relaxed text-ink-muted">Applies to Meridian Ledger</p>
                      </div>

                      <div className="flex items-center gap-2">
                        {statsScanCount > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setStagedStats({})
                              setStatsScanCount(0)
                            }}
                            className="codex-btn-ink flex items-center gap-1 px-3 py-1.5 text-[12px]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Clear</span>
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={statEntries.length === 0}
                          onClick={applyStatsToBuild}
                          className="codex-btn-gold px-4 py-1.5 text-[12px] font-semibold disabled:opacity-50"
                        >
                          Apply Stats
                        </button>
                      </div>
                    </div>

                    {statEntries.length === 0 ? (
                      <div className="border border-line bg-panel-sunken p-5 text-center font-ui text-[13px] leading-relaxed text-ink-muted">
                        No character attribute rows matched in this crop. Try switching to Full Image above.
                      </div>
                    ) : (
                      <div className="grid max-h-[360px] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                        {statEntries.map(([key, row]) => (
                          <div
                            key={key}
                            className="flex items-center justify-between gap-2.5 border border-line bg-panel-sunken px-3.5 py-2.5 rounded-[2px]"
                          >
                            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={row.enabled}
                                onChange={e =>
                                  setStagedStats(prev => ({
                                    ...prev,
                                    [key]: { ...prev[key], enabled: e.target.checked },
                                  }))
                                }
                                className="h-3.5 w-3.5 accent-gold"
                              />
                              <span className="truncate text-[13px] font-medium text-ink">{row.label}</span>
                            </label>
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                step="0.1"
                                value={row.value}
                                onChange={e => {
                                  const val = Number(e.target.value) || 0
                                  setStagedStats(prev => ({
                                    ...prev,
                                    [key]: { ...prev[key], value: val },
                                  }))
                                }}
                                className="codex-input w-20 px-2.5 py-1.5 text-right text-[13px] text-gold"
                              />
                              <span className="w-3.5 font-data text-[11.5px] text-ink-subtle">{row.unit}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </CodexDrawer>
  )
}
