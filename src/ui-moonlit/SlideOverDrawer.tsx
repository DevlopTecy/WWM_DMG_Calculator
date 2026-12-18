import { useEffect, type ReactNode } from "react"

export function SlideOverDrawer({
  open,
  onClose,
  title,
  subtitle,
  width = "md",
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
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

  const maxW = width === "xl" ? "max-w-[920px]" : width === "lg" ? "max-w-[640px]" : "max-w-[440px]"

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
        className="fixed inset-0 cursor-default border-0 bg-black/60 backdrop-blur-[2px]"
      />
      <div
        className={`relative z-10 flex h-full w-full ${maxW} flex-col border-l border-line bg-surface text-ink shadow-2xl`}
      >
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="truncate text-[16px] font-semibold tracking-tight text-ink">{title}</h2>
            {subtitle && <p className="mt-0.5 truncate text-[12px] text-ink-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface-2 text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </header>
        <div className="moonlit-embedded-host flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
      </div>
    </dialog>
  )
}
