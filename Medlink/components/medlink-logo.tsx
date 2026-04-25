import { cn } from "@/lib/utils"

export function MedLinkLogo({ className, showWord = true }: { className?: string; showWord?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        className="flex h-8 w-8 items-center justify-center rounded-lg text-primary-foreground"
        style={{ background: "linear-gradient(135deg, #0F6382 0%, #266F89 100%)" }}
        aria-hidden
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
          <path
            d="M12 2C10.5 6 7 7.5 3 8c2.2 6 5.5 10.5 9 14 3.5-3.5 6.8-8 9-14-4-.5-7.5-2-9-6z"
            fill="currentColor"
            opacity="0.9"
          />
          <path d="M12 7v8M8 11h8" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      {showWord && (
        <div className="flex flex-col leading-none">
          <span className="text-base font-semibold tracking-tight text-foreground">MedLink</span>
          <span className="text-[10px] text-muted-foreground">Public Healthcare</span>
        </div>
      )}
    </div>
  )
}
