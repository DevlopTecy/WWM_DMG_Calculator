import {
  Camera,
  ChevronDown,
  Moon,
  Search,
  Share2,
  SlidersHorizontal,
  Sun,
  Users,
  X,
} from "lucide-react"
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"

import { ENEMY_BRACKETS, PATH_LABELS } from "@/data/catalog"
import { BUILD_PRESETS } from "@/data/presets"
import { WEAPONS } from "@/data/weapons"
import type { BuildConfig, EnemyLevelBracket } from "@/engine/types"

import { CodexSelect, type CodexSelectOption } from "./CodexSelect"
import { ConditionGlyph, PathBadgeIcon, weaponIconUrl } from "./icons"
import { ChopSeal, CornerFiligree, MountainHorizon } from "./Ornaments"

export type CodexTab = "now" | "gear" | "stats" | "damage" | "simulate"

const NAV_ITEMS: Array<{ id: CodexTab; label: string; seal: string; title: string }> = [
  { id: "now", label: "Build", seal: "武", title: "Imperial Build Hall" },
  { id: "gear", label: "Gear", seal: "器", title: "Forged Armory Altar" },
  { id: "stats", label: "Stats", seal: "脉", title: "Meridian Character Ledger" },
  { id: "damage", label: "Damage", seal: "式", title: "Combat Rotation Scroll" },
  { id: "simulate", label: "Sim", seal: "演", title: "Imperial Divination" },
]

