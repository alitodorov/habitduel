import { cn, getInitials } from '@/lib/utils'

interface AvatarProps {
  username: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const COLORS = [
  'from-[#ff3d5a] to-[#ff7b45]',
  'from-[#3b82f6] to-[#06b6d4]',
  'from-[#f0b429] to-[#f97316]',
  'from-[#8b5cf6] to-[#ec4899]',
  'from-[#10b981] to-[#06b6d4]',
]

function colorForUsername(username: string): string {
  const idx = username.charCodeAt(0) % COLORS.length
  return COLORS[idx]
}

export default function Avatar({ username, size = 'md', className }: AvatarProps) {
  const sizes = { sm: 'w-7 h-7 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-12 h-12 text-base' }
  const gradient = colorForUsername(username)

  return (
    <div
      className={cn(
        'rounded-full bg-gradient-to-br flex items-center justify-center font-display font-bold text-white shrink-0',
        gradient,
        sizes[size],
        className
      )}
    >
      {getInitials(username)}
    </div>
  )
}
