import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/layout/Navbar'
import DuelPageClient from './DuelPageClient'
import { todayISO } from '@/lib/utils'
import type { CheckIn, DuelWithUsers, StakeBadge } from '@/types'

export default async function DuelPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: duel } = await supabase
    .from('duels')
    .select(`
      *,
      creator:users!creator_id(id, username),
      opponent:users!opponent_id(id, username)
    `)
    .eq('slug', slug)
    .single() as { data: DuelWithUsers | null }

  if (!duel) notFound()

  // Checkins du duel
  let checkins: CheckIn[] = []
  if (duel.status !== 'pending') {
    const { data } = await supabase
      .from('checkins')
      .select('*')
      .eq('duel_id', duel.id)
      .order('date', { ascending: false })
    checkins = data ?? []
  }

  const today = todayISO()
  const myCheckinToday = user
    ? checkins.find(c => c.user_id === user.id && c.date === today)
    : null

  // Checkins adversaire non validés (que moi je peux valider)
  const opponentId = duel.creator_id === user?.id ? duel.opponent_id : duel.creator_id
  const pendingValidation = user
    ? checkins.filter(c => c.user_id === opponentId && !c.validated)
    : []

  // Streaks
  const creatorCheckins  = checkins.filter(c => c.user_id === duel.creator_id && c.validated)
  const opponentCheckins = checkins.filter(c => c.user_id === duel.opponent_id && c.validated)

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://habitduel.app'

  return (
    <div className="min-h-dvh flex flex-col">
      <Navbar />
      <DuelPageClient
        duel={duel}
        currentUserId={user?.id ?? null}
        checkins={checkins}
        myCheckinToday={myCheckinToday ?? null}
        pendingValidation={pendingValidation}
        creatorCheckinCount={creatorCheckins.length}
        opponentCheckinCount={opponentCheckins.length}
        shareUrl={`${appUrl}/duel/${slug}`}
        stakeType={duel.stake_badge as StakeBadge}
      />
    </div>
  )
}
