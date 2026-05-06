import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import NavbarClient from './NavbarClient'

export default async function Navbar() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let username: string | null = null
  if (user) {
    const { data } = await supabase
      .from('users')
      .select('username')
      .eq('id', user.id)
      .single()
    username = data?.username ?? null
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-xl">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl">⚔️</span>
          <span className="font-display font-bold text-lg text-gradient">HabitDuel</span>
        </Link>
        <NavbarClient user={user} username={username} />
      </div>
    </header>
  )
}
