export type NormalizedCrop = {
  xPct: number
  yPct: number
  wPct: number
  hPct: number
}

export type PreparedOcrImages = {
  previewUrl: string
  invertedCanvas: HTMLCanvasElement
  thresholdCanvas: HTMLCanvasElement
  originalWidth: number
  originalHeight: number
  processedWidth: number
  processedHeight: number
  isDarkTheme: boolean
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error("Could not decode uploaded screenshot image."))
    img.src = src
  })
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n)
}

function computeOtsuThreshold(histogram: Int32Array, totalPixels: number): number {
  let sum = 0
  for (let i = 0; i < 256; i++) sum += i * histogram[i]

  let sumB = 0
  let wB = 0
  let maxVar = -1
  let threshold = 138

  for (let t = 0; t < 256; t++) {
    wB += histogram[t]
    if (wB === 0) continue
    const wF = totalPixels - wB
    if (wF === 0) break

    sumB += t * histogram[t]
    const mB = sumB / wB
    const mF = (sum - sumB) / wF
    const betweenVar = wB * wF * (mB - mF) * (mB - mF)
    if (betweenVar > maxVar) {
      maxVar = betweenVar
      threshold = t
    }
  }
  return threshold
}

/**
 * Prepares a game screenshot for Tesseract LSTM OCR:
 * 1. Applies optional crop rectangle.
 * 2. Upscales compact tooltips (~2.2x up to >=1350px wide) so small decimal glyphs are crisp.
 * 3. Produces two contrast-enhanced dark-text-on-white-paper canvases tailored to WWM's dark gold/white UI.
 */
export async function prepareScreenshotForOcr(
  file: Blob,
  crop: NormalizedCrop = { xPct: 0, yPct: 0, wPct: 1, hPct: 1 },
): Promise<PreparedOcrImages> {
  const objectUrl = URL.createObjectURL(file)
  try {
    const img = await loadHtmlImage(objectUrl)
    const sx = Math.max(0, Math.round(crop.xPct * img.naturalWidth))
    const sy = Math.max(0, Math.round(crop.yPct * img.naturalHeight))
    const sw = Math.max(16, Math.round(crop.wPct * img.naturalWidth))
    const sh = Math.max(16, Math.round(crop.hPct * img.naturalHeight))

    let scale = 1
    if (sw < 1350) {
      scale = Math.min(2.6, 1350 / sw)
    } else if (sw > 2400) {
      scale = 2400 / sw
    }

    const outW = Math.max(32, Math.round(sw * scale))
    const outH = Math.max(32, Math.round(sh * scale))

    const baseCanvas = document.createElement("canvas")
    baseCanvas.width = outW
    baseCanvas.height = outH
    const baseCtx = baseCanvas.getContext("2d", { willReadFrequently: true })
    if (!baseCtx) throw new Error("Canvas 2D context unavailable.")

    baseCtx.imageSmoothingEnabled = true
    baseCtx.imageSmoothingQuality = "high"
    baseCtx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH)

    const srcData = baseCtx.getImageData(0, 0, outW, outH)
    const px = srcData.data
    const pixelCount = outW * outH

    // Measure average luminance to confirm dark game UI vs light background
    let lumaSum = 0
    for (let i = 0; i < px.length; i += 4) {
      lumaSum += 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]
    }
    const isDarkTheme = lumaSum / Math.max(1, pixelCount) < 138

    const invCanvas = document.createElement("canvas")
    invCanvas.width = outW
    invCanvas.height = outH
    const invCtx = invCanvas.getContext("2d", { willReadFrequently: true })!
    const invImg = invCtx.createImageData(outW, outH)

    const binCanvas = document.createElement("canvas")
    binCanvas.width = outW
    binCanvas.height = outH
    const binCtx = binCanvas.getContext("2d", { willReadFrequently: true })!
    const binImg = binCtx.createImageData(outW, outH)

    const hist = new Int32Array(256)
    const lumaBuf = new Uint8ClampedArray(pixelCount)

    for (let p = 0; p < pixelCount; p++) {
      const i = p * 4
      const r = px[i]
      const g = px[i + 1]
      const b = px[i + 2]

      // Weight gold/amber & bright neutral glyphs equally so dark-UI warm text stays strong
      const stdLuma = 0.299 * r + 0.587 * g + 0.114 * b
      const warmPeak = 0.45 * r + 0.45 * g + 0.1 * b
      const fg = isDarkTheme ? Math.max(stdLuma, warmPeak) : stdLuma

      const normalized = isDarkTheme
        ? clampByte(255 - clampByte((fg - 26) * 1.48))
        : clampByte((fg - 20) * 1.25)

      lumaBuf[p] = normalized
      hist[normalized]++

      invImg.data[i] = normalized
      invImg.data[i + 1] = normalized
      invImg.data[i + 2] = normalized
      invImg.data[i + 3] = 255
    }

    const otsu = Math.min(205, Math.max(90, computeOtsuThreshold(hist, pixelCount)))
    for (let p = 0; p < pixelCount; p++) {
      const i = p * 4
      const bit = lumaBuf[p] >= otsu ? 255 : 0
      binImg.data[i] = bit
      binImg.data[i + 1] = bit
      binImg.data[i + 2] = bit
      binImg.data[i + 3] = 255
    }

    invCtx.putImageData(invImg, 0, 0)
    binCtx.putImageData(binImg, 0, 0)

    return {
      previewUrl: baseCanvas.toDataURL("image/png"),
      invertedCanvas: invCanvas,
      thresholdCanvas: binCanvas,
      originalWidth: img.naturalWidth,
      originalHeight: img.naturalHeight,
      processedWidth: outW,
      processedHeight: outH,
      isDarkTheme,
    }
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}
