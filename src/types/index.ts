export type DuelDuration = 7 | 14 | 30

export type StakeBadge = 'trophy' | 'streak_king' | 'champion'

export type DuelStatus = 'pending' | 'active' | 'completed'

export interface User {
  id: string
  username: string
  created_at: string
}

export interface Duel {
  id: string
  slug: string
  habit_name: string
  duration: DuelDuration
  stake_badge: StakeBadge
  creator_id: string
  opponent_id: string | null
  status: DuelStatus
  winner_id: string | null
  start_date: string | null
  end_date: string | null
  created_at: string
}

export interface CheckIn {
  id: string
  duel_id: string
  user_id: string
  date: string
  validated: boolean
  validated_at: string | null
  created_at: string
}

export interface UserBadge {
  id: string
  user_id: string
  badge_type: StakeBadge
  duel_id: string
  earned_at: string
}

export interface DuelWithUsers extends Duel {
  creator: User
  opponent: User | null
}

export interface DuelStats {
  user_streak: number
  opponent_streak: number
  user_completion_pct: number
  opponent_completion_pct: number
  days_remaining: number
  total_days: DuelDuration
}

export const BADGE_CONFIG: Record<StakeBadge, { label: string; emoji: string; color: string }> = {
  trophy:      { label: 'Trophée',        emoji: '🏆', color: 'text-yellow-400' },
  streak_king: { label: 'Roi du Streak',  emoji: '🔥', color: 'text-orange-400' },
  champion:    { label: 'Champion',       emoji: '💎', color: 'text-blue-400'   },
}
