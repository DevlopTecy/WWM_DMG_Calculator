import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"

import type { PathId } from "@/application/contracts"
import type { CalculatorSettings } from "@/application/contracts"
import { pathIcons } from "@/application/gameData/pathIcons"
import { pathIsSelectable, pathStatusLabel, typedPathDefinitions } from "@/application/gameData/paths"
import type { CharacterRoster } from "@/application/persistence/characterWorkspaces"
import { characterDisplayName } from "@/features/character/characterDisplayName"
import { gameText } from "@/i18n"

import { weaponIconUrl } from "./icons"

export type MoonlitTab = "now" | "gear" | "damage" | "simulate"

const navItems: Array<{ id: MoonlitTab; label: string; icon: string }> = [
  { id: "now", label: "Now", icon: "auto_awesome" },
  { id: "gear", label: "Gear", icon: "hardware" },
  { id: "damage", label: "Damage", icon: "analytics" },
  { id: "simulate", label: "Simulate", icon: "scatter_plot" },
]

export function MoonlitShell({
  activeTab,
  onSelectTab,
  pathId,
  settings,
  devMode,
  isDarkMode,
  onToggleTheme,
  roster,
  activeCharacterId,
  onSelectCharacter,
  onSelectPath,
  onOpenCharacters,
  onOpenSkills,
  onOpenSettings,
  onOpenUidImport,
  onShareBuild,
  dpsDisplay,
  children,
}: {
  activeTab: MoonlitTab
  onSelectTab: (tab: MoonlitTab) => void
  pathId: PathId
  settings: CalculatorSettings
  devMode: boolean
  isDarkMode: boolean
  onToggleTheme: () => void
  roster: CharacterRoster
  activeCharacterId: string
  onSelectCharacter: (id: string) => void
  onSelectPath: (id: PathId) => void
  onOpenCharacters: () => void
  onOpenSkills: () => void
  onOpenSettings: () => void
  onOpenUidImport: () => void
  onShareBuild: () => void
  dpsDisplay: string
  children: ReactNode
}) {
  const [profileOpen, setProfileOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const popoverRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const activeCharacter = roster.characters.find(entry => entry.id === activeCharacterId) ?? roster.characters[0]
  const pathDef = typedPathDefinitions[pathId]
  const pathLabel = gameText(pathDef.name)
  const mainWeaponIcon = weaponIconUrl(settings.weapons[0])
  const offWeaponIcon = weaponIconUrl(settings.weapons[1])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setCommandOpen(prev => !prev)
      }
      if (event.key === "Escape") {
        setProfileOpen(false)
        setCommandOpen(false)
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

  const openCommandPalette = () => {
    setSearchQuery("")
    setCommandOpen(true)
  }

  const closeCommandPalette = () => {
    setCommandOpen(false)
    setSearchQuery("")
  }

  const selectablePaths = useMemo(() => {
    const all = Object.entries(typedPathDefinitions) as Array<[PathId, (typeof typedPathDefinitions)[PathId]]>
    return all
      .filter(([, def]) => pathIsSelectable(def, devMode))
      .filter(([id, def]) => {
        if (!searchQuery.trim()) return true
        const q = searchQuery.toLowerCase()
        return gameText(def.name).toLowerCase().includes(q) || id.toLowerCase().includes(q)
      })
  }, [devMode, searchQuery])

  return (
    <div className="moonlit-shell min-h-screen w-full overflow-x-hidden bg-canvas text-ink">
      {/* Top Bar (56px sticky) */}
      <header className="sticky top-0 z-40 h-14 w-full border-b border-line bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-6">
          {/* Left: Lantern Emblem + Profile / Path Popover Trigger */}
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
              aria-label="Switch profile or path"
            >
              <div className="flex shrink-0 items-center -space-x-1">
                {mainWeaponIcon ? (
                  <img
                    src={mainWeaponIcon}
                    alt=""
                    className="h-5 w-5 rounded-full border border-line bg-[#1b1f26] object-contain p-0.5"
                  />
                ) : (
                  pathIcons[pathId] && (
                    <img src={pathIcons[pathId]} alt="" className="h-5 w-5 rounded-full object-contain" />
                  )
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
                  <span className="truncate text-[13px] font-semibold text-ink max-w-[115px] sm:max-w-[170px]">
                    {activeCharacter ? characterDisplayName(activeCharacter) : "Wanderer"}
                  </span>
                  <span className="hidden rounded bg-surface-2 px-1.5 py-0.5 font-data text-[10px] font-medium text-sand sm:inline-block">
                    BT{settings.breakthrough}
                  </span>
                </div>
                <div className="truncate text-[11px] text-ink-muted max-w-[125px] sm:max-w-[200px]">{pathLabel}</div>
              </div>
              <span className="material-symbols-outlined shrink-0 text-[18px] text-ink-muted">expand_more</span>
            </button>

            {/* Profile & Tools Popover (360px floating menu) */}
            {profileOpen && (
              <div className="absolute left-0 top-[calc(100%+8px)] z-50 w-[min(360px,calc(100vw-24px))] rounded-2xl border border-line bg-surface p-4 shadow-2xl">
                <div className="flex items-center justify-between pb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                    Saved Profiles ({roster.characters.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      openCommandPalette()
                    }}
                    className="text-[12px] font-medium text-sand hover:underline"
                  >
                    Switch Path →
                  </button>
                </div>

                <div className="max-h-52 space-y-1.5 overflow-y-auto pr-0.5">
                  {roster.characters.map(entry => {
                    const selected = entry.id === activeCharacterId
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => {
                          onSelectCharacter(entry.id)
                          setProfileOpen(false)
                        }}
                        className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition-colors ${
                          selected
                            ? "border-sand/45 bg-sand-container/40 text-ink"
                            : "border-transparent bg-surface-2/60 text-ink-muted hover:border-line hover:text-ink"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-[13px] font-semibold text-ink">
                              {characterDisplayName(entry)}
                            </span>
                            {selected && <span className="h-1.5 w-1.5 rounded-full bg-sand" />}
                          </div>
                          <div className="text-[11px] text-ink-muted">
                            {selected ? `${pathLabel} · ${dpsDisplay}` : "Saved character workspace"}
                          </div>
                        </div>
                        <span className="rounded-md bg-surface px-2 py-0.5 font-data text-[11px] text-ink-muted">
                          {selected ? `BT${settings.breakthrough}` : "Load"}
                        </span>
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
                      onOpenCharacters()
                    }}
                    className="flex items-center gap-2 rounded-xl border border-line bg-surface-2/80 px-3 py-2 text-[12px] font-medium text-ink transition-colors hover:border-line-strong"
                  >
                    <span className="material-symbols-outlined text-[16px] text-sand">group</span>
                    Characters
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      onOpenUidImport()
                    }}
                    className="flex items-center gap-2 rounded-xl border border-line bg-surface-2/80 px-3 py-2 text-[12px] font-medium text-ink transition-colors hover:border-line-strong"
                  >
                    <span className="material-symbols-outlined text-[16px] text-sage">badge</span>
                    Import UID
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
                    Settings & BT
                  </button>
                  {devMode ? (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false)
                        onOpenSkills()
                      }}
                      className="flex items-center gap-2 rounded-xl border border-line bg-surface-2/80 px-3 py-2 text-[12px] font-medium text-ink transition-colors hover:border-line-strong"
                    >
                      <span className="material-symbols-outlined text-[16px] text-rose">code</span>
                      Skill Editor
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false)
                        openCommandPalette()
                      }}
                      className="flex items-center gap-2 rounded-xl border border-line bg-surface-2/80 px-3 py-2 text-[12px] font-medium text-ink transition-colors hover:border-line-strong"
                    >
                      <span className="material-symbols-outlined text-[16px] text-ink-muted">explore</span>
                      All Paths
                    </button>
                  )}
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

          {/* Center: 4 Clean Destination Tabs (Desktop) */}
          <nav className="hidden h-full items-center gap-1 sm:flex" aria-label="Primary sections">
            {navItems.map(item => {
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex h-full items-center gap-1.5 px-3.5 text-[14px] font-medium transition-colors ${
                    active ? "text-sand" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span
                      className="absolute bottom-0 left-2 right-2 h-[2px] rounded-full bg-sand"
                      aria-hidden="true"
                    />
                  )}
                </button>
              )
            })}
          </nav>

          {/* Right: Path Picker / Search + Share + Settings + Dusk/Dawn Theme Toggle */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={openCommandPalette}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2 text-[12px] font-medium text-ink-muted transition-colors hover:border-line-strong hover:text-ink sm:px-2.5"
              title="Switch martial art path (Ctrl+K)"
            >
              <span className="material-symbols-outlined text-[16px]">search</span>
              <span className="hidden md:inline">Paths</span>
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
              title="Settings, Breakthrough & Server Mode"
              aria-label="Open Settings"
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
              <span className="material-symbols-outlined text-[18px]">{isDarkMode ? "light_mode" : "dark_mode"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Stage (Centered Focus Column max-w-[960px]) */}
      <main className="mx-auto max-w-[960px] px-4 pt-6 pb-24 sm:px-6 sm:pt-8 sm:pb-14">{children}</main>

      {/* Quiet Editorial Footer (Desktop) */}
      <footer className="hidden border-t border-line/70 py-5 sm:block">
        <div className="mx-auto flex max-w-[960px] flex-wrap items-center justify-between gap-3 px-6 text-[12px] text-ink-subtle">
          <span>
            WWM Build Lab · Powered by verified{" "}
            <a
              href="https://github.com/greydust/where-builds-meet"
              target="_blank"
              rel="noreferrer"
              className="text-ink-muted underline decoration-line-strong underline-offset-2 hover:text-sand"
            >
              Where Builds Meet
            </a>{" "}
            (GPL-3.0) math engine
          </span>
          <span>BT17–BT25 & Global · Open Source</span>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Nav (64px) */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-center justify-around border-t border-line bg-surface/95 backdrop-blur-md sm:hidden"
        aria-label="Mobile sections"
      >
        {navItems.map(item => {
          const active = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={active ? "page" : undefined}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-1.5 transition-colors ${
                active ? "text-sand" : "text-ink-muted"
              }`}
            >
              <span className="material-symbols-outlined text-[21px]">{item.icon}</span>
              <span className="text-[11px] font-medium">{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Command Palette for Quick Martial Art Path Switching */}
      {commandOpen && (
        <dialog
          open
          aria-modal="true"
          aria-label="Switch combat path"
          className="fixed inset-0 z-50 m-0 flex h-full max-h-none w-full max-w-none items-start justify-center bg-transparent px-4 pt-16 text-ink"
        >
          <button
            type="button"
            aria-label="Close path selector"
            onClick={closeCommandPalette}
            className="fixed inset-0 cursor-default border-0 bg-black/60 backdrop-blur-[2px]"
          />
          <div className="relative z-10 w-full max-w-[540px] overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <span className="material-symbols-outlined text-[19px] text-ink-muted">search</span>
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={event => setSearchQuery(event.target.value)}
                placeholder="Search Martial Art Path (e.g. Bellstrike, Bamboocut, Silkbind, Stonesplit)..."
                className="w-full bg-transparent text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none"
              />
              <button
                type="button"
                onClick={closeCommandPalette}
                className="rounded px-1.5 py-0.5 font-data text-[11px] text-ink-muted hover:bg-surface-2"
              >
                ESC
              </button>
            </div>
            <div className="max-h-[60vh] divide-y divide-line/60 overflow-y-auto p-2">
              {selectablePaths.map(([candidateId, def]) => {
                const active = candidateId === pathId
                const weapons = def.lockedWeapons
                const status = pathStatusLabel(def)
                const icon0 = weapons ? weaponIconUrl(weapons[0]) : undefined
                const icon1 = weapons ? weaponIconUrl(weapons[1]) : undefined
                return (
                  <button
                    key={candidateId}
                    type="button"
                    onClick={() => {
                      onSelectPath(candidateId)
                      closeCommandPalette()
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors ${
                      active ? "bg-sand-container/45 text-ink" : "hover:bg-surface-2/80 text-ink"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex shrink-0 items-center -space-x-1.5">
                        {icon0 ? (
                          <img
                            src={icon0}
                            alt=""
                            className="h-7 w-7 rounded-full border border-line bg-[#1b1f26] object-contain p-0.5"
                          />
                        ) : (
                          pathIcons[candidateId] && (
                            <img src={pathIcons[candidateId]} alt="" className="h-7 w-7 rounded-full object-contain" />
                          )
                        )}
                        {icon1 && (
                          <img
                            src={icon1}
                            alt=""
                            className="h-7 w-7 rounded-full border border-line bg-[#1b1f26] object-contain p-0.5"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-[14px] font-semibold">{gameText(def.name)}</span>
                          {status && (
                            <span className="rounded bg-surface-2 px-1.5 py-0.5 font-data text-[10px] text-ink-muted">
                              {status}
                            </span>
                          )}
                        </div>
                        <div className="truncate text-[11px] text-ink-muted">
                          {weapons ? `${weapons[0]} + ${weapons[1]}` : "Custom Mixed Martial Arts"}
                        </div>
                      </div>
                    </div>
                    {active && <span className="font-data text-[11px] font-semibold text-sand">ACTIVE</span>}
                  </button>
                )
              })}
              {selectablePaths.length === 0 && (
                <p className="px-4 py-8 text-center text-[13px] text-ink-muted">No matching paths found.</p>
              )}
            </div>
          </div>
        </dialog>
      )}
    </div>
  )
}
