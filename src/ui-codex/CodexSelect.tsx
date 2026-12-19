import { Check, ChevronDown, Search } from "lucide-react"
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { createPortal } from "react-dom"

export type CodexSelectOption = {
  value: string
  label: string
  subLabel?: string
  badge?: string
  icon?: ReactNode
  searchText?: string
}

export function CodexSelect({
  options,
  value,
  onChange,
  placeholder = "Select...",
  searchable,
  ariaLabel,
  className = "",
  size = "md",
  maxMenuWidth = 370,
}: {
  options: CodexSelectOption[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  searchable?: boolean
  ariaLabel?: string
  className?: string
  size?: "sm" | "md"
  maxMenuWidth?: number
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [highlightIdx, setHighlightIdx] = useState(0)
  const [coords, setCoords] = useState<{ left: number; top: number; width: number; flipUp: boolean }>({
    left: 0,
    top: 0,
    width: 260,
    flipUp: false,
  })

  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const selected = options.find(o => o.value === value)
  const showSearch = searchable ?? options.length >= 8

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter(o => {
      const hay = `${o.label} ${o.subLabel ?? ""} ${o.badge ?? ""} ${o.searchText ?? ""}`.toLowerCase()
      return hay.includes(q)
    })
  }, [options, query])

  const updatePosition = () => {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    const flipUp = spaceBelow < 280 && rect.top > 280
    const width = Math.min(window.innerWidth - 16, Math.max(rect.width, Math.min(maxMenuWidth, Math.max(rect.width, 260))))
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))
    const top = flipUp ? rect.top - 6 : rect.bottom + 6
    setCoords({ left, top, width, flipUp })
  }

  useEffect(() => {
    if (!open) return
    updatePosition()
    const onResizeOrScroll = () => updatePosition()
    window.addEventListener("resize", onResizeOrScroll)
    window.addEventListener("scroll", onResizeOrScroll, true)
    return () => {
      window.removeEventListener("resize", onResizeOrScroll)
      window.removeEventListener("scroll", onResizeOrScroll, true)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return
      setOpen(false)
    }
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onPointerDown)
    window.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onPointerDown)
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const idx = Math.max(
      0,
      filtered.findIndex(o => o.value === value),
    )
    setHighlightIdx(idx)
    if (showSearch) {
      const id = window.setTimeout(() => searchRef.current?.focus(), 15)
      return () => window.clearTimeout(id)
    }
    return undefined
  }, [open, showSearch])

  const handleSelect = (val: string) => {
    onChange(val)
    setOpen(false)
    setQuery("")
  }

  const onMenuKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault()
      setHighlightIdx(i => (filtered.length === 0 ? 0 : (i + 1) % filtered.length))
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setHighlightIdx(i => (filtered.length === 0 ? 0 : (i - 1 + filtered.length) % filtered.length))
    } else if (event.key === "Enter" && filtered[highlightIdx]) {
      event.preventDefault()
      handleSelect(filtered[highlightIdx].value)
    }
  }

  const padCls = size === "sm" ? "px-2.5 py-1.5 text-[12px]" : "px-3 py-2 text-[12.5px]"

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => {
          setQuery("")
          setOpen(prev => !prev)
        }}
        onKeyDown={onMenuKeyDown}
        className={`flex w-full items-center justify-between gap-2 rounded-[2px] border border-line-gold bg-panel-sunken text-left text-ink transition-colors hover:border-gold focus:border-gold focus:outline-none ${padCls} ${className}`}
      >
        <span className="flex min-w-0 flex-1 items-center gap-2">
          {selected?.icon && <span className="flex shrink-0 items-center justify-center">{selected.icon}</span>}
          <span className="truncate font-medium text-ink">{selected?.label ?? placeholder}</span>
          {selected?.badge && (
            <span className="shrink-0 rounded-[1px] border border-line-gold bg-gold-wash px-1.5 py-0.5 font-data text-[9.5px] uppercase text-gold">
              {selected.badge}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-gold/80 transition-transform ${open ? "rotate-180 text-gold" : ""}`}
        />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label={ariaLabel}
            onKeyDown={onMenuKeyDown}
            style={{
              position: "fixed",
              left: `${coords.left}px`,
              top: coords.flipUp ? undefined : `${coords.top}px`,
              bottom: coords.flipUp ? `${window.innerHeight - coords.top}px` : undefined,
              width: `${coords.width}px`,
            }}
            className="z-[95] overflow-hidden rounded-[2px] border border-gold/55 bg-panel shadow-2xl"
          >
            {showSearch && (
              <div className="codex-rule-b flex items-center gap-2 bg-panel-raised px-3 py-2">
                <Search className="h-3.5 w-3.5 shrink-0 text-gold/75" />
                <input
                  ref={searchRef}
                  type="text"
                  value={query}
                  onChange={e => {
                    setQuery(e.target.value)
                    setHighlightIdx(0)
                  }}
                  placeholder="Filter index..."
                  className="w-full bg-transparent text-[12px] text-ink placeholder:text-ink-subtle focus:outline-none"
                />
              </div>
            )}

            <div className="max-h-72 divide-y divide-line/60 overflow-y-auto p-1">
              {filtered.length === 0 ? (
                <div className="px-3 py-4 text-center font-editorial text-[14px] italic text-ink-muted">
                  No matching entry
                </div>
              ) : (
                filtered.map((opt, idx) => {
                  const isSelected = opt.value === value
                  const isHighlighted = idx === highlightIdx
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setHighlightIdx(idx)}
                      onClick={() => handleSelect(opt.value)}
                      className={`flex w-full items-center justify-between gap-2.5 px-2.5 py-2 text-left transition-colors ${
                        isSelected
                          ? "bg-gold-wash text-gold"
                          : isHighlighted
                            ? "bg-panel-raised text-ink"
                            : "text-ink-muted hover:bg-panel-raised/70 hover:text-ink"
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        {opt.icon && (
                          <div className="codex-sprite-well flex h-7 w-7 shrink-0 items-center justify-center p-1">
                            {opt.icon}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className={`truncate text-[12.5px] font-medium ${isSelected ? "text-gold" : "text-ink"}`}>
                              {opt.label}
                            </span>
                            {opt.badge && (
                              <span className="shrink-0 rounded-[1px] border border-line bg-panel-sunken px-1.5 py-0.5 font-data text-[9.5px] uppercase text-ink-muted">
                                {opt.badge}
                              </span>
                            )}
                          </div>
                          {opt.subLabel && <div className="truncate text-[11px] text-ink-subtle">{opt.subLabel}</div>}
                        </div>
                      </div>
                      {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-gold" />}
                    </button>
                  )
                })
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
