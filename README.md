# ⚔️ HabitDuel

**Commitment device social — défiez un ami sur vos habitudes.**

Pas d'argent réel. Juste toi, un ami, et votre discipline.

---

## Concept

HabitDuel transforme tes objectifs en duel social :
1. Crée un défi (habitude + durée + badge symbolique)
2. Partage le lien à un ami en 1 clic
3. Check-in quotidien + validation peer-to-peer
4. Le meilleur streak remporte le badge

Position éthique : **commitment device**, pas gambling. Aucun argent ne circule.
Inspiré de Beeminder / StickK mais 100% social et sans friction réglementaire.

---

## Stack

| Couche | Technologie |
|--------|------------|
| Frontend | Next.js 14 App Router + Tailwind CSS |
| Auth / DB | Supabase (PostgreSQL + RLS + Realtime) |
| Déploiement | Vercel |
| Style | Syne + DM Mono + Inter |

---

## Fonctionnalités MVP

- **Créer un duel** : habitude (50 chars max), durée (7/14/30j), badge (🏆/🔥/💎)
- **Rejoindre via lien** : URL partageable `/duel/[slug]`
- **Check-in quotidien** : une seule fois par jour par participant
- **Validation peer** : l'adversaire valide ton check-in
- **Scoreboard temps réel** : streaks, % complétion, progression
- **Badge auto** : attribué au gagnant à la fin du duel via Supabase fonction PL/pgSQL
- **Profil** : historique duels, badges gagnés, stats

---

## Architecture

```
src/
  app/
    actions/          # Server Actions (auth, duels)
    auth/             # Login / Signup
    create/           # Formulaire création duel
    dashboard/        # Liste duels actifs
    duel/[slug]/      # Page duel (scoreboard, check-in, validation)
    profile/          # Profil + historique
  components/
    layout/           # Navbar (server + client)
    ui/               # Button, Card, Badge, Avatar, Input
  lib/
    supabase/         # client.ts (browser) + server.ts
    utils.ts          # cn, generateSlug, todayISO, computeStreak
  types/              # Types TypeScript + BADGE_CONFIG
  middleware.ts       # Auth guards sur /dashboard /create /profile
supabase/
  migrations/
    001_init.sql      # Schema + RLS + indexes + fonction auto-complete
```

### Schéma de données

```
users → duels → checkins → user_badges
              ↘ (creator/opponent FK)
```

### Sécurité
- RLS activée sur toutes les tables
- User ne peut pas valider son propre check-in (contrainte SQL + Server Action)
- Check-in unique par jour enforced via `UNIQUE(duel_id, user_id, date)`
- Zéro secret côté client — `SUPABASE_SERVICE_ROLE_KEY` jamais exposé

---

## Setup local

```bash
# 1. Cloner
git clone https://github.com/alitodorov/habitduel
cd habitduel

# 2. Installer les dépendances
npm install

# 3. Variables d'environnement
cp .env.example .env.local
# Remplir avec les valeurs Supabase (voir DEPLOY.md)

# 4. Lancer en dev
npm run dev
# → http://localhost:3000
```

---

## Déploiement

Voir **[DEPLOY.md](./DEPLOY.md)** pour le guide complet (Supabase + Vercel).

---

## Commandes utiles

```bash
npm run dev          # Dev server
npm run build        # Build production
npm run typecheck    # TypeScript check
npm run lint         # ESLint
```

---

## Roadmap V2

- [ ] Notifications push (Web Push API)
- [ ] Stakes réels via Stripe Escrow → perdant = don NGO
- [ ] Duels de groupe (3+ participants)
- [ ] Intégration wearables (Apple Health, Fitbit) pour vérification automatique
- [ ] Abonnement Pro (stats avancées, duels illimités)

---

## Repo

**https://github.com/alitodorov/habitduel**
