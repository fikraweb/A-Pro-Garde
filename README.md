# A PRO GARDE

Site bilingue français et arabe pour une entreprise de gardiennage, nettoyage professionnel et entretien des espaces verts. Next.js, TypeScript, Tailwind CSS et SQLite.

Le français utilise les adresses existantes. Les pages arabes utilisent le préfixe `/ar` et une mise en page de droite à gauche. Le sélecteur conserve la page et ses paramètres. Les traductions de l’interface se trouvent dans `lib/translations.ts`. Les détails d’entreprise provenant des variables d’environnement sont affichés tels qu’ils ont été saisis.

Le logo officiel du PDF est optimisé pour le web dans `public/logo-officiel.webp`.

## Développement local

Utiliser Node.js 24 et npm. Depuis la racine du dépôt :

```sh
npm ci
cp -n .env.example .env.local
npm run dev -- --hostname 0.0.0.0 --port 3000
```

Le site, le devis et le formulaire de contact fonctionnent avec SQLite sans service externe. Le dossier `data/` est ignoré par Git. `SITE_URL` peut rester vide en développement. Renseignez-le avant de construire le site de production pour activer les URL canoniques, les aperçus sociaux absolus et le sitemap.

## Administration

Utilisez un mot de passe robuste et générez le hash scrypt sans saisir le mot de passe dans une commande enregistrée dans l’historique :

```bash
read -rsp 'Mot de passe administrateur : ' apg_admin_password
printf '%s' "$apg_admin_password" | node scripts/admin-password.mjs
unset apg_admin_password
printf '\n'
```

Copiez le hash dans `ADMIN_PASSWORD_HASH` via la configuration du serveur, puis redémarrez. Connectez-vous sur `/admin` avec le mot de passe choisi. Les deux formulaires alimentent le tableau de bord. Les totaux de l’aperçu comptent les devis. Les filtres permettent aussi de retrouver les messages de contact. Déployez derrière HTTPS et appliquez une limite de requêtes à l’entrée selon le trafic attendu.

## Production et données

```sh
npm ci
npm run build
npm run start -- --hostname 0.0.0.0 --port 3000
```

Déployez un processus Node ou une instance avec un volume persistant monté. Définissez `APG_DATABASE_PATH` vers un fichier de ce volume et restreignez l’accès au fichier et à ses sauvegardes. SQLite utilise WAL et crée automatiquement le schéma. Utilisez l’API de sauvegarde SQLite ou la commande SQLite `.backup` pour une sauvegarde cohérente. Un déploiement à système de fichiers éphémère ou à réplicas indépendants nécessite un stockage partagé adapté avant la mise en production. Définissez avec l’entreprise la durée de conservation des demandes et la procédure de suppression.

Les notifications email sont facultatives. Configurez ensemble `RESEND_API_KEY`, `QUOTE_EMAIL` et `QUOTE_FROM_EMAIL` avec un expéditeur vérifié chez Resend. Autorisez l’accès HTTPS à `api.resend.com` si le réseau est restreint. Sur un environnement Cloud à proxy, activez la prise en charge du proxy par Node avec `NODE_USE_ENV_PROXY=1` si nécessaire. Le stockage des demandes reste opérationnel sans Resend. Une notification contient uniquement la référence et les échecs de notification sont journalisés.

### Notifications WhatsApp

Les nouvelles demandes de devis et les messages de contact peuvent déclencher une notification WhatsApp après leur enregistrement. Le message contient uniquement une référence. Les détails restent consultables dans l’administration.

1. Dans Meta Business, configurez un numéro expéditeur WhatsApp Business distinct du numéro destinataire. Relevez son **Phone Number ID** et générez un jeton serveur avec la permission `whatsapp_business_messaging`.
2. Faites approuver un modèle WhatsApp français avec un seul paramètre positionnel dans le corps. Exemple de corps à soumettre pour validation : « Nouvelle demande A PRO GARDE. Référence : {{1}}. Consultez les détails dans l’espace d’administration. » Utilisez le code de langue exact du modèle approuvé.
3. Dans **Cloudflare → Workers & Pages → a-pro-garde → Settings → Variables and Secrets**, ajoutez `WHATSAPP_ACCESS_TOKEN` comme secret. Renseignez `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_NOTIFY_TO` (numéro international, ex. `2126XXXXXXXX`), `WHATSAPP_TEMPLATE_NAME` et, si nécessaire, `WHATSAPP_TEMPLATE_LANGUAGE` (défaut `fr`) et `WHATSAPP_GRAPH_VERSION` (défaut `v25.0`).
4. Déployez les réglages et envoyez une demande de test depuis le site. Vérifiez la réception sur WhatsApp. En cas d’échec, recherchez la référence dans les logs du Worker. La demande sauvegardée reste disponible dans le tableau de bord. Les envois WhatsApp échoués ne sont pas retentés automatiquement.


