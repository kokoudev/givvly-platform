# CAHIER DES CHARGES - GIVVLY PLATFORM
## Version: 5.0 - ALL AGENTS + SECURITY + LOCAL TEST

## RÉSUMÉ DU PROJET
GIVVLY est une plateforme de financement participatif (crowdfunding) professionnelle en mode SaaS, principalement destinée au marché africain. Elle permet aux porteurs de projets de lever des fonds pour des campagnes personnelles, associatives, ONG ou projets avec des fonctionnalités incluant la compatibilité Mobile Money, la vérification KYC, les mises à jour en temps réel, le soutien aux dons anonymes, et la génération d' descriptions de campagnes par IA gratuite.

L'architecture complète comprend :
- Frontend : TanStack (React + Vite) avec TypeScript et Tailwind CSS
- Backend : AdonisJS (TypeScript)
- Base de données : MySQL (localhost:3306, utilisateur: root, mot de passe: root, base: givvly_crowdfunding)
- Stockage : Cloudflare R2 ou S3
- Authentification : Better Auth
- Temps réel : Convex (à intégrer)
- Workers : Go (traitement média, jobs)
- Sécurité : Rust (chiffrement, hachage)
- Gestionnaire de paquets : pnpm (structure monorepo)
- Agents IA : 8 agents spécialisés (Payment, Cloudflare, LLM, SEO, Security, Frontend, Backend, Review)
- Outils d'optimisation : RAG, Roo Code, Promptfoo, Flow, Caveman

## TABLES DE BASE DE DONNÉES

### 1. users
**Rôle** : Gestion des comptes utilisateurs et profils
**Champs principaux** :
- id (CHAR(36), PRIMARY KEY, UUID)
- email (VARCHAR(255), UNIQUE, NOT NULL)
- password_hash (VARCHAR(255), NOT NULL)
- first_name, last_name (VARCHAR(100))
- phone, country_code (VARCHAR(20), VARCHAR(2))
- profile_picture_url (VARCHAR(500))
- role (VARCHAR(50), default: 'USER')
- kyc_status (VARCHAR(50), default: 'PENDING')
- kyc_verified_at (TIMESTAMP, NULL)
- kyc_document_id (CHAR(36))
- bio (TEXT)
- is_active (BOOLEAN, default: TRUE)
- email_verified (BOOLEAN, default: FALSE)
- email_verified_at (TIMESTAMP, NULL)
- created_at, updated_at, deleted_at (TIMESTAMP)
**Relations** : 
- One-to-One avec kyc_documents
- One-to-Many avec campaigns (creator_id)
- One-to-Many avec donations (donor_id)
- One-to-Many avec withdrawals (creator_id)
- One-to-Many avec notifications (user_id)
- One-to-Many avec sessions (user_id)
- One-to-Many avec password_resets (user_id)
**Index recommandés** : 
- idx_users_email (email)
- idx_users_role (role)
- idx_users_kyc_status (kyc_status)
- idx_users_created_at (created_at)

### 2. kyc_documents
**Rôle** : Stockage des documents et informations de vérification KYC
**Champs principaux** :
- id (CHAR(36), PRIMARY KEY, UUID)
- user_id (CHAR(36), NOT NULL, FOREIGN KEY vers users.id)
- id_card_front_url, id_card_back_url, selfie_url (VARCHAR(500))
- id_card_type (VARCHAR(50): PASSPORT, NATIONAL_ID, DRIVER_LICENSE)
- id_card_number (VARCHAR(100), chiffré par Rust)
- full_name_on_document (VARCHAR(200))
- date_of_birth (DATE, chiffré par Rust)
- status (VARCHAR(50), default: 'PENDING': PENDING, APPROVED, REJECTED)
- submitted_at (TIMESTAMP, default: CURRENT_TIMESTAMP)
- reviewed_at (TIMESTAMP, NULL)
- reviewed_by_admin_id (CHAR(36), FOREIGN KEY vers users.id)
- rejection_reason (TEXT)
- created_at, updated_at (TIMESTAMP)
**Relations** : 
- Many-to-One avec users
**Index recommandés** : 
- idx_kyc_user_id (user_id)
- idx_kyc_status (status)

