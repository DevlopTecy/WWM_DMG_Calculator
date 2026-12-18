import type { BuildConfig } from "./types"

function toBase64Url(bytes: Uint8Array): string {
  let binary = ""
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "")
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replaceAll("-", "+").replaceAll("_", "/") + "=".repeat((4 - (str.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

export async function createBuildShareUrl(config: BuildConfig): Promise<string> {
  const raw = new TextEncoder().encode(JSON.stringify(config))
  if (typeof CompressionStream !== "undefined") {
    const stream = new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate-raw"))
    const buf = new Uint8Array(await new Response(stream).arrayBuffer())
    return `${window.location.origin}${window.location.pathname}#b=${toBase64Url(buf)}`
  }
  return `${window.location.origin}${window.location.pathname}#b=j:${toBase64Url(raw)}`
}

export async function readSharedBuildFromHash(): Promise<BuildConfig | null> {
  const hash = window.location.hash.slice(1)
  const encoded = new URLSearchParams(hash).get("b")
  if (!encoded) return null
  try {
    if (encoded.startsWith("j:")) {
      const json = new TextDecoder().decode(fromBase64Url(encoded.slice(2)))
      return JSON.parse(json) as BuildConfig
    }
    const bytes = fromBase64Url(encoded)
    const stream = new Blob([new Uint8Array(bytes)]).stream().pipeThrough(new DecompressionStream("deflate-raw"))
    const json = new TextDecoder().decode(await new Response(stream).arrayBuffer())
    return JSON.parse(json) as BuildConfig
  } catch {
    return null
  }
}
