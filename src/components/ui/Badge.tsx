import { cn } from '@/lib/utils'
import { BADGE_CONFIG, type StakeBadge } from '@/types'

interface BadgeProps {
  type: StakeBadge
  size?: 'sm' | 'md' | 'lg'
  earned?: boolean
  className?: string
}

export default function Badge({ type, size = 'md', earned = false, className }: BadgeProps) {
  const cfg = BADGE_CONFIG[type]
  const sizes = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-3 py-1 text-sm gap-1.5',
    lg: 'px-4 py-2 text-base gap-2',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-mono font-medium border',
        earned
          ? 'bg-[var(--gold-dim)] border-[var(--gold)]/30 text-[var(--gold)]'
          : 'bg-white/5 border-white/10 text-[var(--text-secondary)]',
        sizes[size],
        className
      )}
    >
      <span>{cfg.emoji}</span>
      <span>{cfg.label}</span>
    </span>
  )
}