Avant publication, renseignez les variables `COMPANY_*` dans `.env.example`, validez les textes juridiques et remplacez les exemples de réalisations par des références approuvées. Les contenus de marque et de services sont centralisés dans `lib/company.ts`. Les photos illustratives sont enregistrées en WebP dans `public/images/`.

## Vérification

```sh
npm run typecheck
SITE_URL= npm run build
npm test
```

La suite démarre la version de production sur un port local avec une base SQLite temporaire et des identifiants aléatoires. Elle utilise Chromium installé sur la machine. Définissez `APG_CHROMIUM_PATH` si nécessaire ou installez le navigateur Playwright avec `npx playwright install chromium`.

## Recrutement et paramètres du site

Le public envoie sa candidature via `/recrutement` ou `/ar/recrutement`. Les CV sont acceptés en PDF, jusqu’à 1 Mio. Les dossiers et fichiers sont stockés dans la base utilisée par le site. Seul un administrateur connecté peut consulter ou télécharger les CV depuis `/admin?onglet=cv`.

Dans `/admin?onglet=parametres`, modifiez les coordonnées, les liens publics, les textes légaux et les titres et introductions de l’accueil dans les deux langues. Les textes d’accueil vides reprennent le contenu par défaut. Les coordonnées saisies remplacent les valeurs du serveur. Les identifiants, clés d’envoi et secrets de déploiement se gèrent dans la configuration du serveur.

## Déploiement sur Cloudflare Workers

Le déploiement utilise OpenNext et Cloudflare D1 pour conserver les demandes, les candidatures, les paramètres du site, les sessions et les limites de connexion. Les deux langues et l’administration utilisent le même Worker. Le développement Node.js continue d’utiliser SQLite localement.

### Vérification locale

```sh
npm ci
npm run cloudflare:build
npm run test:cloudflare
```

Cette suite démarre un Worker local avec une base D1 temporaire, applique les migrations et vérifie les formulaires, l’administration et les pages bilingues. Pour tester manuellement, exécutez `npx wrangler d1 migrations apply APG_DB --local`, puis `npm run cloudflare:preview`. Placez éventuellement vos variables locales dans `.dev.vars`, qui est ignoré par Git.

### Publication depuis un compte Cloudflare

1. Authentifiez Wrangler avec `npx wrangler login`, ou injectez `CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID` depuis votre gestionnaire de secrets. Le jeton doit pouvoir lire le compte et gérer Workers et D1.
2. Créez la base avec `npx wrangler d1 create a-pro-garde`. Copiez son `database_id` dans l’entrée `APG_DB` de `wrangler.jsonc`. Si une base existe déjà pour ce site, utilisez son identifiant.
3. Appliquez les migrations avec `npx wrangler d1 migrations apply APG_DB --remote`. Si une instance Node.js contient des demandes réelles, prévoyez leur transfert sécurisé vers D1 avant de basculer le trafic.
4. Définissez `SITE_URL` et les variables publiques de l’entreprise dans `vars` de `wrangler.jsonc`. Utilisez l’origine HTTPS du domaine public, ou celle du sous-domaine `workers.dev` du compte.
5. Exécutez `npm run cloudflare:build` puis `npm run cloudflare:deploy`. Ajoutez ensuite `ADMIN_PASSWORD_HASH` dans les secrets Workers avec `npx wrangler secret put ADMIN_PASSWORD_HASH`. Ajoutez les secrets et paramètres Resend si vous souhaitez activer les notifications.
6. Ouvrez l’adresse HTTPS renvoyée par Wrangler, vérifiez la page d’accueil, `/ar`, un envoi de devis et la connexion à `/admin`. Un domaine personnalisé se configure dans les paramètres du Worker.

Dans un environnement à accès Internet restreint, l’API de publication exige l’accès à `api.cloudflare.com`.

### Publication automatique depuis GitHub

Le workflow **Deploy to Cloudflare** valide puis publie chaque mise à jour de `main`. Il peut aussi être relancé manuellement depuis l’onglet **Actions**. La première exécution crée la base D1 `a-pro-garde` si nécessaire. Les exécutions suivantes réutilisent cette base et appliquent seulement les nouvelles migrations.

Dans **GitHub → Settings → Secrets and variables → Actions**, ajoutez `CLOUDFLARE_API_TOKEN` comme secret et `CLOUDFLARE_ACCOUNT_ID` comme secret ou variable. Limitez le jeton au compte Cloudflare concerné et accordez-lui l’accès à Workers Scripts et D1 en écriture. Activez le sous-domaine `workers.dev` pour ce compte. Relancez ensuite le workflow depuis **Actions**. Les réglages de l’administration et les secrets Resend se configurent dans les paramètres du Worker.

La variable Actions `SITE_URL` peut contenir l’origine HTTPS publique utilisée pour le référencement. Le workflow affiche le lien vérifié dans le résumé de l’exécution.
