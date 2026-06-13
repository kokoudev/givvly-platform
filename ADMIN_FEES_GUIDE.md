# Guide d'Utilisation - Frais de Plateforme & Panel Admin

## 📋 Table des Matières
1. [Vue d'ensemble des frais](#vue-densemble)
2. [Affichage dans l'admin](#admin)
3. [Gestion des utilisateurs premium](#premium)
4. [Monitoring des transactions](#monitoring)

---

## 🎯 Vue d'ensemble des frais {#vue-densemble}

### Structure des frais de don

Tous les dons incluent automatiquement:

1. **Frais fixes**: 200 FCFA (maintenance plateforme)
2. **Frais variables**: Selon le type d'utilisateur:
   - **Utilisateurs Standard**: 2% du montant
   - **Utilisateurs Premium**: 1% du montant

**Exemple:**
```
Utilisateur Standard: Don de 10,000 FCFA
├─ Frais fixes: 200 FCFA
├─ Frais variables: 200 FCFA (2%)
├─ Total frais: 400 FCFA
└─ Montant net à la campagne: 9,600 FCFA

Utilisateur Premium: Don de 10,000 FCFA
├─ Frais fixes: 200 FCFA
├─ Frais variables: 100 FCFA (1%)
├─ Total frais: 300 FCFA
└─ Montant net à la campagne: 9,700 FCFA
```

### Frais de retrait

Lors d'un retrait, les frais suivants s'appliquent:
- **Utilisateurs Standard**: 5%
- **Utilisateurs Premium**: 3%

---

## 📊 Affichage dans l'Admin {#admin}

### Dashboard Principal

Le dashboard affiche en temps réel:
- **Total Utilisateurs**: Avec breakdown (actifs, bannis, premium)
- **Campagnes**: Avec breakdown (actives, suspendues)
- **Dons**: Nombre de dons et montant total collecté
- **Frais Plateforme**: Total des frais collectés
- **Alertes**: KYC en attente, Signalements, Campagnes suspendues

### Page Analytics (`/analytics`)

Affiche des statistiques détaillées:
- Graphiques de répartition (users, campaigns)
- Montant total collecté
- Frais plateforme collectés
- Don moyen par utilisateur
- Percentages d'utilisateurs premium/actifs
- Auto-refresh toutes les 30 secondes

### Page Donations (`/donations`)

Tableau complet avec colonnes:

| Colonne | Description |
|---------|-------------|
| **Campagne** | Titre de la campagne |
| **Donateur** | Nom du donateur (ou "Anonyme") |
| **Email** | Email du donateur |
| **Montant Brut** | Montant avant frais |
| **Frais** | Montant des frais (200 FCFA + %) |
| **Montant Net** | Montant reçu par la campagne |
| **Statut** | PENDING/COMPLETED/FAILED |
| **Date** | Date du don |

#### Actions possibles:
- Cliquer sur une ligne pour voir les détails
- Filtrer par campagne
- Exporter les données

---

## 👑 Gestion des Utilisateurs Premium {#premium}

### Page Premium Users (`/premium-users`)

Liste complète des utilisateurs avec statut premium.

#### Fonctionnalités:
1. **Recherche**: Par email, nom, etc.
2. **Pagination**: 20 utilisateurs par page
3. **Actions**:
   - Cliquer "Détails" → Voir profil complet
   - Cliquer "Retirer" → Enlever le statut premium

### Comment passer un utilisateur en Premium

#### Via la page UserDetail (`/users/{id}`)
1. Accédez au profil de l'utilisateur
2. Scrollez vers "Premium Status Control"
3. Cliquez sur "Rendre Premium" ou "Retirer le statut Premium"
4. La modification est appliquée immédiatement

#### Via la page Users (`/users`)
1. Trouvez l'utilisateur dans le tableau
2. Regardez la colonne "Premium" 
3. Cliquez sur le bouton pour basculer le statut

### Avantages pour les utilisateurs Premium

Affichés dans:
- **Admin**: Page Premium Users
- **Utilisateur**: Section premium du profil

Avantages:
- ✓ Frais réduits: 1% + 200 FCFA (au lieu de 2% + 200 FCFA)
- ✓ Frais de retrait: 3% (au lieu de 5%)
- ✓ Limite de collecte augmentée
- ✓ Support prioritaire

---

## 📈 Monitoring des Transactions {#monitoring}

### Visualiser les statistiques financières

#### Dashboard (vue rapide)
- Montant total collecté
- Frais plateforme collectés
- Nombre de dons complétés

#### Analytics Page (vue détaillée)
- Graphique montants par jour/mois
- Revenue breakdown (frais vs net collecté)
- Don moyen et médian
- Top campagnes par don

### Contrôler les dons

#### Vérifier un don spécifique
1. Accédez à `/donations`
2. Cherchez le don par campagne ou donateur
3. Consultez:
   - Montant brut
   - Frais appliqués
   - Montant net
   - Statut de paiement

#### Analyser les frais
```
Total collecté: 100,000 FCFA
Frais totaux: 2,500 FCFA (2.5%)
Montant net: 97,500 FCFA

Breakdown:
- 500 dons × 200 FCFA frais fixes = 100,000 FCFA
- 2% moyens sur dons = 2,500 FCFA supplémentaires
- Total frais: 102,500 FCFA
```

---

## 🔒 Sécurité & Intégrité

### Protections
✅ Calcul automatique des frais (pas de modification manuelle)
✅ Frais stockés en BD pour traçabilité
✅ Montant net = montant versé à la campagne
✅ Routes admin protégées par middleware

### Audit
Toutes les transactions incluent:
- ID unique du don
- ID utilisateur/donateur
- Montant brut
- Montant des frais
- Montant net
- Statut de paiement
- Dates (création, paiement)

---

## 🛠️ Troubleshooting

### Frais ne s'affichent pas

1. Vérifier que la migration `add_fees_to_donations_table` est appliquée
2. Vérifier que les colonnes existent en BD:
   ```sql
   SELECT platform_fee, net_amount, paid_at FROM donations LIMIT 1;
   ```
3. Recharger la page admin

### Utilisateur pas visible comme premium

1. Vérifier le toggle s'est appliqué
2. Vérifier que `is_premium = true` en BD:
   ```sql
   SELECT is_premium FROM users WHERE id = 'USER_ID';
   ```
3. Rafraîchir la page

### Montant net ne s'additionne pas au total

1. Vérifier que `netAmount` est utilisé dans `campaign.currentAmount`
2. Vérifier que la formule: `montant - frais = net_amount`
3. Vérifier `CampaignsController.donate()` ligne 158

---

## 📞 Support

Pour des questions sur les frais ou les utilisateurs premium:
1. Consulter les logs admin
2. Vérifier Analytics page
3. Accéder à la BD directement si nécessaire

---

**Date**: Janvier 2025
**Version**: 1.0
**Statut**: Production Ready ✅
