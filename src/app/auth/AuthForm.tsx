'use client'
import { useState, useTransition } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { signIn, signUp } from '@/app/actions/auth'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

export default function AuthForm() {
  const params = useSearchParams()
  const [mode, setMode] = useState<'signin' | 'signup'>(
    params.get('mode') === 'signup' ? 'signup' : 'signin'
  )
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = mode === 'signup' ? await signUp(formData) : await signIn(formData)
      if (result?.error) setError(result.error)
    })
  }

  return (
    <div className="min-h-dvh flex items-center justify-center px-4 py-12">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[var(--accent)] opacity-[0.03] rounded-full blur-[120px]" />
      </div>

      <div className="relative w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <span className="text-2xl">⚔️</span>
            <span className="font-display font-bold text-xl text-gradient">HabitDuel</span>
          </Link>
          <h1 className="font-display font-bold text-2xl">
            {mode === 'signup' ? 'Créer un compte' : 'Se connecter'}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            {mode === 'signup' ? 'Prêt à relever un défi ?' : "Bon retour dans l'arène."}
          </p>
        </div>

        <div className="glass rounded-2xl p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === 'signup' && (
              <Input id="username" name="username" label="Pseudo" placeholder="ColdShowerKing" maxLength={30} required />
            )}
            <Input id="email" name="email" type="email" label="Email" placeholder="tu@exemple.com" required />
            <Input id="password" name="password" type="password" label="Mot de passe" placeholder="••••••••" minLength={8} required />
            {error && (
              <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">{error}</div>
            )}
            <Button type="submit" size="lg" loading={isPending} className="mt-1">
              {mode === 'signup' ? 'Créer mon compte' : 'Se connecter'}
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-[var(--text-secondary)] mt-5">
          {mode === 'signup' ? 'Déjà un compte ?' : 'Pas encore de compte ?'}{' '}
          <button
            onClick={() => { setMode(m => m === 'signup' ? 'signin' : 'signup'); setError(null) }}
            className="text-[var(--accent)] hover:underline font-medium"
          >
            {mode === 'signup' ? 'Se connecter' : 'Créer un compte'}
          </button>
        </p>
      </div>
    </div>
  )
}