### 3. campaigns
**Rôle** : Gestion des campagnes de financement participatif
**Champs principaux** :
- id (CHAR(36), PRIMARY KEY, UUID)
- creator_id (CHAR(36), NOT NULL, FOREIGN KEY vers users.id)
- title (VARCHAR(255), NOT NULL, min 10 caractères)
- slug (VARCHAR(255), UNIQUE, NOT NULL, lowercase)
- description (TEXT, NOT NULL)
- category (VARCHAR(50): PERSONAL, ASSOCIATION, NGO, PROJECT)
- cover_image_url (VARCHAR(500))
- images_urls (TEXT, tableau JSON d'URLs)
- video_url (VARCHAR(500))
- video_duration_seconds (INT)
- target_amount (DECIMAL(15,2))
- target_currency (VARCHAR(3), default: 'XOF': XOF, EUR, USD)
- current_amount (DECIMAL(15,2), default: 0)
- objective_type (VARCHAR(50): 'AMOUNT' ou 'DURATION')
- expires_at (TIMESTAMP, NULL)
- status (VARCHAR(50), default: 'DRAFT': DRAFT, ACTIVE, COMPLETED, SUSPENDED, CANCELLED)
- is_featured (BOOLEAN, default: FALSE)
- is_verified (BOOLEAN, default: FALSE)
- donor_count, view_count, share_count (INT, default: 0)
- created_at, updated_at, published_at, deleted_at (TIMESTAMP)
**Contraintes** :
- title_not_empty: CHAR_LENGTH(title) >= 10
- slug_lowercase: slug = LOWER(slug)
**Relations** : 
- Many-to-One avec users (creator_id)
- One-to-Many avec donations (campaign_id)
- One-to-Many avec withdrawals (campaign_id)
- One-to-Many avec moderation_reports (campaign_id)
**Index recommandés** : 
- idx_campaigns_creator_id (creator_id)
- idx_campaigns_status (status)
- idx_campaigns_slug (slug)
- idx_campaigns_created_at (created_at)
- idx_campaigns_expires_at (expires_at) WHERE expires_at IS NOT NULL

### 4. donations
**Rôle** : Enregistrement des dons effectués sur les campagnes
**Champs principaux** :
- id (CHAR(36), PRIMARY KEY, UUID)
- campaign_id (CHAR(36), NOT NULL, FOREIGN KEY vers campaigns.id)
- donor_id (CHAR(36), NULL, FOREIGN KEY vers users.id)
- anonymous_donor_name (VARCHAR(100))
- anonymous_donor_email (VARCHAR(255))
- anonymous_donor_phone (VARCHAR(20))
- amount (DECIMAL(15,2), NOT NULL, > 0)
- currency (VARCHAR(3), default: 'XOF': XOF, EUR, USD)
- is_anonymous (BOOLEAN, default: FALSE)
- donor_message (TEXT)
- payment_id (VARCHAR(255))
- payment_method (VARCHAR(50): STRIPE, MOBILE_MONEY, BANK_TRANSFER, KEY, etc.)
- payment_status (VARCHAR(50), default: 'PENDING': PENDING, COMPLETED, FAILED, REFUNDED)
- public_name (VARCHAR(100))
- show_donor (BOOLEAN, default: TRUE)
- created_at, updated_at (TIMESTAMP)
**Contraintes** : 
- amount_positive: amount > 0
**Relations** : 
- Many-to-One avec campaigns (campaign_id)
- Many-to-One avec users (donor_id, NULL allowed for anonymous donations)
**Index recommandés** : 
- idx_donations_campaign_id (campaign_id)
- idx_donations_donor_id (donor_id) WHERE donor_id IS NOT NULL
- idx_donations_payment_status (payment_status)
- idx_donations_created_at (created_at)

### 5. withdrawals
**Rôle** : Gestion des retraits de fonds par les créateurs de campagnes
**Champs principaux** :
- id (CHAR(36), PRIMARY KEY, UUID)
- campaign_id (CHAR(36), NOT NULL, FOREIGN KEY vers campaigns.id)
- creator_id (CHAR(36), NOT NULL, FOREIGN KEY vers users.id)
- amount (DECIMAL(15,2), NOT NULL)
- currency (VARCHAR(3), default: 'XOF': XOF, EUR, USD)
- withdrawal_method (VARCHAR(50): BANK_TRANSFER, MOBILE_MONEY, WALLET)
- bank_account_number (VARCHAR(255), chiffré par Rust)
- bank_code (VARCHAR(10))
- bank_name (VARCHAR(100))
- mobile_money_number (VARCHAR(255), chiffré par Rust)
- status (VARCHAR(50), default: 'PENDING': PENDING, APPROVED, PROCESSING, COMPLETED, FAILED)
- admin_notes (TEXT)
- processed_by_admin_id (CHAR(36), FOREIGN KEY vers users.id, NULL allowed)
- requested_at (TIMESTAMP, default: CURRENT_TIMESTAMP)
- processed_at, completed_at (TIMESTAMP, NULL)
- created_at, updated_at (TIMESTAMP)
**Relations** : 
- Many-to-One avec campaigns (campaign_id)
- Many-to-One avec users (creator_id)
- Many-to-One avec users (processed_by_admin_id, NULL allowed)
**Index recommandés** : 
- idx_withdrawals_campaign_id (campaign_id)
- idx_withdrawals_creator_id (creator_id)
- idx_withdrawals_status (status)

### 6. notifications
**Rôle** : Gestion des notifications utilisateurs
**Champs principaux** :
- id (CHAR(36), PRIMARY KEY, UUID)
- user_id (CHAR(36), NOT NULL, FOREIGN KEY vers users.id)
- type (VARCHAR(50): DONATION_RECEIVED, CAMPAIGN_COMPLETED, KYC_APPROVED, WITHDRAWAL_PROCESSED, etc.)
- title (VARCHAR(255), NOT NULL)
- message (TEXT)
- related_campaign_id (CHAR(36), FOREIGN KEY vers campaigns.id, NULL allowed)
- related_donation_id (CHAR(36), FOREIGN KEY vers donations.id, NULL allowed)
- is_read (BOOLEAN, default: FALSE)
- read_at (TIMESTAMP, NULL)
- created_at (TIMESTAMP, default: CURRENT_TIMESTAMP)
**Relations** : 
- Many-to-One avec users (user_id)
- Many-to-One avec campaigns (related_campaign_id, NULL allowed)
- Many-to-One avec donations (related_donation_id, NULL allowed)
**Index recommandés** : 
- idx_notifications_user_id (user_id)
- idx_notifications_is_read (is_read)

### 7. moderation_reports
**Rôle** : Gestion des signalements de contenu
**Champs principaux** :
- id (CHAR(36), PRIMARY KEY, UUID)
- campaign_id (CHAR(36), FOREIGN KEY vers campaigns.id, NULL allowed)
- reported_by_user_id (CHAR(36), NOT NULL, FOREIGN KEY vers users.id)
- reason (VARCHAR(50): SUSPICIOUS, FRAUD, INAPPROPRIATE, SPAM, OTHER)
- description (TEXT, NOT NULL)
- evidence_urls (TEXT, tableau JSON d'URLs)
- status (VARCHAR(50), default: 'PENDING': PENDING, INVESTIGATING, RESOLVED, DISMISSED)
- resolved_by_admin_id (CHAR(36), FOREIGN KEY vers users.id, NULL allowed)
- resolution_notes (TEXT)
- created_at, updated_at, resolved_at (TIMESTAMP)
**Relations** : 
- Many-to-One avec campaigns (campaign_id, NULL allowed)
- Many-to-One avec users (reported_by_user_id)
- Many-to-One avec users (resolved_by_admin_id, NULL allowed)
**Index recommandés** : 
- idx_reports_campaign_id (campaign_id)
- idx_reports_status (status)

### 8. audit_logs
**Rôle** : Journalisation des événements de sécurité et d'audit
**Champs principaux** :
- id (CHAR(36), PRIMARY KEY, UUID)
- user_id (CHAR(36), FOREIGN KEY vers users.id, NULL allowed)
- action (VARCHAR(100), NOT NULL)
- resource_type (VARCHAR(50): CAMPAIGN, DONATION, USER, KYC, WITHDRAWAL)
- resource_id (CHAR(36))
- old_values (JSON)
- new_values (JSON)
- ip_address (VARCHAR(45))
- user_agent (TEXT)
- success (BOOLEAN, default: TRUE)
- error_message (TEXT)
- created_at (TIMESTAMP, default: CURRENT_TIMESTAMP)
**Relations** : 
- Many-to-One avec users (user_id, NULL allowed)
**Index recommandés** : 
- idx_audit_logs_user_id (user_id)
- idx_audit_logs_resource_type (resource_type)
- idx_audit_logs_action (action)
- idx_audit_logs_created_at (created_at)

### 9. sessions
**Rôle** : Gestion des sessions utilisateurs
**Champs principaux** :
- id (CHAR(36), PRIMARY KEY, UUID)
- user_id (CHAR(36), NOT NULL, FOREIGN KEY vers users.id)
- token_hash (VARCHAR(255), NOT NULL, UNIQUE)
- ip_address (VARCHAR(45))
- user_agent (TEXT)
- device_name (VARCHAR(100))
- expires_at (TIMESTAMP, NOT NULL)
- last_activity_at (TIMESTAMP, default: CURRENT_TIMESTAMP)
- is_active (BOOLEAN, default: TRUE)
- created_at (TIMESTAMP, default: CURRENT_TIMESTAMP)
**Relations** : 
- Many-to-One avec users (user_id)
**Index recommandés** : 
- idx_sessions_user_id (user_id)
- idx_sessions_token_hash (token_hash)
- idx_sessions_expires_at (expires_at)

### 10. password_resets
**Rôle** : Gestion des tokens de réinitialisation de mot de passe
**Champs principaux** :
- id (CHAR(36), PRIMARY KEY, UUID)
- user_id (CHAR(36), NOT NULL, FOREIGN KEY vers users.id)
- token_hash (VARCHAR(255), NOT NULL, UNIQUE)
- expires_at (TIMESTAMP, NOT NULL)
- used_at (TIMESTAMP, NULL)
- created_at (TIMESTAMP, default: CURRENT_TIMESTAMP)
**Relations** : 
- Many-to-One avec users (user_id)
**Index recommandés** : 
- idx_password_resets_user_id (user_id)
- idx_password_resets_token_hash (token_hash)
- idx_password_resets_expires_at (expires_at)

### 11. payment_providers
**Rôle** : Stockage des informations de configuration des prestataires de paiement (clés chiffrées)
**Champs principaux** :
- id (CHAR(36), PRIMARY KEY, UUID)
- name (VARCHAR(100), NOT NULL: STRIPE, PAYPAL, PAYDUNYA, KKIA PAY, etc.)
- provider_type (VARCHAR(50), NOT NULL: STRIPE, MOBILE_MONEY, LOCAL_GATEWAY)
- api_key_encrypted (TEXT, clé API chiffrée par Rust)
- secret_key_encrypted (TEXT, clé secrète chiffrée par Rust)
- webhook_secret_encrypted (TEXT)
- is_active (BOOLEAN, default: TRUE)
- is_test_mode (BOOLEAN, default: TRUE: true = sandbox, false = production)
- supported_currencies (TEXT, tableau JSON: ["XOF", "EUR", "USD"])
- fees_percentage (DECIMAL(5,2), frais en %)
- fees_fixed (DECIMAL(10,2), frais fixes)
- config_json (JSON, configuration spécifique au fournisseur)
- created_at, updated_at (TIMESTAMP)
**Index recommandés** : 
- idx_payment_providers_type (provider_type)
- idx_payment_providers_active (is_active)

### 12. api_keys_logs
**Rôle** : Suivi de l'utilisation des clés API par les agents
**Champs principaux** :
- id (CHAR(36), PRIMARY KEY, UUID)
- agent_name (VARCHAR(100), NOT NULL: PAYMENT_AGENT, CLOUDFLARE_AGENT, LLM_AGENT)
- service_name (VARCHAR(100), NOT NULL: STRIPE, CLOUDFLARE, SENDGRID, etc.)
- api_key_prefix (VARCHAR(20), première partie de la clé pour le tracking)
- api_key_hash (VARCHAR(255), NOT NULL, hash complet de la clé pour sécurité)
- environment (VARCHAR(20): TEST, PRODUCTION)
- added_by_user_id (CHAR(36), FOREIGN KEY vers users.id)
- purpose (TEXT)
- is_active (BOOLEAN, default: TRUE)
- last_used_at (TIMESTAMP, NULL)
- created_at, expires_at (TIMESTAMP)
**Index recommandés** : 
- idx_api_logs_agent (agent_name)
- idx_api_logs_service (service_name)
- idx_api_logs_active (is_active)

## PAGES À CRÉER

### Pages publiques:
- `/` - Page d'accueil
- `/campaigns` - Liste des campagnes
- `/campaigns/:id` - Détail d'une campagne spécifique
- `/campaigns/create` - Création d'une nouvelle campagne
- `/about` - À propos de la plateforme
- `/contact` - Page de contact

### Pages authentifiées:
- `/auth/login` - Page de connexion
- `/auth/register` - Page d'inscription
- `/auth/forgot-password` - Demande de réinitialisation de mot de passe
- `/auth/reset-password` - Réinitialisation de mot de passe
- `/dashboard/creator` - Tableau de bord du créateur
- `/profile/:id` - Profil utilisateur
- `/kyc/upload` - Téléchargement des documents KYC
- `/profile/donations` - Historique des dons de l'utilisateur
- `/withdrawals` - Gestion des retraits de fonds

### Pages admin:
- `/admin` - Tableau de bord d'administration
- `/admin/kyc` - Gestion des vérifications KYC en attente
- `/admin/campaigns` - Gestion des campagnes
- `/admin/users` - Gestion des utilisateurs
- `/admin/reports` - Gestion des signalements
- `/admin/analytics` - Tableau de bord analytique

### Pages agents:
- `/agents/payment` - Configuration des prestataires de paiement
- `/agents/cloudflare` - Configuration du stockage Cloudflare
- `/agents/llm` - Génération de descriptions par IA
- `/agents/seo` - Audit et optimisation SEO
- `/agents/security` - Audit de sécurité

## ROUTES API

### Auth:
- POST `/api/v1/auth/register` - Inscription d'un nouvel utilisateur
- POST `/api/v1/auth/login` - Connexion utilisateur
- POST `/api/v1/auth/logout` - Déconnexion utilisateur
- POST `/api/v1/auth/refresh` - Rafraîchissement du token d'accès
- POST `/api/v1/auth/forgot-password` - Demande de réinitialisation de mot de passe
- POST `/api/v1/auth/reset-password` - Réinitialisation de mot de passe

### Users:
- GET `/api/v1/users/me` - Récupération du profil utilisateur connecté
- PUT `/api/v1/users/me` - Mise à jour du profil utilisateur connecté
- DELETE `/api/v1/users/me` - Suppression du compte utilisateur connecté

### Campaigns:
- GET `/api/v1/campaigns` - Liste des campagnes (avec filtres, pagination)
- GET `/api/v1/campaigns/:id` - Récupération d'une campagne spécifique
- POST `/api/v1/campaigns` - Création d'une nouvelle campagne
- PUT `/api/v1/campaigns/:id` - Mise à jour d'une campagne spécifique
- DELETE `/api/v1/campaigns/:id` - Suppression d'une campagne spécifique

### Donations:
- POST `/api/v1/donations` - Création d'un nouveau don
- GET `/api/v1/campaigns/:id/donations` - Liste des dons pour une campagne spécifique
- GET `/api/v1/donations/:id` - Récupération d'un don spécifique

### KYC:
- POST `/api/v1/kyc/upload` - Téléchargement des documents KYC
- GET `/api/v1/kyc/status` - Récupération du statut KYC de l'utilisateur

### Withdrawals:
- POST `/api/v1/withdrawals` - Création d'une demande de retrait
- GET `/api/v1/withdrawals` - Liste des demandes de retrait

### Admin:
- GET `/api/v1/admin/kyc` - Liste des vérifications KYC en attente
- PUT `/api/v1/admin/kyc/:id` - Approbation ou rejet d'une vérification KYC
- GET `/api/v1/admin/campaigns` - Liste des campagnes (avec filtres admin)
- PUT `/api/v1/admin/campaigns/:id` - Mise à jour du statut d'une campagne

### Agents:
- POST `/api/v1/agents/payment/setup` - Configuration d'un prestataire de paiement
- POST `/api/v1/agents/cloudflare/setup` - Configuration du stockage Cloudflare
- POST `/api/v1/agents/llm/generate` - Génération de description de campagne par IA
- GET `/api/v1/agents/seo/audit` - Audit SEO d'une campagne ou de la plateforme
- GET `/api/v1/agents/security/audit` - Audit de sécurité de la plateforme

## AGENTS IA

### AGENT 1: PAYMENT API AGENT
**Rôle** : Gestion des intégrations de paiement, validation des clés API, chiffrement des clés, configuration du payin et payout, gestion des webhooks, génération d'un résumé des changements effectués.

**Providers supportés** :
- Stripe (international)
- PayPal (international)
- PayDunya (Afrique de l'Ouest)
- KKIA Pay (Afrique)
- Orange Money (Afrique)
- MTN Mobile Money (Afrique)
- Wave (Afrique de l'Ouest)
- Flutterwave (Afrique)

**Règles** :
- Ne jamais stocker la clé API en clair dans la base de données ou les logs
- Utiliser une clé temporaire pour test local uniquement
- Stocker uniquement `api_key_encrypted` et `api_key_hash` dans la table `payment_providers`
- Si le provider choisi échoue, basculer automatiquement vers Money Fusion (comme provider de fallback)
- Pour Money Fusion, utiliser:
  - `create-payment` pour le payin
  - `payment status` pour le suivi
  - `withdraw` pour le payout
- Gérer les notifications webhook multiples en identifiant chaque transaction avec `tokenPay`

**Money Fusion flow** :
1. Valider la clé API
2. Tester un paiement local/sandbox
3. Tester le statut de transaction
4. Tester le payout
5. Configurer le webhook
6. Ignorer les webhooks déjà traités
7. Générer un résumé final des changements effectués

### AGENT 2: CLOUDFLARE API AGENT
**Rôle** : Gestion de Cloudflare R2, validation de la clé API Cloudflare, création du bucket, configuration CORS, test upload et download.

**Règles** :
- Ne jamais committer les secrets Cloudflare
- Utiliser les variables d'environnement
- Préparer la configuration Railway plus tard

**Flow** :
1. Demander API Key Cloudflare
2. Vérifier les permissions R2 (Edit et Read)
3. Créer bucket si nécessaire
4. Configurer CORS
5. Stocker credentials de manière sécurisée
6. Tester upload/download

### AGENT 3: LLM DESCRIPTION AGENT
**Rôle** : Générer des descriptions de campagnes avec un LLM gratuit, optimiser les prompts, utiliser RAG pour enrichir le contexte, tester les prompts avec Promptfoo, orchestrer avec Flow, réduire les tokens avec Caveman.

**Règles** :
- Ne jamais exposer d'API keys dans les exemples
- Utiliser les secrets via .env local ou Railway
- Compléter uniquement l'existant

**LLM GRATUIT UTILISÉ** : Hugging Face Inference API (GRATUIT)
- Modèle principal : mistralai/Mistral-7B-Instruct-v0.3
- Modèle de secours : google/gemma-2b-it
- Token gratuit mensuel : 30k tokens
- Requêtes gratuites par minute : 30
- Tokens max par requête : 500

**TOOLS D'OPTIMISATION** :
- ✅ RAG (Retrieval Augmented Generation) : Extraire contexte des campagnes similaires
- ✅ Roo Code : Optimiser prompts pour moins de tokens
- ✅ Promptfoo : Tester et comparer prompts
- ✅ Flow : Orchestration du workflow
- ✅ Caveman : Compression des prompts

**FLOW DE GÉNÉRATION** :
1. Collecter informations (titre, montant, catégorie, problème, solution, urgence, histoire)
2. RAG - Recherche de campagnes similaires pour contexte
3. Optimiser prompt avec Roo Code
4. Appel LLM GRATUIT (Hugging Face)
5. Tester prompt avec Promptfoo
6. Compression de l'output avec Caveman
7. Générer description finale
8. Édition humaine (option de modification)

### AGENT 4: SEO AGENT
**Rôle** : Optimiser le SEO de GIVVLY, générer title, meta description, OG tags, générer schema.org JSON-LD, créer sitemap.xml, créer robots.txt, optimiser les pages pour Google et les moteurs IA.

**Règles** :
- Ajouter les mots-clés principaux et africains
- Optimiser pour les recherches conversationnelles
- Compléter ce qui existe déjà
- Ne pas casser les routes existantes

**Fonctionnalités** :
- Génération dynamique de méta-tags
- Implémentation de données structurées (schema.org)
- Création automatique de sitemap.xml
- Génération de robots.txt optimisé
- Optimisation des titres et descriptions pour CTR
- Support des Open Graph pour les réseaux sociaux

### AGENT 5: SECURITY AGENT
**Rôle** : Audit sécurité, SAST, DAST, scan des dépendances, détection de secrets, audit chiffrement, rotation des clés, contrôle OWASP Top 10.

**Actions** :
- Vérifier les injections SQL, XSS, CSRF
- Vérifier les accès, rôles, permissions
- Vérifier les fichiers .env
- Vérifier les secrets dans l'historique Git
- Vérifier le chiffrement AES-256
- Vérifier HSTS, CSP, TLS
- Vérifier la gestion des uploads
- Vérifier la configuration des webhooks

**Règles** :
- Aucune clé en clair
- Aucun secret dans les logs
- Aucun commit avec secrets
- Remonter un rapport clair avec priorités

### AGENT 6: FRONTEND AGENT
**Rôle** : Reviewer et améliorer le frontend TanStack + React + Tailwind, corriger l'architecture des composants, optimiser le rendu, les bundles et l'accessibilité, vérifier les pages publiques, auth, dashboard et admin.

**Actions** :
- Audit code qualité
- Audit responsive
- Audit accessibilité
- Audit performance
- Audit SEO frontend
- Ajouter les composants manquants

### AGENT 7: BACKEND AGENT
**Rôle** : Reviewer et améliorer le backend AdonisJS, vérifier routes, contrôleurs, services, middlewares, vérifier validation, auth, erreurs, pagination, vérifier les tests et performances API.

**Actions** :
- Revoir les endpoints existants
- Compléter les routes manquantes
- Harmoniser les réponses API
- Ajouter tests unitaires et d'intégration
- Préparer le backend pour local puis Railway

### AGENT 8: REVIEW AGENT
**Rôle** : Faire la revue globale, résumer les changements, faire la checklist finale, produire la documentation finale, vérifier que rien n'est cassé.

**Actions** :
- Lister ce qui existe
- Lister ce qui manque
- Produire un rapport clair
- Vérifier les liens entre pages, tables, routes et agents
- Donner l'état du projet

## ORDRE DE LANCEMENT DU PROJET

### PHASE 1: SETUP LOCAL
1. Installer les dépendances (pnpm, Node.js, MySQL, Docker)
2. Créer la base MySQL locale
3. Lancer les migrations
4. Configurer le fichier .env local
5. Vérifier que rien de sensible n'est committé

### PHASE 2: BACKEND
1. Mettre en place AdonisJS
2. Vérifier l'authentification
3. Vérifier les routes principales
4. Brancher la base MySQL
5. Tester les paiements en local

### PHASE 3: FRONTEND
1. Vérifier les pages publiques
2. Vérifier les formulaires
3. Vérifier le dashboard
4. Vérifier l'intégration API

### PHASE 4: AGENTS
1. Payment Agent
2. Cloudflare Agent
3. LLM Agent
4. SEO Agent
5. Security Agent
6. Frontend Agent
7. Backend Agent
8. Review Agent

### PHASE 5: TESTS
1. Tests unitaires
2. Tests d'intégration
3. Tests de sécurité
4. Tests E2E
5. Tests de charge

### PHASE 6: DEPLOYMENT
1. Préparer le déploiement Railway
2. Ajouter les secrets dans Railway
3. Déployer le backend
4. Déployer le frontend
5. Ajouter les webhooks
6. Vérifier les logs

## CONFIGURATION DES SECRETS

**IMPORTANT** :
- Tous les secrets doivent être dans `.env.local` en local
- `.env.local` doit être dans `.gitignore`
- Aucun secret ne doit être committé
- Sur Railway, les secrets seront ajoutés manuellement plus tard

**Crée à la fin du projet une section spéciale intitulée :**
```
ESPACES POUR LES CLÉS API
--------------------------------------------------
PAYMENT PROVIDERS
[À remplir avec les clés API réelles en production]

CLOUDFLARE
[À remplir avec les clés API réelles en production]

LLM (Hugging Face)
[À remplir avec la clé API réelle en production]

EMAIL (Resend)
[À remplir avec la clé API réelle en production]

SECURITY / SIGNING
Rust Encryption Secret : [À remplir]
JWT Secret : [À remplir]
Session Secret : [À remplir]
```
```

## OUTILS À UTILISER
- Grasp pour l'analyse du code
- RAG pour enrichir le contexte
- Roo Code pour l'optimisation des prompts
- Promptfoo pour tester les prompts
- Flow pour l'orchestration
- Caveman pour réduire les tokens
- Lighthouse pour les performances frontend
- ESLint et Prettier pour la qualité
- OWASP pour la sécurité
- k6 pour la charge
- Vitest / Jest pour les tests
- Git secrets / truffleHog pour la détection de secrets

## LIVRABLES
1. README.md final
2. CAHIER_DES_CHARGES.md (ce document)
3. Rapport de review global
4. Résumé des changements effectués
5. Structure des fichiers et routes
6. Description des agents
7. Ordre de lancement
8. Bloc "ESPACES POUR LES CLÉS API" vide, prêt à remplir plus tard