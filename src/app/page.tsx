import Link from 'next/link'
import Button from '@/components/ui/Button'
import Navbar from '@/components/layout/Navbar'

const steps = [
  { num: '01', title: 'Crée le défi', desc: 'Choisis une habitude, une durée et un badge symbolique.', emoji: '⚔️' },
  { num: '02', title: 'Invite un ami', desc: 'Partage le lien en 1 clic. Ton adversaire rejoint instantanément.', emoji: '🔗' },
  { num: '03', title: 'Checke chaque jour', desc: 'Valide ta progression. Ton adversaire confirme. Streak grows.', emoji: '✅' },
  { num: '04', title: 'Remporte le badge', desc: 'Le meilleur streak remporte le trophée symbolique.', emoji: '🏆' },
]

const habits = [
  'Courir 30 min', 'Lire 20 pages', 'Méditer 10 min',
  'Coder 1h', 'Pas d\'alcool', 'Dormir avant minuit',
  'Aucun fastfood', 'Apprendre une langue', 'Cold shower',
]

export default function LandingPage() {
  return (
    <div className="min-h-dvh flex flex-col">
      <Navbar />

      {/* Hero */}
      <section className="relative flex-1 flex items-center justify-center px-4 py-20 overflow-hidden">
        {/* Background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[var(--accent)] opacity-[0.04] rounded-full blur-[100px]" />
          <div className="absolute bottom-1/3 right-1/4 w-64 h-64 bg-[var(--blue)] opacity-[0.04] rounded-full blur-[80px]" />
        </div>

        <div className="relative text-center max-w-2xl mx-auto">
          <div className="animate-fade-up inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border-bright)] bg-white/3 text-xs font-mono text-[var(--text-secondary)] mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse-slow" />
            Commitment device — pas de vrai argent, 100% éthique
          </div>

          <h1 className="animate-fade-up-1 font-display font-bold text-5xl sm:text-7xl leading-[1.05] tracking-tight mb-6">
            Défie un ami.{' '}
            <span className="text-gradient">Gagne tes habitudes.</span>
          </h1>

          <p className="animate-fade-up-2 text-lg text-[var(--text-secondary)] leading-relaxed mb-10 max-w-lg mx-auto">
            HabitDuel transforme tes objectifs en duel social. Check-in quotidien,
            validation peer-to-peer, badge symbolique pour le gagnant.
          </p>

          <div className="animate-fade-up-3 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/auth?mode=signup">
              <Button size="lg" className="w-full sm:w-auto animate-pulse-glow">
                Créer mon premier duel →
              </Button>
            </Link>
            <Link href="/auth">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                J'ai un lien de duel
              </Button>
            </Link>
          </div>

          {/* Habits cloud */}
          <div className="animate-fade-up-4 flex flex-wrap gap-2 justify-center mt-12">
            {habits.map(h => (
              <span key={h} className="px-3 py-1.5 rounded-full bg-white/4 border border-[var(--border)] text-xs text-[var(--text-muted)] font-mono">
                {h}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="px-4 pb-24 max-w-4xl mx-auto w-full">
        <div className="divider mb-16" />
        <h2 className="font-display font-bold text-3xl text-center mb-12">
          Comment ça marche
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((step) => (
            <div key={step.num} className="glass rounded-2xl p-5 hover:border-[var(--border-bright)] transition-all duration-300 group">
              <div className="font-mono text-xs text-[var(--text-muted)] mb-3">{step.num}</div>
              <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300">{step.emoji}</div>
              <h3 className="font-display font-semibold text-base mb-1.5">{step.title}</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA bottom */}
      <section className="px-4 pb-20">
        <div className="max-w-2xl mx-auto text-center glass rounded-3xl p-10 border border-[var(--accent)]/10">
          <h2 className="font-display font-bold text-3xl mb-4">
            Prêt à relever le défi ?
          </h2>
          <p className="text-[var(--text-secondary)] mb-8">
            Gratuit. Pas d'argent réel. Juste toi, un ami, et votre discipline.
          </p>
          <Link href="/auth?mode=signup">
            <Button size="lg">Commencer maintenant — c'est gratuit</Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-[var(--border)] py-6 px-4 text-center text-xs text-[var(--text-muted)] font-mono">
        ⚔️ HabitDuel — Commitment device éthique. No gambling. No real money.
      </footer>
    </div>
  )
}
