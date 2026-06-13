# Configuration des Emails - GIVVLY

## Services Mail Disponibles

### 1. Gmail SMTP (Gratuit - Recommandé pour développement)
- **Host**: smtp.gmail.com
- **Port**: 587 (TLS) ou 465 (SSL)
- **Limites**: 500 emails/jour pour les comptes Gmail gratuits
- **Configuration requise**: Activer "Accès moins sécurisé" ou utiliser "Mot de passe d'application"

**Comment obtenir les credentials Gmail**:
1. Allez sur https://myaccount.google.com/security
2. Activez la vérification en 2 étapes
3. Allez sur https://myaccount.google.com/apppasswords
4. Créez un mot de passe d'application pour "Mail"
5. Utilisez ce mot de passe comme `MAIL_PASSWORD`

### 2. SendGrid (Gratuit jusqu'à 100 emails/jour)
- **Host**: smtp.sendgrid.net
- **Port**: 587
- **Limites**: 100 emails/jour (plan gratuit), jusqu'à 40,000/jour (payant)
- **Inscription**: https://sendgrid.com/

**Comment obtenir les credentials SendGrid**:
1. Créez un compte sur https://sendgrid.com/
2. Allez dans Settings > API Keys
3. Créez une API Key avec "Mail Send" permissions
4. Utilisez l'API Key comme `MAIL_PASSWORD` et "apikey" comme `MAIL_USERNAME`

### 3. Mailgun (Gratuit jusqu'à 5,000 emails/mois)
- **Host**: smtp.mailgun.org
- **Port**: 587
- **Limites**: 5,000 emails/mois (plan gratuit)
- **Inscription**: https://www.mailgun.com/

**Comment obtenir les credentials Mailgun**:
1. Créez un compte sur https://www.mailgun.com/
2. Allez dans Settings > API Keys
3. Utilisez le SMTP username et password fournis

### 4. Amazon SES (Pay-as-you-go - Très économique)
- **Host**: email-smtp.us-east-1.amazonaws.com (région dépendante)
- **Port**: 587
- **Limites**: 200 emails/jour (sandbox), illimité après vérification
- **Prix**: $0.10 pour 1,000 emails
- **Inscription**: https://aws.amazon.com/ses/

## Configuration dans .env

Ajoutez ces variables dans votre fichier `apps/backend/.env`:

```env
# Mail Configuration
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=votre-email@gmail.com
MAIL_PASSWORD=votre-mot-de-passe-application
MAIL_FROM_ADDRESS=noreply@givvly.com
MAIL_FROM_NAME=GIVVLY
```

## Recommandation

Pour le développement, utilisez **Gmail SMTP** car:
- ✅ Gratuit
- ✅ Facile à configurer
- ✅ 500 emails/jour suffisant pour les tests

Pour la production, utilisez **SendGrid** ou **Amazon SES** car:
- ✅ Meilleure délivrabilité
- ✅ Plus scalable
- ✅ Meilleure réputation d'expéditeur

## Test de la configuration

Après avoir configuré les variables d'environnement, redémarrez le serveur backend:

```bash
cd apps/backend
npm run dev
```

L'envoi d'email sera automatique quand l'admin approuve un KYC.
