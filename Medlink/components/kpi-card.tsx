import { cn } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react"

export function KpiCard({
  label,
  value,
  icon: Icon,
  delta,
  intent = "default",
  hint,
}: {
  label: string
  value: string | number
  icon: LucideIcon
  delta?: { value: number; isGood?: boolean }
  intent?: "default" | "danger" | "warning" | "success"
  hint?: string
}) {
  const iconBg =
    intent === "danger"
      ? "bg-destructive/10 text-destructive"
      : intent === "warning"
        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
        : intent === "success"
          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          : "bg-primary/10 text-primary"

  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3 p-4">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold text-foreground">{value}</p>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
          {delta && (
            <p
              className={cn(
                "flex items-center gap-1 text-xs font-medium",
                delta.isGood ? "text-emerald-600 dark:text-emerald-400" : "text-destructive",
              )}
            >
              {delta.isGood ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
              {Math.abs(delta.value)}% vs last week
            </p>
          )}
        </div>
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", iconBg)}>
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  )
}
