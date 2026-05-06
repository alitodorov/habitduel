import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/layout/Navbar'
import Button from '@/components/ui/Button'
import { Card, CardTitle, CardMeta } from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Avatar from '@/components/ui/Avatar'
import { formatDate, todayISO } from '@/lib/utils'
import type { DuelWithUsers, StakeBadge } from '@/types'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth')

  const { data: profile } = await supabase
    .from('users')
    .select('username')
    .eq('id', user.id)
    .single()

  const { data: rawDuels } = await supabase
    .from('duels')
    .select(`
      *,
      creator:users!creator_id(id, username),
      opponent:users!opponent_id(id, username)
    `)
    .or(`creator_id.eq.${user.id},opponent_id.eq.${user.id}`)
    .order('created_at', { ascending: false })

  const today = todayISO()
  const activeDuels = (rawDuels ?? []).filter((d: DuelWithUsers) => d.status === 'active')
  const pendingDuels = (rawDuels ?? []).filter((d: DuelWithUsers) => d.status === 'pending')
  const completedDuels = (rawDuels ?? []).filter((d: DuelWithUsers) => d.status === 'completed')

  // Check-ins today pour chaque duel actif
  const checkinMap: Record<string, boolean> = {}
  if (activeDuels.length > 0) {
    const { data: todayCheckins } = await supabase
      .from('checkins')
      .select('duel_id')
      .in('duel_id', activeDuels.map((d: DuelWithUsers) => d.id))
      .eq('user_id', user.id)
      .eq('date', today)

    todayCheckins?.forEach((c: { duel_id: string }) => { checkinMap[c.duel_id] = true })
  }

  return (
    <div className="min-h-dvh flex flex-col">
      <Navbar />
      <main className="max-w-4xl mx-auto w-full px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 animate-fade-up">
          <div>
            <h1 className="font-display font-bold text-3xl">
              Bonjour, <span className="text-gradient">{profile?.username}</span> ⚔️
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1 font-mono">
              {activeDuels.length} duel{activeDuels.length !== 1 ? 's' : ''} actif{activeDuels.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Link href="/create">
            <Button>+ Nouveau duel</Button>
          </Link>
        </div>

        {/* Duels actifs */}
        {activeDuels.length > 0 && (
          <section className="mb-8 animate-fade-up-1">
            <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)] mb-4">Duels actifs</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {activeDuels.map((duel: DuelWithUsers) => {
                const opponent = duel.creator_id === user.id ? duel.opponent : duel.creator
                const doneToday = checkinMap[duel.id]
                const daysLeft = duel.end_date
                  ? Math.max(0, Math.ceil((new Date(duel.end_date).getTime() - Date.now()) / 86400000))
                  : duel.duration

                return (
                  <Link key={duel.id} href={`/duel/${duel.slug}`}>
                    <Card className="cursor-pointer hover:scale-[1.01] transition-transform duration-200" glow={doneToday ? false : 'red'}>
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <CardTitle>{duel.habit_name}</CardTitle>
                          <CardMeta>{daysLeft}j restants · {duel.duration}j total</CardMeta>
                        </div>
                        <Badge type={duel.stake_badge as StakeBadge} size="sm" />
                      </div>
                      <div className="flex items-center gap-2 mt-4">
                        {opponent && <Avatar username={opponent.username} size="sm" />}
                        <span className="text-sm text-[var(--text-secondary)]">
                          vs {opponent?.username ?? '...'}
                        </span>
                        <div className="flex-1" />
                        {doneToday ? (
                          <span className="text-xs font-mono text-green-400 bg-green-400/10 border border-green-400/20 px-2 py-0.5 rounded-full">
                            ✓ Checké
                          </span>
                        ) : (
                          <span className="text-xs font-mono text-[var(--accent)] bg-[var(--accent-dim)] border border-[var(--accent)]/20 px-2 py-0.5 rounded-full animate-pulse-slow">
                            À faire
                          </span>
                        )}
                      </div>
                    </Card>
                  </Link>
                )
              })}
            </div>
          </section>
        )}

        {/* Duels en attente */}
        {pendingDuels.length > 0 && (
          <section className="mb-8 animate-fade-up-2">
            <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)] mb-4">En attente d'adversaire</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {pendingDuels.map((duel: DuelWithUsers) => (
                <Link key={duel.id} href={`/duel/${duel.slug}`}>
                  <Card className="cursor-pointer hover:scale-[1.01] transition-transform" glow="blue">
                    <CardTitle>{duel.habit_name}</CardTitle>
                    <CardMeta className="mt-1">{duel.duration}j · En attente</CardMeta>
                    <div className="mt-3 text-xs font-mono text-[var(--text-muted)]">
                      Partage le lien →
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Duels terminés */}
        {completedDuels.length > 0 && (
          <section className="animate-fade-up-3">
            <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)] mb-4">Terminés</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {completedDuels.slice(0, 4).map((duel: DuelWithUsers) => {
                const won = duel.winner_id === user.id
                return (
                  <Link key={duel.id} href={`/duel/${duel.slug}`}>
                    <Card className="cursor-pointer opacity-70 hover:opacity-100 transition-opacity">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle>{duel.habit_name}</CardTitle>
                          <CardMeta>{formatDate(duel.end_date ?? duel.created_at)}</CardMeta>
                        </div>
                        {won && <Badge type={duel.stake_badge as StakeBadge} size="sm" earned />}
                      </div>
                    </Card>
                  </Link>
                )
              })}
            </div>
          </section>
        )}

        {/* Empty state */}
        {activeDuels.length === 0 && pendingDuels.length === 0 && completedDuels.length === 0 && (
          <div className="text-center py-24 animate-fade-up">
            <div className="text-6xl mb-6">⚔️</div>
            <h2 className="font-display font-bold text-2xl mb-3">Aucun duel en cours</h2>
            <p className="text-[var(--text-secondary)] mb-8">Lance ton premier défi et invite un ami.</p>
            <Link href="/create"><Button size="lg">Créer mon premier duel</Button></Link>
          </div>
        )}
      </main>
    </div>
  )
}