export function CodexShell({
  activeTab,
  onSelectTab,
  config,
  profiles,
  isDarkMode,
  onToggleTheme,
  onSelectProfile,
  onSelectWeapon,
  onSelectBracket,
  onOpenProfiles,
  onOpenSettings,
  onOpenScanner,
  onShareBuild,
  dpsDisplay,
  children,
}: {
  activeTab: CodexTab
  onSelectTab: (tab: CodexTab) => void
  config: BuildConfig
  profiles: BuildConfig[]
  isDarkMode: boolean
  onToggleTheme: () => void
  onSelectProfile: (id: string) => void
  onSelectWeapon: (weaponId: string) => void
  onSelectBracket: (bracket: EnemyLevelBracket) => void
  onOpenProfiles: () => void
  onOpenSettings: () => void
  onOpenScanner: () => void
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

  const bracketOptions: CodexSelectOption[] = useMemo(
    () =>
      ENEMY_BRACKETS.map(b => ({
        value: b.id,
        label: b.id,
        subLabel: `Solo Lv.${b.soloLevel} · Gear Lv.${b.gearTier} · Judge ${b.judgementResistancePct}%`,
        icon: <ConditionGlyph kind="bracket" className="h-3.5 w-3.5" />,
      })),
    [],
  )

  return (
    <div className="codex-ambient-bg relative min-h-screen w-full overflow-x-hidden text-ink">
      {/* Procedural silk grain & Song misty horizon */}
      <div className="codex-grain pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
      <MountainHorizon />

      {/* Desktop Vertical Bamboo-Slip Spine (78px) */}
      <aside
        aria-label="Primary codex navigation"
        className="codex-rule-r fixed inset-y-0 left-0 z-40 hidden w-[78px] flex-col items-center justify-between bg-panel/95 py-4 backdrop-blur-md lg:flex"
      >
        <div className="flex flex-col items-center gap-6">
          <button
            type="button"
            onClick={() => onSelectTab("now")}
            title="Tianji Codex · Home"
            aria-label="Tianji Codex Home"
            className="group transition-transform hover:scale-105"
          >
            <ChopSeal text="天" tone="cinnabar" size="lg" />
          </button>

          <nav className="flex flex-col items-center gap-2.5" aria-label="Codex sections">
            {NAV_ITEMS.map(item => {
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={active ? "page" : undefined}
                  title={item.title}
                  className={`group relative flex h-[54px] w-[62px] flex-col items-center justify-center gap-1 rounded-[2px] border transition-all ${
                    active
                      ? "border-gold/65 bg-gold-wash text-gold"
                      : "border-transparent text-ink-muted hover:border-line-gold hover:bg-panel-raised/70 hover:text-ink"
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 bottom-1.5 -left-[9px] w-[2.5px] bg-gold shadow-[0_0_8px_var(--gold)]"
                    />
                  )}
                  <span
                    className={`font-seal text-[17px] font-semibold leading-none transition-transform group-hover:-translate-y-0.5 ${
                      active ? "text-gold" : "text-ink-muted group-hover:text-ink"
                    }`}
                  >
                    {item.seal}
                  </span>
                  <span className="font-display text-[9px] tracking-[0.14em] uppercase">{item.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        {/* Bottom Utility Medallions */}
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSearchQuery("")
              setCommandOpen(true)
            }}
            title="Search 26 Weapons (Ctrl+K)"
            aria-label="Search weapons"
            className="codex-btn-ink flex h-9 w-9 items-center justify-center text-ink-muted"
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onShareBuild}
            title="Copy shareable codex link"
            aria-label="Share build"
            className="codex-btn-ink flex h-9 w-9 items-center justify-center text-ink-muted"
          >
            <Share2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            title="Breakthrough & Combat Conditions"
            aria-label="Open Conditions"
            className="codex-btn-ink flex h-9 w-9 items-center justify-center text-ink-muted"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title={isDarkMode ? "Switch to Imperial Silk Scroll (Light)" : "Switch to Black Lacquer (Dark)"}
            aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
            className="codex-btn-ink flex h-9 w-9 items-center justify-center text-gold"
          >
            {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </aside>

      {/* Main Column offset by desktop bamboo spine */}
      <div className="relative z-10 flex min-h-screen flex-col lg:pl-[78px]">
        {/* Top Brass Plaque Ribbon (54px) */}
        <header className="codex-rule-b sticky top-0 z-30 h-[56px] w-full bg-panel/90 backdrop-blur-md">
          <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-2 px-3 sm:px-6">
            {/* Left: Mobile Seal + Active Dual-Weapon Plaque */}
            <div className="relative flex min-w-0 flex-1 items-center gap-2.5" ref={popoverRef}>
              <button
                type="button"
                onClick={() => onSelectTab("now")}
                aria-label="Tianji Codex Home"
                className="shrink-0 lg:hidden"
              >
                <ChopSeal text="天" tone="cinnabar" size="sm" />
              </button>

              <button
                type="button"
                onClick={() => setProfileOpen(prev => !prev)}
                aria-expanded={profileOpen}
                aria-label="Switch profile or weapon"
                className="flex min-w-0 max-w-[360px] items-center gap-2.5 rounded-[2px] border border-line-gold bg-panel-sunken px-2.5 py-1.5 text-left transition-colors hover:border-gold"
              >
                <div className="flex shrink-0 items-center -space-x-1.5">
                  {mainWeaponIcon ? (
                    <span className="codex-sprite-well flex h-6.5 w-6.5 items-center justify-center p-0.5">
                      <img src={mainWeaponIcon} alt="" className="codex-sprite-img h-full w-full object-contain" />
                    </span>
                  ) : (
                    <PathBadgeIcon pathId={primaryWeapon.path} className="h-4 w-4" />
                  )}
                  {offWeaponIcon && (
                    <span className="codex-sprite-well flex h-6.5 w-6.5 items-center justify-center p-0.5">
                      <img src={offWeaponIcon} alt="" className="codex-sprite-img h-full w-full object-contain" />
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1 leading-tight">
                  <div className="truncate font-display text-[11.5px] font-semibold tracking-[0.06em] uppercase text-ink sm:text-[12px]">
                    {config.name}
                  </div>
                  <div className="truncate font-editorial text-[12.5px] italic text-ink-muted">
                    {secondaryWeapon ? `${primaryWeapon.name} · ${secondaryWeapon.name}` : primaryWeapon.name}
                  </div>
                </div>
                <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-gold transition-transform ${profileOpen ? "rotate-180" : ""}`} />
              </button>

              <span className="hidden font-display text-[10px] tracking-[0.24em] uppercase text-ink-subtle xl:inline">
                Tianji Codex · 天机谱
              </span>

              {/* Dual-Weapon Profiles Popover */}
              {profileOpen && (
                <div className="codex-plaque-elevated absolute top-[calc(100%+8px)] left-0 z-50 w-[min(390px,calc(100vw-24px))] p-4">
                  <CornerFiligree size={10} />
                  <div className="codex-rule-b flex items-center justify-between pb-2.5">
                    <span className="font-display text-[10.5px] font-semibold tracking-[0.16em] uppercase text-ink-muted">
                      Saved Folios ({profiles.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false)
                        setSearchQuery("")
                        setCommandOpen(true)
                      }}
                      className="font-display text-[10.5px] tracking-[0.1em] uppercase text-gold hover:underline"
                    >
                      Armory Index →
                    </button>
                  </div>

                  <div className="mt-2.5 max-h-60 space-y-1.5 overflow-y-auto pr-0.5">
                    {profiles.map(entry => {
                      const selected = entry.id === config.id
                      const w1 = WEAPONS.find(w => w.id === entry.weaponId)
                      const w2 = WEAPONS.find(w => w.id === entry.secondaryWeaponId)
                      const w1Icon = weaponIconUrl(entry.weaponId)
                      const w2Icon = weaponIconUrl(entry.secondaryWeaponId)
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => {
                            onSelectProfile(entry.id)
                            setProfileOpen(false)
                          }}
                          className={`flex w-full items-center justify-between gap-2.5 rounded-[2px] border px-2.5 py-2 text-left transition-colors ${
                            selected
                              ? "border-gold/65 bg-gold-wash text-ink"
                              : "border-line bg-panel-sunken text-ink-muted hover:border-line-gold hover:text-ink"
                          }`}
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-2.5">
                            <div className="flex shrink-0 items-center -space-x-1.5">
                              {w1Icon && (
                                <span className="codex-sprite-well flex h-7 w-7 items-center justify-center p-0.5">
                                  <img src={w1Icon} alt="" className="codex-sprite-img h-full w-full object-contain" />
                                </span>
                              )}
                              {w2Icon && (
                                <span className="codex-sprite-well flex h-7 w-7 items-center justify-center p-0.5">
                                  <img src={w2Icon} alt="" className="codex-sprite-img h-full w-full object-contain" />
                                </span>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate font-display text-[11.5px] font-semibold tracking-[0.04em] text-ink">
                                  {entry.name}
                                </span>
                                {selected && <span className="h-1.5 w-1.5 rotate-45 bg-cinnabar" />}
                              </div>
                              <div className="truncate text-[11px] text-ink-muted">
                                {selected ? dpsDisplay : `${w1?.name ?? entry.weaponId}${w2 ? ` + ${w2.name}` : ""}`}
                              </div>
                            </div>
                          </div>
                          <span className="shrink-0 rounded-[1px] border border-line-gold bg-panel px-1.5 py-0.5 font-data text-[10px] text-gold">
                            {entry.conditions.enemyBracket}
                          </span>
                        </button>
                      )
                    })}
                  </div>

                  <div className="codex-rule-t mt-3 grid grid-cols-2 gap-2 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false)
                        onOpenProfiles()
                      }}
                      className="codex-btn-ink flex items-center justify-center gap-1.5 px-2.5 py-2 text-[11.5px] font-medium"
                    >
                      <Users className="h-3.5 w-3.5 text-gold" />
                      <span>Manage Folios</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false)
                        onOpenSettings()
                      }}
                      className="codex-btn-ink flex items-center justify-center gap-1.5 px-2.5 py-2 text-[11.5px] font-medium"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5 text-indigo" />
                      <span>Tier &amp; Rules</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false)
                        onShareBuild()
                      }}
                      className="codex-btn-ink col-span-2 flex items-center justify-center gap-1.5 px-2.5 py-2 text-[11.5px] font-medium"
                    >
                      <Share2 className="h-3.5 w-3.5 text-gold" />
                      <span>Copy Codex Share Link</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right: BT Seal + OCR Scan + Live Brass DPS Ticker */}
            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden w-[112px] sm:block">
                <CodexSelect
                  size="sm"
                  ariaLabel="Breakthrough Tier"
                  options={bracketOptions}
                  value={config.conditions.enemyBracket}
                  onChange={v => onSelectBracket(v as EnemyLevelBracket)}
                  searchable={false}
                  maxMenuWidth={280}
                />
              </div>

              <button
                type="button"
                onClick={onOpenScanner}
                title="Scan Weapon / Armor or Stats Screenshot (OCR)"
                className="codex-btn-seal flex h-8 items-center gap-1.5 px-2.5 text-[11.5px] font-semibold"
              >
                <Camera className="h-3.5 w-3.5" />
                <span className="hidden sm:inline font-display tracking-[0.06em] uppercase text-[10.5px]">Scan</span>
              </button>

              <div className="hidden items-center gap-2 rounded-[2px] border border-gold/40 bg-gold-wash px-3 py-1 md:flex">
                <span className="font-display text-[9.5px] tracking-[0.16em] uppercase text-ink-muted">DPS</span>
                <span className="font-data text-[13px] font-semibold text-gold">{dpsDisplay.replace(" DPS", "")}</span>
              </div>

              {/* Mobile utility buttons */}
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("")
                  setCommandOpen(true)
                }}
                aria-label="Search weapons"
                className="codex-btn-ink flex h-8 w-8 items-center justify-center text-ink-muted lg:hidden"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
                className="codex-btn-ink flex h-8 w-8 items-center justify-center text-gold lg:hidden"
              >
                {isDarkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </header>

        {/* Stage */}
        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 pt-6 pb-28 sm:px-6 sm:pt-8 lg:px-10 lg:pb-16">
          <div key={activeTab} className="codex-reveal">
            {children}
          </div>
        </main>

        {/* Refined Footer */}
        <footer className="codex-rule-t hidden py-4 lg:block">
          <div className="mx-auto flex max-w-[1280px] items-center justify-between px-10 text-[11px] text-ink-subtle">
            <span className="font-display tracking-[0.14em] uppercase">Tianji Codex · 天机谱</span>
            <span className="font-editorial text-[13.5px] italic">
              Clean-Room MIT License · Breakthroughs BT17–BT25 · Local Offline OCR
            </span>
          </div>
        </footer>
      </div>

      {/* Mobile Fixed Lacquer Dock */}
      <nav
        aria-label="Mobile sections"
        className="codex-rule-t fixed inset-x-0 bottom-0 z-40 flex h-[64px] items-center justify-around bg-panel/95 px-1 backdrop-blur-md lg:hidden"
      >
        {NAV_ITEMS.map(item => {
          const active = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 py-1.5 transition-colors ${
                active ? "text-gold" : "text-ink-muted"
              }`}
            >
              {active && <span aria-hidden="true" className="absolute top-0 inset-x-3 h-[2px] bg-gold" />}
              <span className="font-seal text-[18px] leading-none font-semibold">{item.seal}</span>
              <span className="max-w-full truncate pb-0.5 font-display text-[9px] tracking-[0.1em] uppercase leading-tight">
                {item.label}
              </span>
            </button>
          )
        })}
      </nav>

      {/* Command Index: 26 Martial Art Weapons */}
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
            className="fixed inset-0 cursor-default border-0 bg-black/70 backdrop-blur-[3px]"
          />
          <div className="codex-plaque-elevated relative z-10 w-full max-w-[620px] overflow-hidden shadow-2xl">
            <CornerFiligree size={12} />
            <div className="codex-rule-b flex items-center gap-3 bg-panel px-4 py-3.5">
              <ChopSeal text="刃" tone="cinnabar" size="xs" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={event => setSearchQuery(event.target.value)}
                placeholder="Search 26 Weapons or Paths (e.g. Nameless Sword, Heavenwill, Hengdao)..."
                className="w-full bg-transparent text-[13.5px] text-ink placeholder:text-ink-subtle focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                className="codex-btn-ink flex h-7 w-7 shrink-0 items-center justify-center text-ink-muted"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {!searchQuery.trim() && (
              <div className="codex-rule-b bg-panel-sunken px-4 py-3">
                <div className="mb-2 font-display text-[9.5px] tracking-[0.18em] uppercase text-ink-subtle">
                  Curated Build Archetypes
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
                      className="codex-btn-ink px-2.5 py-1 text-[11px] font-medium"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="max-h-[55vh] divide-y divide-line/60 overflow-y-auto p-1.5">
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
                    className={`flex w-full items-center justify-between px-3 py-2.5 text-left transition-colors ${
                      active ? "bg-gold-wash text-gold" : "text-ink hover:bg-panel-sunken"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="codex-sprite-well flex h-9 w-9 shrink-0 items-center justify-center p-1">
                        {icon ? (
                          <img src={icon} alt="" className="codex-sprite-img h-full w-full object-contain" />
                        ) : (
                          <PathBadgeIcon pathId={w.path} className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-display text-[13px] font-semibold tracking-[0.04em]">
                            {w.name}
                          </span>
                          <span className="rounded-[1px] border border-line-gold bg-panel px-1.5 py-0.5 font-data text-[9.5px] uppercase text-gold">
                            {w.releasedGlobal ? `GL ${w.globalTier}` : `CN ${w.cnTier}`}
                          </span>
                        </div>
                        <div className="truncate font-editorial text-[13px] italic text-ink-muted">
                          {w.subPathLabel} — {w.role}
                        </div>
                      </div>
                    </div>
                    {active && <ChopSeal text="用" tone="gold" size="xs" />}
                  </button>
                )
              })}
              {filteredWeapons.length === 0 && (
                <p className="px-4 py-8 text-center font-editorial text-[15px] italic text-ink-muted">
                  No matching weapon inscribed in the codex.
                </p>
              )}
            </div>
          </div>
        </dialog>
      )}
    </div>
  )
}
