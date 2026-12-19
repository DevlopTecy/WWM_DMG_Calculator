import { X } from "lucide-react"
import { useEffect, type ReactNode } from "react"

import { ChopSeal, CornerFiligree } from "./Ornaments"

export function CodexDrawer({
  open,
  onClose,
  title,
  subtitle,
  seal = "卷",
  width = "md",
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  seal?: string
  width?: "md" | "lg" | "xl"
  children: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  const maxW = width === "xl" ? "max-w-[960px]" : width === "lg" ? "max-w-[660px]" : "max-w-[460px]"

  return (
    <dialog
      open
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 m-0 flex h-full max-h-none w-full max-w-none justify-end bg-transparent p-0 text-ink"
    >
      <button
        type="button"
        aria-label="Close drawer backdrop"
        onClick={onClose}
        className="fixed inset-0 cursor-default border-0 bg-black/68 backdrop-blur-[3px]"
      />
      <div
        className={`codex-drawer-in relative z-10 flex h-full w-full ${maxW} flex-col border-l border-line-gold bg-panel text-ink shadow-2xl`}
      >
        <CornerFiligree size={12} />
        <header className="codex-rule-b flex shrink-0 items-center justify-between gap-4 bg-panel-raised/70 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <ChopSeal text={seal} tone="cinnabar" size="sm" />
            <div className="min-w-0">
              <h2 className="truncate font-display text-[15px] font-semibold tracking-[0.09em] uppercase text-ink sm:text-[16px]">
                {title}
              </h2>
              {subtitle && <p className="mt-0.5 truncate font-editorial text-[14px] italic text-ink-muted">{subtitle}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="codex-btn-ink flex h-8 w-8 shrink-0 items-center justify-center text-ink-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
      </div>
    </dialog>
  )
}
