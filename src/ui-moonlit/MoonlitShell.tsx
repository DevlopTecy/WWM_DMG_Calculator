import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"

import { PATH_LABELS } from "@/data/catalog"
import { BUILD_PRESETS } from "@/data/presets"
import { WEAPONS } from "@/data/weapons"
import type { BuildConfig } from "@/engine/types"

import { weaponIconUrl } from "./icons"

export type MoonlitTab = "now" | "gear" | "stats" | "damage" | "simulate"

const NAV_ITEMS: Array<{ id: MoonlitTab; label: string; icon: string }> = [
  { id: "now", label: "Build", icon: "auto_awesome" },
  { id: "gear", label: "Gear", icon: "hardware" },
  { id: "stats", label: "Stats", icon: "tune" },
  { id: "damage", label: "Damage", icon: "bar_chart" },
  { id: "simulate", label: "Sim", icon: "scatter_plot" },
]

export function MoonlitShell({
  activeTab,
  onSelectTab,
  config,
  profiles,
  isDarkMode,
  onToggleTheme,
  onSelectProfile,
  onSelectWeapon,
  onOpenProfiles,
  onOpenSettings,
  onShareBuild,
  dpsDisplay,
  children,
}: {
  activeTab: MoonlitTab
  onSelectTab: (tab: MoonlitTab) => void
  config: BuildConfig
  profiles: BuildConfig[]
  isDarkMode: boolean
  onToggleTheme: () => void
  onSelectProfile: (id: string) => void
  onSelectWeapon: (weaponId: string) => void
  onOpenProfiles: () => void
  onOpenSettings: () => void
  onShareBuild: () => void
  dpsDisplay: string
  children: ReactNode
}) {
  const [profileOpen, setProfileOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const popoverRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const primaryWeapon = WEAPONS.find(w => w.id === config.weaponId) ?? WEAPONS[0]
  const secondaryWeapon = WEAPONS.find(w => w.id === config.secondaryWeaponId)
  const mainWeaponIcon = weaponIconUrl(primaryWeapon.id)
  const offWeaponIcon = weaponIconUrl(secondaryWeapon?.id)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setSearchQuery("")
        setCommandOpen(prev => !prev)
      }
      if (event.key === "Escape") {
        setProfileOpen(false)
        setCommandOpen(false)
        setSearchQuery("")
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  useEffect(() => {
    if (!profileOpen) return
    const onClick = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [profileOpen])

  useEffect(() => {
    if (commandOpen) {
      const id = window.setTimeout(() => searchInputRef.current?.focus(), 20)
      return () => window.clearTimeout(id)
    }
    return undefined
  }, [commandOpen])

  const filteredWeapons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return WEAPONS
    return WEAPONS.filter(
      w =>
        w.name.toLowerCase().includes(q) ||
        w.subPathLabel.toLowerCase().includes(q) ||
        PATH_LABELS[w.path].toLowerCase().includes(q) ||
        w.role.toLowerCase().includes(q),
    )
  }, [searchQuery])

  return (
    <div className="moonlit-shell min-h-screen w-full overflow-x-hidden bg-canvas text-ink">
      {/* 56px Sticky Top Bar */}
      <header className="sticky top-0 z-40 h-14 w-full border-b border-line bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-6">
          {/* Left: Lantern Emblem + Profile / Weapon Switcher */}
          <div className="relative flex min-w-0 flex-1 items-center gap-2 sm:flex-initial" ref={popoverRef}>
            <button
              type="button"
              onClick={() => onSelectTab("now")}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sand/30 bg-sand-container/60 text-sand transition-colors hover:border-sand/60"
              aria-label="WWM Build Lab Home"
            >
              <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.75">
                <path d="M12 2v3M8 5h8l1.5 3.5L16 17H8l-1.5-8.5L8 5Z" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M9 20h6M12 10v4" strokeLinecap="round" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => setProfileOpen(prev => !prev)}
              className="flex min-w-0 max-w-full items-center gap-2 rounded-lg border border-line bg-surface px-2 py-1.5 text-left transition-colors hover:border-line-strong hover:bg-surface-2 sm:px-2.5"
              aria-expanded={profileOpen}
              aria-label="Switch profile or weapon"
            >
              <div className="flex shrink-0 items-center -space-x-1">
                {mainWeaponIcon ? (
                  <img
                    src={mainWeaponIcon}
                    alt=""
                    className="h-5 w-5 rounded-full border border-line bg-[#1b1f26] object-contain p-0.5"
                  />
                ) : (
                  <span className="material-symbols-outlined text-[18px] text-sand">swords</span>
                )}
                {offWeaponIcon && (
                  <img
                    src={offWeaponIcon}
                    alt=""
                    className="h-5 w-5 rounded-full border border-line bg-[#1b1f26] object-contain p-0.5"
                  />
                )}
              </div>
              <div className="min-w-0 leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="max-w-[115px] truncate text-[13px] font-semibold text-ink sm:max-w-[180px]">
                    {config.name}
                  </span>
                  <span className="hidden rounded bg-surface-2 px-1.5 py-0.5 font-data text-[10px] font-medium text-sand sm:inline-block">
                    {config.conditions.enemyBracket}
                  </span>
                </div>
                <div className="max-w-[135px] truncate text-[11px] text-ink-muted sm:max-w-[220px]">
                  {primaryWeapon.name}
                  {secondaryWeapon ? ` + ${secondaryWeapon.name}` : ""}
                </div>
              </div>
              <span className="material-symbols-outlined shrink-0 text-[18px] text-ink-muted">expand_more</span>
            </button>

            {/* Profile Popover */}
            {profileOpen && (
              <div className="absolute left-0 top-[calc(100%+8px)] z-50 w-[min(360px,calc(100vw-24px))] rounded-2xl border border-line bg-surface p-4 shadow-2xl">
                <div className="flex items-center justify-between pb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                    Saved Profiles ({profiles.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      setSearchQuery("")
                      setCommandOpen(true)
                    }}
                    className="text-[12px] font-medium text-sand hover:underline"
                  >
                    Switch Build / Weapons →
                  </button>
                </div>

                <div className="max-h-56 space-y-1.5 overflow-y-auto pr-0.5">
                  {profiles.map(entry => {
                    const selected = entry.id === config.id
                    const entryWep = WEAPONS.find(w => w.id === entry.weaponId)
                    const entryWep2 = WEAPONS.find(w => w.id === entry.secondaryWeaponId)
                    const entryIcon1 = weaponIconUrl(entryWep?.id ?? entry.weaponId)
                    const entryIcon2 = weaponIconUrl(entryWep2?.id ?? entry.secondaryWeaponId)
                    const weaponSubtitle = `${entryWep?.name ?? entry.weaponId}${entryWep2 ? ` + ${entryWep2.name}` : ""}`
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => {
                          onSelectProfile(entry.id)
                          setProfileOpen(false)
                        }}
                        className={`flex w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                          selected
                            ? "border-sand/45 bg-sand-container/40 text-ink"
                            : "border-transparent bg-surface-2/60 text-ink-muted hover:border-line hover:text-ink"
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-2.5">
                          <div className="flex shrink-0 items-center -space-x-1.5">
                            {entryIcon1 ? (
                              <img
                                src={entryIcon1}
                                alt={entryWep?.name ?? ""}
                                className="h-7 w-7 rounded-lg border border-line bg-[#1b1f26] object-contain p-0.5"
                              />
                            ) : (
                              <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-[#1b1f26]">
                                <span className="material-symbols-outlined text-[15px] text-sand">swords</span>
                              </div>
                            )}
                            {entryIcon2 && (
                              <img
                                src={entryIcon2}
                                alt={entryWep2?.name ?? ""}
                                className="h-7 w-7 rounded-lg border border-line bg-[#1b1f26] object-contain p-0.5"
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-[13px] font-semibold text-ink">{entry.name}</span>
                              {selected && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sand" />}
                            </div>
                            <div className="truncate text-[11px] text-ink-muted">{weaponSubtitle}</div>
                          </div>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-0.5">
                          <span className="rounded-md bg-surface px-2 py-0.5 font-data text-[11px] text-ink-muted">
                            {entry.conditions.enemyBracket}
                          </span>
                          {selected && <span className="font-data text-[10px] font-medium text-sand">{dpsDisplay}</span>}
                        </div>
                      </button>
                    )
                  })}
                </div>

                <div className="my-3 border-t border-line" />

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      onOpenProfiles()
                    }}
                    className="flex items-center gap-2 rounded-xl border border-line bg-surface-2/80 px-3 py-2 text-[12px] font-medium text-ink transition-colors hover:border-line-strong"
                  >
                    <span className="material-symbols-outlined text-[16px] text-sand">group</span>
                    Profiles & Presets
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      onOpenSettings()
                    }}
                    className="flex items-center gap-2 rounded-xl border border-line bg-surface-2/80 px-3 py-2 text-[12px] font-medium text-ink transition-colors hover:border-line-strong"
                  >
                    <span className="material-symbols-outlined text-[16px] text-mist">tune</span>
                    Breakthrough Caps
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      onShareBuild()
                    }}
                    className="col-span-2 flex items-center justify-center gap-2 rounded-xl border border-line bg-surface-2/80 px-3 py-2 text-[12px] font-medium text-ink transition-colors hover:border-sand/50"
                  >
                    <span className="material-symbols-outlined text-[16px] text-sand">ios_share</span>
                    Copy Share Link
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Center: 5 Clean Destination Tabs (Desktop) */}
          <nav className="hidden h-full items-center gap-0.5 sm:flex" aria-label="Primary sections">
            {NAV_ITEMS.map(item => {
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex h-full items-center gap-1.5 px-3 text-[14px] font-medium transition-colors ${
                    active ? "text-sand" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <span className="material-symbols-outlined text-[17px]">{item.icon}</span>
                  <span>{item.label}</span>
                  {active && (
                    <span className="absolute bottom-0 left-2 right-2 h-[2px] rounded-full bg-sand" aria-hidden="true" />
                  )}
                </button>
              )
            })}
          </nav>

          {/* Right: Weapon Switcher + Share + Settings + Dusk/Dawn Toggle */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSearchQuery("")
                setCommandOpen(true)
              }}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2 text-[12px] font-medium text-ink-muted transition-colors hover:border-line-strong hover:text-ink sm:px-2.5"
              title="Switch Martial Art Weapon (Ctrl+K)"
            >
              <span className="material-symbols-outlined text-[16px]">search</span>
              <span className="hidden md:inline">Weapons</span>
              <kbd className="hidden rounded border border-line bg-surface-2 px-1 py-0.5 font-data text-[10px] text-ink-subtle lg:inline">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={onShareBuild}
              className="hidden h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-[12px] font-medium text-ink-muted transition-colors hover:border-line-strong hover:text-ink sm:flex"
              title="Copy shareable build link"
            >
              <span className="material-symbols-outlined text-[16px]">ios_share</span>
              <span className="hidden md:inline">Share</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
              title="Breakthrough & Combat Conditions"
              aria-label="Open Conditions"
            >
              <span className="material-symbols-outlined text-[17px]">tune</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted transition-colors hover:border-sand/50 hover:text-sand"
              title={isDarkMode ? "Switch to Dawn (Light)" : "Switch to Dusk (Dark)"}
              aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              <span className="material-symbols-outlined text-[18px]">
                {isDarkMode ? "light_mode" : "dark_mode"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="mx-auto max-w-[960px] px-4 pt-6 pb-24 sm:px-6 sm:pt-8 sm:pb-14">{children}</main>

      {/* Footer */}
      <footer className="hidden border-t border-line/70 py-5 sm:block">
        <div className="mx-auto flex max-w-[960px] flex-wrap items-center justify-between gap-3 px-6 text-[12px] text-ink-subtle">
          <span>WWM Build Lab · Clean-Room Where Winds Meet DPS Calculator</span>
          <span>MIT License · BT17–BT25 & Global/CN Meta</span>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Nav */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-center justify-around border-t border-line bg-surface/95 px-1 backdrop-blur-md sm:hidden"
        aria-label="Mobile sections"
      >
        {NAV_ITEMS.map(item => {
          const active = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={active ? "page" : undefined}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 py-1.5 transition-colors ${
                active ? "text-sand" : "text-ink-muted"
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              <span className="max-w-full truncate pb-0.5 text-[10px] font-medium leading-tight">{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Command Palette: All 26 Martial Art Weapons + Meta Presets */}
      {commandOpen && (
        <dialog
          open
          aria-modal="true"
          aria-label="Switch martial art weapon"
          className="fixed inset-0 z-50 m-0 flex h-full max-h-none w-full max-w-none items-start justify-center bg-transparent px-4 pt-16 text-ink"
        >
          <button
            type="button"
            aria-label="Close weapon selector"
            onClick={() => setCommandOpen(false)}
            className="fixed inset-0 cursor-default border-0 bg-black/60 backdrop-blur-[2px]"
          />
          <div className="relative z-10 w-full max-w-[580px] overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <span className="material-symbols-outlined text-[19px] text-ink-muted">search</span>
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={event => setSearchQuery(event.target.value)}
                placeholder="Search 26 Weapons or Paths (e.g. Nameless Sword, Heavenwill, Bamboocut)..."
                className="w-full bg-transparent text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                className="rounded px-1.5 py-0.5 font-data text-[11px] text-ink-muted hover:bg-surface-2"
              >
                ESC
              </button>
            </div>

            {!searchQuery.trim() && (
              <div className="border-b border-line bg-surface-2/40 px-3 py-2.5">
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                  Quick Presets ({BUILD_PRESETS.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {BUILD_PRESETS.map(p => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onSelectWeapon(p.config.weaponId)
                        setCommandOpen(false)
                      }}
                      className="rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink hover:border-sand/50 hover:text-sand"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="max-h-[55vh] divide-y divide-line/60 overflow-y-auto p-2">
              {filteredWeapons.map(w => {
                const active = w.id === config.weaponId
                const icon = weaponIconUrl(w.id)
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      onSelectWeapon(w.id)
                      setCommandOpen(false)
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors ${
                      active ? "bg-sand-container/45 text-ink" : "text-ink hover:bg-surface-2/80"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-[#1b1f26] p-1">
                        {icon ? (
                          <img src={icon} alt="" className="h-full w-full object-contain" />
                        ) : (
                          <span className="material-symbols-outlined text-[16px] text-sand">swords</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-[14px] font-semibold">{w.name}</span>
                          <span className="rounded bg-surface-2 px-1.5 py-0.5 font-data text-[10px] text-sand">
                            {w.releasedGlobal ? `Global ${w.globalTier}` : `CN ${w.cnTier}`}
                          </span>
                        </div>
                        <div className="truncate text-[11px] text-ink-muted">
                          {w.subPathLabel} · {w.role}
                        </div>
                      </div>
                    </div>
                    {active && <span className="font-data text-[11px] font-semibold text-sand">ACTIVE</span>}
                  </button>
                )
              })}
              {filteredWeapons.length === 0 && (
                <p className="px-4 py-8 text-center text-[13px] text-ink-muted">No matching weapons found.</p>
              )}
            </div>
          </div>
        </dialog>
      )}
    </div>
  )
}
