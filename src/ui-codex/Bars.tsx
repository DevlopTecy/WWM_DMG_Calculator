import { useLayoutEffect, useRef } from "react"

export function FlexBar({
  widthPct,
  heightPct,
  leftPct,
  className = "",
  title,
}: {
  widthPct?: number
  heightPct?: number
  leftPct?: number
  className?: string
  title?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.width = widthPct !== undefined ? `${widthPct}%` : ""
    el.style.height = heightPct !== undefined ? `${heightPct}%` : ""
    el.style.left = leftPct !== undefined ? `${leftPct}%` : ""
  }, [widthPct, heightPct, leftPct])

  return <div ref={ref} className={className} title={title} />
}
