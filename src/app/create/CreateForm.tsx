'use client'
import { useState, useTransition } from 'react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import { createDuel } from '@/app/actions/duels'
import { BADGE_CONFIG, type StakeBadge, type DuelDuration } from '@/types'

const DURATIONS: { value: DuelDuration; label: string; desc: string }[] = [
  { value: 7,  label: '7 jours',  desc: 'Sprint rapide' },
  { value: 14, label: '14 jours', desc: 'Challenge solide' },
  { value: 30, label: '30 jours', desc: 'Le vrai test' },
]

const BADGES: StakeBadge[] = ['trophy', 'streak_king', 'champion']

export default function CreateForm() {
  const [duration, setDuration]       = useState<DuelDuration>(14)
  const [badge, setBadge]             = useState<StakeBadge>('trophy')
  const [error, setError]             = useState<string | null>(null)
  const [isPending, startTransition]  = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    formData.set('duration', String(duration))
    formData.set('stake_badge', badge)
    startTransition(async () => {
      const result = await createDuel(formData)
      if (result?.error) setError(result.error)
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <Card className="animate-fade-up-1">
        <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)] mb-4">L'habitude</h2>
        <Input
          id="habit_name"
          name="habit_name"
          label="Décris le défi en quelques mots"
          placeholder="Courir 30 min chaque jour"
          maxLength={50}
          required
        />
      </Card>

      <Card className="animate-fade-up-2">
        <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)] mb-4">Durée du duel</h2>
        <div className="grid grid-cols-3 gap-3">
          {DURATIONS.map(d => (
            <button
              key={d.value}
              type="button"
              onClick={() => setDuration(d.value)}
              className={`rounded-xl p-4 text-left border transition-all duration-200 ${
                duration === d.value
                  ? 'border-[var(--accent)] bg-[var(--accent-dim)]'
                  : 'border-[var(--border)] bg-white/3 hover:bg-white/5'
              }`}
            >
              <div className="font-display font-bold text-lg">{d.label}</div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5">{d.desc}</div>
            </button>
          ))}
        </div>
      </Card>

      <Card className="animate-fade-up-3">
        <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)] mb-4">Badge en jeu</h2>
        <div className="flex flex-col gap-3">
          {BADGES.map(b => {
            const cfg = BADGE_CONFIG[b]
            return (
              <button
                key={b}
                type="button"
                onClick={() => setBadge(b)}
                className={`rounded-xl p-4 flex items-center gap-3 border transition-all duration-200 ${
                  badge === b
                    ? 'border-[var(--gold)] bg-[var(--gold-dim)]'
                    : 'border-[var(--border)] bg-white/3 hover:bg-white/5'
                }`}
              >
                <span className="text-2xl">{cfg.emoji}</span>
                <div>
                  <div className="font-medium text-sm">{cfg.label}</div>
                  <div className="text-xs text-[var(--text-muted)]">Symbolique — pour la gloire</div>
                </div>
                {badge === b && <span className="ml-auto text-[var(--gold)]">✓</span>}
              </button>
            )
          })}
        </div>
      </Card>

      {error && (
        <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      <Button type="submit" size="lg" loading={isPending} className="animate-fade-up-4">
        Créer le duel et obtenir le lien →
      </Button>
    </form>
  )
}
