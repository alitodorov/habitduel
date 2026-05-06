# HabitDuel — Guide de déploiement

## Étape 1 — Supabase (5 min)

1. Aller sur https://supabase.com → Nouveau projet
2. Récupérer dans **Settings > API** :
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (ne pas exposer)

3. **SQL Editor** → coller et exécuter `supabase/migrations/001_init.sql`

4. **Database > Cron** → ajouter :
   ```
   Nom    : complete-expired-duels
   Schéma : public
   Fonction : complete_expired_duels
   Cron   : 0 1 * * *   (chaque nuit à 1h UTC)
   ```

## Étape 2 — Variables d'environnement locales

```bash
cp .env.example .env.local
# Remplir avec les valeurs Supabase
```

## Étape 3 — Test local

```bash
npm run dev
# Ouvrir http://localhost:3000
```

## Étape 4 — Déploiement Vercel

```bash
npm i -g vercel
vercel --cwd . --prod
```

Variables à configurer dans Vercel Dashboard (Settings > Environment Variables) :
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_APP_URL` = `https://ton-domaine.vercel.app`

## Checklist post-déploiement

- [ ] Signup fonctionne
- [ ] Création duel → lien généré
- [ ] Lien partagé → adversaire peut rejoindre
- [ ] Check-in quotidien possible une seule fois
- [ ] Validation adversaire fonctionne
- [ ] Scoreboard se met à jour
