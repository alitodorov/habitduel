'use server'
import { createClient } from '@/lib/supabase/server'
import { generateSlug, todayISO } from '@/lib/utils'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import type { DuelDuration, StakeBadge } from '@/types'

export async function createDuel(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth')

  const habit_name  = (formData.get('habit_name') as string)?.trim()
  const duration    = Number(formData.get('duration')) as DuelDuration
  const stake_badge = formData.get('stake_badge') as StakeBadge

  if (!habit_name || habit_name.length > 50) return { error: 'Habitude requise (max 50 chars).' }
  if (![7, 14, 30].includes(duration))       return { error: 'Durée invalide.' }
  if (!['trophy','streak_king','champion'].includes(stake_badge)) return { error: 'Badge invalide.' }

  const slug = generateSlug(8)

  const { error } = await supabase.from('duels').insert({
    slug,
    habit_name,
    duration,
    stake_badge,
    creator_id: user.id,
    status: 'pending',
  })

  if (error) return { error: error.message }

  redirect(`/duel/${slug}`)
}

export async function joinDuel(slug: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/auth?next=/duel/${slug}`)

  const { data: duel, error } = await supabase
    .from('duels')
    .select('*')
    .eq('slug', slug)
    .single()

  if (error || !duel) return { error: 'Duel introuvable.' }
  if (duel.status !== 'pending') return { error: 'Ce duel a déjà commencé ou est terminé.' }
  if (duel.creator_id === user.id) return { error: 'Tu ne peux pas rejoindre ton propre duel.' }
  if (duel.opponent_id) return { error: 'Ce duel a déjà un adversaire.' }

  const today = todayISO()
  const endDate = new Date(today)
  endDate.setDate(endDate.getDate() + duel.duration)

  const { error: updateError } = await supabase
    .from('duels')
    .update({
      opponent_id: user.id,
      status: 'active',
      start_date: today,
      end_date: endDate.toISOString().split('T')[0],
    })
    .eq('id', duel.id)

  if (updateError) return { error: updateError.message }

  revalidatePath(`/duel/${slug}`)
  return { success: true }
}

export async function checkIn(duelId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Non connecté.' }

  // Vérifier que le duel est actif et que l'user est participant
  const { data: duel } = await supabase
    .from('duels')
    .select('status, creator_id, opponent_id')
    .eq('id', duelId)
    .single()

  if (!duel) return { error: 'Duel introuvable.' }
  if (duel.status !== 'active') return { error: 'Ce duel n\'est pas actif.' }
  if (duel.creator_id !== user.id && duel.opponent_id !== user.id)
    return { error: 'Tu ne participes pas à ce duel.' }

  const today = todayISO()

  const { data: existing } = await supabase
    .from('checkins')
    .select('id')
    .eq('duel_id', duelId)
    .eq('user_id', user.id)
    .eq('date', today)
    .single()

  if (existing) return { error: 'Tu as déjà checké aujourd\'hui !' }

  const { error } = await supabase.from('checkins').insert({
    duel_id: duelId,
    user_id: user.id,
    date: today,
    validated: false,
  })

  if (error) return { error: error.message }

  revalidatePath('/duel/[slug]', 'page')
  return { success: true }
}

export async function validateCheckin(checkinId: string, duelSlug: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Non connecté.' }

  const { error } = await supabase
    .from('checkins')
    .update({ validated: true, validated_at: new Date().toISOString() })
    .eq('id', checkinId)
    .neq('user_id', user.id) // Ne peut pas valider son propre check-in

  if (error) return { error: error.message }

  revalidatePath(`/duel/${duelSlug}`)
  return { success: true }
}
