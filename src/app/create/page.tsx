import Navbar from '@/components/layout/Navbar'
import CreateForm from './CreateForm'

export default function CreatePage() {
  return (
    <div className="min-h-dvh flex flex-col">
      <Navbar />
      <main className="max-w-lg mx-auto w-full px-4 py-10">
        <div className="mb-8 animate-fade-up">
          <h1 className="font-display font-bold text-3xl mb-2">Créer un duel</h1>
          <p className="text-[var(--text-secondary)]">
            Configure ton défi. Tu partageras le lien ensuite.
          </p>
        </div>
        <CreateForm />
      </main>
    </div>
  )
}
