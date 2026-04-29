import Image from "next/image"
import { cn } from "@/lib/utils"

export function MedLinkLogo({
  className,
  showWord = true,
}: {
  className?: string
  showWord?: boolean
}) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Image
        src="/logo.png"
        alt="MedLink Logo"
        width={140}
        height={40}
        priority
        className="h-30 w-auto object-contain"
      />

      
    </div>
  )
}