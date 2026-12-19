import type { ReactNode } from "react"

/** Four tiny antique L-shaped gold fretwork brackets anchored inside the corners of a plaque. */
export function CornerFiligree({ size = 10, tone = "gold" }: { size?: number; tone?: "gold" | "cinnabar" | "celadon" }) {
  const colorClass =
    tone === "cinnabar" ? "border-cinnabar/60" : tone === "celadon" ? "border-celadon/60" : "border-gold/55"
  const dim = { width: `${size}px`, height: `${size}px` }
  return (
    <>
      <span
        aria-hidden="true"
        style={dim}
        className={`pointer-events-none absolute top-0 left-0 border-t-[1.5px] border-l-[1.5px] ${colorClass}`}
      />
      <span
        aria-hidden="true"
        style={dim}
        className={`pointer-events-none absolute top-0 right-0 border-t-[1.5px] border-r-[1.5px] ${colorClass}`}
      />
      <span
        aria-hidden="true"
        style={dim}
        className={`pointer-events-none absolute bottom-0 left-0 border-b-[1.5px] border-l-[1.5px] ${colorClass}`}
      />
      <span
        aria-hidden="true"
        style={dim}
        className={`pointer-events-none absolute bottom-0 right-0 border-b-[1.5px] border-r-[1.5px] ${colorClass}`}
      />
    </>
  )
}

/** Authentic square carved wax/vermilion chop seal badge. */
export function ChopSeal({
  text,
  tone = "cinnabar",
  size = "md",
  title,
}: {
  text: string
  tone?: "cinnabar" | "gold" | "celadon" | "indigo"
  size?: "xs" | "sm" | "md" | "lg"
  title?: string
}) {
  const palette =
    tone === "gold"
      ? "border-gold bg-gold-wash text-gold"
      : tone === "celadon"
        ? "border-celadon bg-celadon-wash text-celadon"
        : tone === "indigo"
          ? "border-indigo bg-indigo-wash text-indigo"
          : "border-cinnabar bg-cinnabar text-on-cinnabar"
  const sizing =
    size === "xs"
      ? "h-5 min-w-[20px] px-1 text-[9.5px]"
      : size === "sm"
        ? "h-6 min-w-[24px] px-1.5 text-[10.5px]"
        : size === "lg"
          ? "h-11 min-w-[44px] px-2 text-[17px]"
          : "h-7.5 min-w-[30px] px-1.5 text-[12px]"

  return (
    <span
      title={title}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-[2px] border font-seal font-bold leading-none tracking-wide ${palette} ${sizing}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[2px] border ${
          tone === "cinnabar" ? "border-on-cinnabar/45" : "border-current/35"
        }`}
      />
      <span className="relative">{text}</span>
    </span>
  )
}

/** Hairline horizontal antique divider with a centered rotated jade/gold diamond. */
export function ScrollDivider({ label, className = "" }: { label?: string; className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-line-gold to-line-gold" />
      <span className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.22em] text-ink-subtle font-display">
        <span className="h-1.5 w-1.5 rotate-45 border border-gold/65" aria-hidden="true" />
        {label && <span>{label}</span>}
        {label && <span className="h-1.5 w-1.5 rotate-45 border border-gold/65" aria-hidden="true" />}
      </span>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-line-gold to-line-gold" />
    </div>
  )
}

/** Subtle Song-dynasty misty mountain ink-wash silhouette anchored along the bottom viewport horizon. */
export function MountainHorizon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 240"
      preserveAspectRatio="none"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-0 h-[190px] w-full sm:h-[240px]"
    >
      {/* Distant wash range */}
      <path
        d="M0 195 L120 142 L235 162 L370 106 L515 150 L640 88 L790 138 L945 72 L1110 134 L1265 92 L1440 148 L1440 240 L0 240 Z"
        fill="var(--horizon-ink-far)"
      />
      {/* Closer ridge with sharp Song brush peaks */}
      <path
        d="M0 215 L95 178 L188 192 L290 150 L418 185 L560 128 L695 178 L840 145 L980 180 L1145 124 L1290 172 L1440 158 L1440 240 L0 240 Z"
        fill="var(--horizon-ink)"
      />
      {/* Hairline gold ridge rim trace */}
      <path
        d="M0 215 L95 178 L188 192 L290 150 L418 185 L560 128 L695 178 L840 145 L980 180 L1145 124 L1290 172 L1440 158"
        fill="none"
        stroke="var(--gold-dim)"
        strokeWidth="0.7"
        strokeOpacity="0.45"
      />
    </svg>
  )
}

/** Concentric celestial bronze armillary compass surrounding the Hero DPS centerpiece. */
export function ArmillaryRing({
  pct,
  children,
  size = 246,
}: {
  pct: number
  children: ReactNode
  size?: number
}) {
  const clamped = Math.max(0.04, Math.min(1, pct / 100))
  const r = 98
  const c = 2 * Math.PI * r
  const offset = c * (1 - clamped)
  const ticks = Array.from({ length: 36 }, (_, i) => i * 10)

  return (
    <div
      style={{ width: size, height: size }}
      className="relative flex shrink-0 items-center justify-center select-none"
    >
      {/* Static & slow-revolving concentric SVG geometry */}
      <svg viewBox="0 0 240 240" className="absolute inset-0 h-full w-full">
        <defs>
          <radialGradient id="codexArmillaryGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.16" />
            <stop offset="58%" stopColor="var(--gold)" stopOpacity="0.03" />
            <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="120" cy="120" r="116" fill="url(#codexArmillaryGlow)" />

        {/* Outer rotating degree compass */}
        <g className="codex-spin-slow">
          <circle
            cx="120"
            cy="120"
            r="112"
            fill="none"
            stroke="var(--gold-dim)"
            strokeWidth="0.9"
            strokeDasharray="2 5"
          />
          {ticks.map(deg => {
            const rad = (deg * Math.PI) / 180
            const major = deg % 90 === 0
            const mid = deg % 30 === 0
            const r1 = major ? 105 : mid ? 108 : 110
            const r2 = 114
            return (
              <line
                key={deg}
                x1={120 + r1 * Math.cos(rad)}
                y1={120 + r1 * Math.sin(rad)}
                x2={120 + r2 * Math.cos(rad)}
                y2={120 + r2 * Math.sin(rad)}
                stroke={major ? "var(--gold)" : "var(--gold-dim)"}
                strokeWidth={major ? "1.6" : "0.8"}
              />
            )
          })}
        </g>

        {/* Inner counter-rotating subtle hair-circle */}
        <g className="codex-spin-rev">
          <circle
            cx="120"
            cy="120"
            r="84"
            fill="none"
            stroke="var(--line)"
            strokeWidth="0.8"
            strokeDasharray="10 8 2 8"
          />
          <circle cx="120" cy="36" r="2.2" fill="var(--cinnabar)" fillOpacity="0.75" />
          <circle cx="120" cy="204" r="1.8" fill="var(--gold)" fillOpacity="0.65" />
        </g>

        {/* Static track */}
        <circle cx="120" cy="120" r={r} fill="none" stroke="var(--line)" strokeWidth="2.5" />

        {/* Live graduation progress arc */}
        <g transform="rotate(-90 120 120)">
          <circle
            cx="120"
            cy="120"
            r={r}
            fill="none"
            stroke="var(--gold)"
            strokeWidth="3.2"
            strokeDasharray={c}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
        </g>
      </svg>

      {/* Center slot */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  )
}
