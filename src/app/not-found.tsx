import Link from 'next/link'
import Button from '@/components/ui/Button'

export default function NotFound() {
  return (
    <div className="min-h-dvh flex items-center justify-center px-4">
      <div className="text-center">
        <div className="font-display font-bold text-8xl text-gradient mb-4">404</div>
        <h1 className="font-display font-bold text-2xl mb-2">Page introuvable</h1>
        <p className="text-[var(--text-secondary)] mb-8">Ce duel n'existe pas ou a été supprimé.</p>
        <Link href="/dashboard"><Button>Retour au tableau de bord</Button></Link>
      </div>
    </div>
  )
}
