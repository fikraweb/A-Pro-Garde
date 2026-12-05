# A PRO GARDE

Site bilingue français et arabe pour une entreprise de gardiennage, nettoyage professionnel et entretien des espaces verts. Next.js, TypeScript, Tailwind CSS et SQLite.

Le français utilise les adresses existantes. Les pages arabes utilisent le préfixe `/ar` et une mise en page de droite à gauche. Le sélecteur conserve la page et ses paramètres. Les traductions de l’interface se trouvent dans `lib/translations.ts`. Les détails d’entreprise provenant des variables d’environnement sont affichés tels qu’ils ont été saisis.

L’emblème 3D associe un bouclier à la sécurité, un éclat à la propreté et une feuille à l’entretien paysager. Le fichier transparent est disponible dans `public/logo-3d.webp`.

## Développement local

Utiliser Node.js 24 et npm. Depuis la racine du dépôt :

```sh
npm ci
cp -n .env.example .env.local
npm run dev -- --hostname 0.0.0.0 --port 3000
```

Le site, le devis et le formulaire de contact fonctionnent avec SQLite sans service externe. Le dossier `data/` est ignoré par Git. `SITE_URL` peut rester vide en développement. Renseignez-le avant de construire le site de production pour activer les URL canoniques, les aperçus sociaux absolus et le sitemap.

## Administration

Renseignez `ADMIN_EMAIL` dans la configuration du serveur. Utilisez un mot de passe robuste et générez le hash scrypt sans saisir le mot de passe dans une commande enregistrée dans l’historique :

```bash
read -rsp 'Mot de passe administrateur : ' apg_admin_password
printf '%s' "$apg_admin_password" | node scripts/admin-password.mjs
unset apg_admin_password
printf '\n'
```

Copiez le hash dans `ADMIN_PASSWORD_HASH` via la configuration du serveur, puis redémarrez. Connectez-vous sur `/admin`. Les deux formulaires alimentent le tableau de bord. Les totaux de l’aperçu comptent les devis. Les filtres permettent aussi de retrouver les messages de contact. Déployez derrière HTTPS et appliquez une limite de requêtes à l’entrée selon le trafic attendu.

## Production et données

```sh
npm ci
npm run build
npm run start -- --hostname 0.0.0.0 --port 3000
```

Déployez un processus Node ou une instance avec un volume persistant monté. Définissez `APG_DATABASE_PATH` vers un fichier de ce volume et restreignez l’accès au fichier et à ses sauvegardes. SQLite utilise WAL et crée automatiquement le schéma. Utilisez l’API de sauvegarde SQLite ou la commande SQLite `.backup` pour une sauvegarde cohérente. Un déploiement à système de fichiers éphémère ou à réplicas indépendants nécessite un stockage partagé adapté avant la mise en production. Définissez avec l’entreprise la durée de conservation des demandes et la procédure de suppression.

Les notifications email sont facultatives. Configurez ensemble `RESEND_API_KEY`, `QUOTE_EMAIL` et `QUOTE_FROM_EMAIL` avec un expéditeur vérifié chez Resend. Autorisez l’accès HTTPS à `api.resend.com` si le réseau est restreint. Sur un environnement Cloud à proxy, activez la prise en charge du proxy par Node avec `NODE_USE_ENV_PROXY=1` si nécessaire. Le stockage des demandes reste opérationnel sans Resend. Une notification contient uniquement la référence et les échecs de notification sont journalisés.

Avant publication, renseignez les variables `COMPANY_*` dans `.env.example`, validez les textes juridiques et remplacez les exemples de réalisations par des références approuvées. Les contenus de marque et de services sont centralisés dans `lib/company.ts`. Les photos illustratives sont enregistrées en WebP dans `public/images/`.

## Vérification

```sh
npm run typecheck
SITE_URL= npm run build
npm test
```

La suite démarre la version de production sur un port local avec une base SQLite temporaire et des identifiants aléatoires. Elle utilise Chromium installé sur la machine. Définissez `APG_CHROMIUM_PATH` si nécessaire ou installez le navigateur Playwright avec `npx playwright install chromium`.
