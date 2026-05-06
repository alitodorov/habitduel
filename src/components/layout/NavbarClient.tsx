'use client'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import { useState } from 'react'

export default function NavbarClient({
  user,
  username,
}: {
  user: User | null
  username: string | null
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function signOut() {
    setLoading(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/auth">
          <Button variant="ghost" size="sm">Connexion</Button>
        </Link>
        <Link href="/auth?mode=signup">
          <Button size="sm">Créer un compte</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3">
      <Link href="/create">
        <Button size="sm">+ Nouveau duel</Button>
      </Link>
      <Link href="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
        <Avatar username={username ?? '?'} size="sm" />
        <span className="text-sm text-[var(--text-secondary)] hidden sm:block font-mono">{username}</span>
      </Link>
      <Button variant="ghost" size="sm" onClick={signOut} loading={loading}>
        Déco
      </Button>
    </div>
  )
}
