import { cn } from '@/lib/utils'

interface CardProps {
  children: React.ReactNode
  className?: string
  glow?: 'red' | 'gold' | 'blue' | false
}

export function Card({ children, className, glow = false }: CardProps) {
  const glows = {
    red:  'shadow-[0_0_30px_var(--accent-dim)] border-[var(--accent)]/20',
    gold: 'shadow-[0_0_30px_var(--gold-dim)] border-[var(--gold)]/20',
    blue: 'shadow-[0_0_30px_var(--blue-dim)] border-[var(--blue)]/20',
  }

  return (
    <div
      className={cn(
        'rounded-2xl glass p-5 transition-all duration-300',
        glow && glows[glow],
        className
      )}
    >
      {children}
    </div>
  )
}

export function CardTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <h3 className={cn('font-display font-semibold text-lg text-[var(--text-primary)] mb-1', className)}>
      {children}
    </h3>
  )
}

export function CardMeta({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn('text-xs text-[var(--text-muted)] font-mono uppercase tracking-wider', className)}>
      {children}
    </p>
  )
}
