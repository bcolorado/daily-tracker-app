import { LoaderCircle } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

export function Spinner({ className }: { className?: string }) {
  return <LoaderCircle className={cn('animate-spin', className)} aria-hidden />
}
