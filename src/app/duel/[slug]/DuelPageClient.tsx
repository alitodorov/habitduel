'use client'
import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { checkIn, joinDuel, validateCheckin } from '@/app/actions/duels'
import { Card, CardTitle, CardMeta } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Avatar from '@/components/ui/Avatar'
import { BADGE_CONFIG, type CheckIn, type DuelWithUsers, type StakeBadge } from '@/types'
import { formatDate } from '@/lib/utils'

interface Props {
  duel: DuelWithUsers
  currentUserId: string | null
  checkins: CheckIn[]
  myCheckinToday: CheckIn | null
  pendingValidation: CheckIn[]
  creatorCheckinCount: number
  opponentCheckinCount: number
  shareUrl: string
  stakeType: StakeBadge
}

export default function DuelPageClient({
  duel, currentUserId, checkins, myCheckinToday,
  pendingValidation, creatorCheckinCount, opponentCheckinCount,
  shareUrl, stakeType,
}: Props) {
  const router = useRouter()
  const [copied, setCopied]          = useState(false)
  const [error, setError]            = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const isParticipant   = currentUserId === duel.creator_id || currentUserId === duel.opponent_id
  const isCreator       = currentUserId === duel.creator_id
  const myCount         = isCreator ? creatorCheckinCount : opponentCheckinCount
  const opponentCount   = isCreator ? opponentCheckinCount : creatorCheckinCount
  const me              = isCreator ? duel.creator : duel.opponent
  const opponent        = isCreator ? duel.opponent : duel.creator
  const badgeCfg        = BADGE_CONFIG[stakeType]
  const totalDays       = duel.duration
  const daysLeft        = duel.end_date
    ? Math.max(0, Math.ceil((new Date(duel.end_date).getTime() - Date.now()) / 86400000))
    : duel.duration

  function copyLink() {
    navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleJoin() {
    setError(null)
    startTransition(async () => {
      const result = await joinDuel(duel.slug)
      if (result?.error) setError(result.error)
      else router.refresh()
    })
  }

  function handleCheckIn() {
    setError(null)
    startTransition(async () => {
      const result = await checkIn(duel.id)
      if (result?.error) setError(result.error)
    })
  }

  function handleValidate(checkinId: string) {
    setError(null)
    startTransition(async () => {
      const result = await validateCheckin(checkinId, duel.slug)
      if (result?.error) setError(result.error)
    })
  }

  return (
    <main className="max-w-2xl mx-auto w-full px-4 py-8">
      {/* Header */}
      <div className="mb-6 animate-fade-up">
        <div className="flex items-start gap-3 mb-2">
          <div className="flex-1">
            <h1 className="font-display font-bold text-3xl">{duel.habit_name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge type={stakeType} size="sm" earned={duel.status === 'completed'} />
              <span className="font-mono text-xs text-[var(--text-muted)]">
                {duel.status === 'pending'   && '⏳ En attente'}
                {duel.status === 'active'    && `${daysLeft}j restants`}
                {duel.status === 'completed' && '✅ Terminé'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* PENDING: share link */}
      {duel.status === 'pending' && (
        <Card className="mb-6 animate-fade-up-1" glow="blue">
          <h2 className="font-display font-semibold mb-1">Invite ton adversaire</h2>
          <p className="text-sm text-[var(--text-secondary)] mb-4">
            Partage ce lien. Le duel commence dès qu'il/elle accepte.
          </p>
          <div className="flex gap-2">
            <div className="flex-1 bg-white/5 border border-[var(--border)] rounded-xl px-4 py-2.5 font-mono text-xs text-[var(--text-secondary)] truncate">
              {shareUrl}
            </div>
            <Button onClick={copyLink} variant="outline" size="sm">
              {copied ? '✓ Copié' : 'Copier'}
            </Button>
          </div>
          {!isParticipant && currentUserId && (
            <Button onClick={handleJoin} loading={isPending} className="mt-4 w-full" size="lg">
              {badgeCfg.emoji} Accepter le défi
            </Button>
          )}
          {!currentUserId && (
            <Link href={`/auth?next=/duel/${duel.slug}`}>
              <Button className="mt-4 w-full" size="lg">
                Se connecter pour accepter
              </Button>
            </Link>
          )}
        </Card>
      )}

      {/* ACTIVE: scoreboard + check-in */}
      {duel.status === 'active' && isParticipant && (
        <>
          {/* Scoreboard */}
          <Card className="mb-4 animate-fade-up-1">
            <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)] mb-4">Scoreboard</h2>
            <div className="grid grid-cols-2 gap-4">
              {/* Moi */}
              <div className="text-center">
                {me && <Avatar username={me.username} size="lg" className="mx-auto mb-2" />}
                <div className="font-mono text-xs text-[var(--text-muted)] mb-1">{me?.username ?? 'Toi'}</div>
                <div className="font-display font-bold text-4xl text-gradient">{myCount}</div>
                <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {Math.round((myCount / totalDays) * 100)}% complétion
                </div>
              </div>
              {/* Adversaire */}
              <div className="text-center">
                {opponent ? (
                  <>
                    <Avatar username={opponent.username} size="lg" className="mx-auto mb-2" />
                    <div className="font-mono text-xs text-[var(--text-muted)] mb-1">{opponent.username}</div>
                    <div className="font-display font-bold text-4xl text-[var(--text-primary)]">{opponentCount}</div>
                    <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                      {Math.round((opponentCount / totalDays) * 100)}% complétion
                    </div>
                  </>
                ) : (
                  <div className="text-[var(--text-muted)] text-sm">En attente</div>
                )}
              </div>
            </div>
            {/* Progress bars */}
            <div className="mt-4 space-y-2">
              <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[var(--accent)] to-[#ff7b45] rounded-full transition-all duration-700"
                  style={{ width: `${(myCount / totalDays) * 100}%` }}
                />
              </div>
              <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[var(--blue)] to-[#06b6d4] rounded-full transition-all duration-700"
                  style={{ width: `${(opponentCount / totalDays) * 100}%` }}
                />
              </div>
            </div>
          </Card>

          {/* Check-in du jour */}
          <Card className="mb-4 animate-fade-up-2" glow={myCheckinToday ? false : 'red'}>
            {myCheckinToday ? (
              <div className="text-center py-2">
                <div className="text-4xl mb-2">✅</div>
                <div className="font-display font-semibold">Check-in fait aujourd'hui !</div>
                <div className="text-sm text-[var(--text-secondary)] mt-1">
                  {myCheckinToday.validated ? 'Validé par ton adversaire ✓' : 'En attente de validation'}
                </div>
              </div>
            ) : (
              <div className="text-center py-2">
                <div className="text-4xl mb-2">⚡</div>
                <h3 className="font-display font-semibold mb-1">Tu l'as fait aujourd'hui ?</h3>
                <p className="text-sm text-[var(--text-secondary)] mb-4">{duel.habit_name}</p>
                <Button onClick={handleCheckIn} loading={isPending} size="lg" className="w-full">
                  Oui, je l'ai fait ! ✓
                </Button>
              </div>
            )}
          </Card>

          {/* Validation adversaire */}
          {pendingValidation.length > 0 && (
            <Card className="mb-4 animate-fade-up-3" glow="gold">
              <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)] mb-3">
                À valider ({pendingValidation.length})
              </h2>
              <div className="space-y-2">
                {pendingValidation.map(c => (
                  <div key={c.id} className="flex items-center justify-between">
                    <span className="text-sm text-[var(--text-secondary)]">
                      {opponent?.username} — {formatDate(c.date)}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleValidate(c.id)}
                      loading={isPending}
                    >
                      Valider ✓
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}

      {/* COMPLETED */}
      {duel.status === 'completed' && (
        <Card className="mb-6 animate-fade-up-1 text-center py-8" glow="gold">
          <div className="text-5xl mb-4">{badgeCfg.emoji}</div>
          <h2 className="font-display font-bold text-2xl mb-2">Duel terminé !</h2>
          {duel.winner_id === currentUserId ? (
            <>
              <p className="text-[var(--text-secondary)] mb-4">Tu as remporté le badge !</p>
              <Badge type={stakeType} size="lg" earned />
            </>
          ) : duel.winner_id ? (
            <p className="text-[var(--text-secondary)]">
              {(duel.winner_id === duel.creator_id ? duel.creator : duel.opponent)?.username} a remporté le badge.
              Revanche ?
            </p>
          ) : (
            <p className="text-[var(--text-secondary)]">Égalité — match nul, les deux méritent le respect.</p>
          )}
          <div className="flex gap-3 justify-center mt-6">
            <Link href="/dashboard"><Button variant="outline">Tableau de bord</Button></Link>
            <Link href="/create"><Button>Nouveau duel</Button></Link>
          </div>
        </Card>
      )}

      {error && (
        <div className="mt-4 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {/* Feed des checkins */}
      {checkins.length > 0 && (
        <section className="mt-6 animate-fade-up-4">
          <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)] mb-3">Historique</h2>
          <div className="space-y-2">
            {checkins.slice(0, 20).map(c => {
              const isMe = c.user_id === currentUserId
              const who  = isMe ? me : opponent
              return (
                <div key={c.id} className="flex items-center gap-3 glass rounded-xl px-4 py-2.5">
                  {who && <Avatar username={who.username} size="sm" />}
                  <span className="text-sm flex-1">
                    <span className="font-medium">{who?.username ?? '?'}</span>
                    <span className="text-[var(--text-muted)]"> — {formatDate(c.date)}</span>
                  </span>
                  <span className={`text-xs font-mono px-2 py-0.5 rounded-full border ${
                    c.validated
                      ? 'text-green-400 bg-green-400/10 border-green-400/20'
                      : 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20'
                  }`}>
                    {c.validated ? '✓ validé' : '⏳ en attente'}
                  </span>
                </div>
              )
            })}
          </div>
        </section>
      )}
    </main>
  )
}
