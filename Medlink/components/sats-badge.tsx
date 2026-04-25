import { SATS_INFO } from "@/lib/sats"
import type { SatsLevel } from "@/lib/types"
import { cn } from "@/lib/utils"

export function SatsBadge({
  level,
  showLabel = true,
  size = "md",
  className,
}: {
  level?: SatsLevel
  showLabel?: boolean
  size?: "sm" | "md" | "lg"
  className?: string
}) {
  if (!level) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground",
          className,
        )}
      >
        <span className="h-2 w-2 rounded-full bg-muted-foreground/50" />
        Not triaged
      </span>
    )
  }
  const info = SATS_INFO[level]
  const sizeClasses =
    size === "lg" ? "px-3 py-1 text-sm" : size === "sm" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs"

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-semibold tracking-wide uppercase",
        sizeClasses,
        className,
      )}
      style={{ backgroundColor: info.hex, color: level === "yellow" ? "#111" : "#fff" }}
    >
      <span className="h-2 w-2 rounded-full bg-white/80" />
      {showLabel ? info.label : level}
    </span>
  )
}

export function SatsDot({ level }: { level?: SatsLevel }) {
  if (!level) return <span className="h-2.5 w-2.5 rounded-full bg-muted" />
  return <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: SATS_INFO[level].hex }} />
}
