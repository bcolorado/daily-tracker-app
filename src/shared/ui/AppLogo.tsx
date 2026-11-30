import { Flame } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

export function AppLogo({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex size-16 items-center justify-center rounded-[1.4rem] bg-linear-to-br from-orange-400 to-rose-500 text-white shadow-card',
        className,
      )}
      aria-hidden
    >
      <Flame className="size-1/2" strokeWidth={2.4} />
    </div>
  )
}
