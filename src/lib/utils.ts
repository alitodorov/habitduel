import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateSlug(length = 8): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

export function getInitials(name: string): string {
  return name.slice(0, 2).toUpperCase()
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}

export function todayISO(): string {
  return new Date().toISOString().split('T')[0]
}

export function computeStreak(checkins: { date: string; validated: boolean }[]): number {
  const validated = checkins
    .filter(c => c.validated)
    .map(c => c.date)
    .sort()
    .reverse()

  if (validated.length === 0) return 0

  let streak = 0
  let cursor = new Date()

  for (const dateStr of validated) {
    const d = new Date(dateStr)
    const diff = Math.floor((cursor.getTime() - d.getTime()) / 86400000)
    if (diff <= 1) {
      streak++
      cursor = d
    } else {
      break
    }
  }

  return streak
}
