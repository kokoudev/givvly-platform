# Implémentation du Workflow de Campagne et Retrait

## Résumé des changements backend

### 1. Mise à jour des frais de plateforme (PlatformFeesService)
- **Frais de dépôt pour les dons**: 200 FCFA fixe pour tous les dons
- **Frais de retrait pour créateurs**: 100 FCFA fixe (même pour premium et standard)
- **Frais de traitement**: 2% (standard) ou 1% (premium) sur les dons
- **Nouvelle méthode**: `calculateDepositFees()` pour calculer les frais de dépôt

**Fichier modifié**: `apps/backend/app/Services/PlatformFeesService.ts`

### 2. Auto-clôture des campagnes (CampaignService)
- **Nouvelle logique**: Les campagnes se ferment automatiquement lorsque:
  - La date d'expiration est atteinte
  - Le montant cible est atteint
- **Délai de 3 jours**: Les campagnes fermées restent visibles pendant 3 jours avant d'être retirées
- **Nouveau champ**: `closedAt` ajouté au modèle Campaign

**Fichiers créés/modifiés**:
- `apps/backend/app/Services/CampaignService.ts` (nouveau)
- `apps/backend/database/migrations/1737063900000_add_closed_at_to_campaigns.ts` (nouveau)
- `apps/backend/app/Models/Campaign.ts` (ajout du champ closedAt)
- `apps/backend/app/Controllers/Http/CampaignsController.ts` (mise à jour)

### 3. Workflow de retrait en deux étapes (WithdrawalsController)
- **Étape 1**: `requestWithdrawal()` - L'utilisateur entre son email et reçoit un code de vérification
- **Étape 2**: `completeWithdrawal()` - Après vérification, l'utilisateur entre son numéro de téléphone et les détails du retrait
- **Frais de retrait**: 100 FCFA fixe pour tous les créateurs (même pour premium)
- **Délai de traitement**:
  - Utilisateurs standard: 2-3 jours
  - Utilisateurs premium: 1 jour
- **Message personnalisé**: Informe l'utilisateur du délai (100 FCFA pour tous)

**Fichiers créés/modifiés**:
- `apps/backend/app/Controllers/Http/WithdrawalsController.ts` (refactorisé)
- `apps/backend/database/migrations/1737064000000_add_verification_fields_to_withdrawals.ts` (nouveau)
- `apps/backend/app/Models/Withdrawal.ts` (ajout des champs de vérification)

### 4. Divulgation des frais avant paiement (CampaignsController)
- **Nouveau champ**: `confirmFees` dans la requête de don
- **Logique**: Si `confirmFees` n'est pas fourni, l'API retourne les détails des frais
- **Message**: "Si vous faites un dépôt, quelle que soit la somme, la plateforme prend 200 FCFA comme frais (sans inclure les frais des opérateurs mobile money)"
- **Action**: L'utilisateur doit cliquer sur "poursuivre" après confirmation

**Fichier modifié**: `apps/backend/app/Controllers/Http/CampaignsController.ts`

## Nouveaux endpoints API

### Campaigns
- `GET /campaigns` - Liste des campagnes visibles (exclut celles fermées depuis > 3 jours)
- `GET /campaigns/:id/withdrawal-status` - Statut d'éligibilité au retrait pour le créateur
- `POST /campaigns/check-and-close` - Vérifie et ferme les campagnes éligibles (à appeler via tâche planifiée)
- `GET /campaigns/my-campaigns` - Liste des campagnes du créateur authentifié

### Retraits
- `POST /withdrawals/request` - Étape 1: Demande de retrait avec email
- `POST /withdrawals/:id/complete` - Étape 2: Compléter le retrait après vérification

## Modifications nécessaires au frontend

### 1. Page de détails de campagne (CampaignDetailsPage)
- Ajouter un bouton "Faire un retrait" visible uniquement pour le créateur si la campagne est fermée
- Utiliser l'endpoint `/campaigns/:id/withdrawal-status` pour vérifier l'éligibilité
- Afficher le statut "Campagne clôturée" si applicable

### 2. Formulaire de don (DonationPage)
- Ajouter une étape de confirmation des frais avant le paiement
- Afficher le message: "Si vous faites un dépôt, quelle que soit la somme, la plateforme prend 200 FCFA comme frais (sans inclure les frais des opérateurs mobile money)"
- Ajouter un bouton "Poursuivre" pour confirmer et rediriger vers la page de paiement
- Envoyer `confirmFees: true` dans la requête après confirmation

### 3. Page de retrait (WithdrawalPage)
- Refactoriser en deux étapes:
  - **Étape 1**: Formulaire avec champ email uniquement
  - **Étape 2**: Formulaire avec code de vérification, montant, numéro de téléphone, nom/prénom
- Afficher le message approprié selon le statut premium:
  - Non-premium: "Le retrait prendra entre 2 à 3 jours. La plateforme prélève 100 FCFA."
  - Premium: "Le retrait prendra 1 jour. La plateforme prélève 100 FCFA."
- Utiliser les nouveaux endpoints:
  - `POST /withdrawals/request` pour l'étape 1
  - `POST /withdrawals/:id/complete` pour l'étape 2

### 4. Liste des campagnes (CampaignsPage)
- Les campagnes fermées depuis plus de 3 jours ne s'affichent plus automatiquement
- Le créateur peut toujours voir ses campagnes fermées via `/campaigns/my-campaigns`

## Tâche planifiée recommandée

Créer une tâche planifiée (cron job) pour appeler régulièrement:
```
POST /campaigns/check-and-close
```
Fréquence recommandée: Toutes les heures ou tous les jours

## Migration de la base de données

Exécuter les migrations suivantes:
```bash
cd apps/backend
node ace migration:run
```

Les migrations ajoutent:
- `closed_at` à la table `campaigns`
- `verification_code`, `verification_code_expires_at`, `approved_at` à la table `withdrawals`

## Résumé des frais

### Dons
- **Frais de dépôt**: 200 FCFA fixe (pour tous les dons)
- **Frais de traitement**: 2% (standard) ou 1% (premium)
- **Message affiché**: "Si vous faites un dépôt, quelle que soit la somme, la plateforme prend 200 FCFA comme frais (sans inclure les frais des opérateurs mobile money)"

### Retraits (pour créateurs de campagne)
- **Frais de retrait**: 100 FCFA fixe (même pour premium et standard)
- **Délai de traitement**:
  - Standard: 2-3 jours
  - Premium: 1 jour

## Notes importantes

1. **Vérification KYC**: Le retrait nécessite toujours une vérification KYC complète
2. **Code de vérification**: Expire après 15 minutes
3. **Campagne fermée**: Le créateur voit "Campagne clôturée" et peut faire un retrait
4. **3 jours de visibilité**: Les campagnes fermées restent accessibles aux visiteurs pendant 3 jours
5. **Email de vérification**: L'envoi réel de l'email doit être implémenté dans le service de messagerie
