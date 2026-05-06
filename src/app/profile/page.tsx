import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/layout/Navbar'
import { Card, CardTitle, CardMeta } from '@/components/ui/Card'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { formatDate } from '@/lib/utils'
import type { StakeBadge } from '@/types'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth')

  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: badges } = await supabase
    .from('user_badges')
    .select('*, duel:duels(habit_name, slug)')
    .eq('user_id', user.id)
    .order('earned_at', { ascending: false })

  const { data: duels } = await supabase
    .from('duels')
    .select(`*, creator:users!creator_id(username), opponent:users!opponent_id(username)`)
    .or(`creator_id.eq.${user.id},opponent_id.eq.${user.id}`)
    .order('created_at', { ascending: false })

  const won   = duels?.filter(d => d.winner_id === user.id).length ?? 0
  const total = duels?.length ?? 0
  const active = duels?.filter(d => d.status === 'active').length ?? 0

  return (
    <div className="min-h-dvh flex flex-col">
      <Navbar />
      <main className="max-w-2xl mx-auto w-full px-4 py-8">
        {/* Profile header */}
        <Card className="mb-6 animate-fade-up">
          <div className="flex items-center gap-4">
            <Avatar username={profile?.username ?? '?'} size="lg" />
            <div>
              <h1 className="font-display font-bold text-2xl">{profile?.username}</h1>
              <p className="text-sm text-[var(--text-secondary)] font-mono">{user.email}</p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Membre depuis {formatDate(profile?.created_at ?? '')}
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-[var(--border)]">
            <div className="text-center">
              <div className="font-display font-bold text-3xl text-gradient">{total}</div>
              <div className="text-xs text-[var(--text-muted)] font-mono mt-0.5">Duels total</div>
            </div>
            <div className="text-center">
              <div className="font-display font-bold text-3xl text-[var(--gold)]">{won}</div>
              <div className="text-xs text-[var(--text-muted)] font-mono mt-0.5">Victoires</div>
            </div>
            <div className="text-center">
              <div className="font-display font-bold text-3xl text-green-400">{active}</div>
              <div className="text-xs text-[var(--text-muted)] font-mono mt-0.5">En cours</div>
            </div>
          </div>
        </Card>

        {/* Badges gagnés */}
        {badges && badges.length > 0 && (
          <section className="mb-6 animate-fade-up-1">
            <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)] mb-3">
              Badges remportés ({badges.length})
            </h2>
            <div className="grid gap-3">
              {badges.map((b: { id: string; badge_type: StakeBadge; earned_at: string; duel: { habit_name: string; slug: string } | null }) => (
                <div key={b.id} className="glass rounded-xl px-4 py-3 flex items-center gap-3">
                  <Badge type={b.badge_type} earned size="sm" />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{b.duel?.habit_name ?? 'Duel supprimé'}</div>
                    <div className="text-xs text-[var(--text-muted)]">{formatDate(b.earned_at)}</div>
                  </div>
                  {b.duel?.slug && (
                    <Link href={`/duel/${b.duel.slug}`}>
                      <Button variant="ghost" size="sm">Voir →</Button>
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Historique duels */}
        {duels && duels.length > 0 && (
          <section className="animate-fade-up-2">
            <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)] mb-3">
              Historique ({duels.length})
            </h2>
            <div className="grid gap-3">
              {duels.map((d) => {
                const isCreator  = d.creator_id === user.id
                const opponent   = isCreator ? d.opponent : d.creator
                return (
                  <Link key={d.id} href={`/duel/${d.slug}`}>
                    <div className="glass rounded-xl px-4 py-3 flex items-center gap-3 hover:border-[var(--border-bright)] transition-all">
                      <div className="flex-1">
                        <div className="text-sm font-medium">{d.habit_name}</div>
                        <CardMeta>vs {opponent?.username ?? '?'} · {formatDate(d.created_at)}</CardMeta>
                      </div>
                      <span className={`text-xs font-mono px-2 py-0.5 rounded-full border ${
                        d.status === 'active'    ? 'text-green-400 bg-green-400/10 border-green-400/20' :
                        d.status === 'pending'   ? 'text-blue-400 bg-blue-400/10 border-blue-400/20' :
                        d.winner_id === user.id  ? 'text-[var(--gold)] bg-[var(--gold-dim)] border-[var(--gold)]/20' :
                        'text-[var(--text-muted)] bg-white/3 border-[var(--border)]'
                      }`}>
                        {d.status === 'active'    ? 'En cours' :
                         d.status === 'pending'   ? 'En attente' :
                         d.winner_id === user.id  ? '🏆 Gagné' : 'Terminé'}
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        )}

        {total === 0 && (
          <div className="text-center py-16 animate-fade-up">
            <div className="text-5xl mb-4">🏆</div>
            <h2 className="font-display font-bold text-xl mb-2">Aucun duel encore</h2>
            <p className="text-[var(--text-secondary)] mb-6">Crée ton premier duel pour commencer à construire ton historique.</p>
            <Link href="/create"><Button>Créer un duel</Button></Link>
          </div>
        )}
      </main>
    </div>
  )
}
