# 🔒 GUIDE DE SÉCURITÉ GIVVLY

## ⚠️ RÈGLES CRITIQUES

### 1. **NUNCA commiter les secrets**
```bash
# ✅ CORRECT: .env dans .gitignore
cat .gitignore | grep -E "^\.env"

# ❌ FAUX: Commiter .env
git add apps/backend/.env  # NE JAMAIS FAIRE!
```

### 2. **Révoquer immédiatement les secrets exposés**

Si vous avez trouvé ce repo avant le 18 Mai 2026:

```bash
# 1. URGENCE: Révoquer TOUS les secrets:
# - GeniusPay: https://pay.genius.ci/dashboard/security
# - MoneyFusion: https://moneyfusion.net/dashboard/api-keys
# - Resend: https://resend.com/api-keys
# - HuggingFace: https://huggingface.co/settings/tokens
# - Cloudflare R2: https://dash.cloudflare.com/

# 2. Régénérer des clés fraîches

# 3. Mettre à jour .env local (non commis)
```

---

## 🔐 GESTION DES SECRETS

### Option 1: Secrets locaux (Développement)
```bash
# Copier le template
cp apps/backend/.env.example apps/backend/.env

# Remplir avec vos clés réelles (localement, jamais commiter)
# Vérifier .gitignore avant de faire git add
```

### Option 2: Environment Variables (Production - RECOMMANDÉ)
```bash
# Déploiement Railway/Render
# Utiliser le dashboard pour définir les variables
# Ne jamais utiliser .env en production

# GitHub Secrets (pour CI/CD)
# Settings > Secrets and variables > Actions
```

### Option 3: Secrets Manager (Avancé)
```bash
# HashiCorp Vault
# AWS Secrets Manager
# Google Cloud Secret Manager
# Azure Key Vault
```

---

## 🛡️ CHECKLIST DE SÉCURITÉ AVANT DÉPLOIEMENT

### Base de données
- [ ] Mot de passe MySQL complexe (min 20 chars)
- [ ] Utilisateur DB avec permissions limitées (pas root)
- [ ] Backups automatisés activés
- [ ] SSL pour connexions DB
- [ ] Pas d'accès public à la DB

### Backend
- [ ] Tous les secrets en variables d'environnement
- [ ] `.env` dans `.gitignore`
- [ ] Rate limiting activé
- [ ] CORS restrictif (whitelist domaines)
- [ ] HTTPS en production
- [ ] Validation input sur tous endpoints
- [ ] CSRF protection activée
- [ ] SQL injection prevention (Lucid ORM ✅)
- [ ] Authentication middleware fonctionnelle
- [ ] Authorization checks sur admin routes

### Frontend
- [ ] Pas de secrets dans le code
- [ ] CSP headers configurés
- [ ] XSS protection (React ✅)
- [ ] HTTPS seulement
- [ ] Secure cookies (HttpOnly, Secure, SameSite)
- [ ] Tokens stockés de manière sécurisée

### Infrastructure
- [ ] Firewall configuré
- [ ] DDoS protection (Cloudflare WAF)
- [ ] Monitoring/Alertes activés (Sentry)
- [ ] Logging centralisé
- [ ] Backup et recovery plan
- [ ] Secrets rotation periodic (tous les 90 jours)

---

## 📋 ENDPOINTS SÉCURISÉS

### Routes publiques (pas d'auth requis)
```
GET  /health                          # Health check
POST /api/v1/auth/register           # Registration
POST /api/v1/auth/login              # Login
GET  /api/v1/campaigns               # Liste campaignes
GET  /api/v1/campaigns/:id           # Détail campaigne
```

### Routes authentifiées (JWT requis)
```
POST /api/v1/campaigns               # Créer campaigne
PUT  /api/v1/campaigns/:id           # Mettre à jour
POST /api/v1/donations/:id/donate    # Donner
GET  /api/v1/users/me                # Mon profil
```

### Routes admin (Authentification + Rôle admin)
```
GET  /api/v1/admin/users             # Lister utilisateurs
POST /api/v1/admin/users/:id/ban     # Bannir utilisateur
GET  /api/v1/admin/kyc/pending       # KYC en attente
POST /api/v1/admin/kyc/:id/approve   # Approuver KYC
```

---

## 🔍 AUDIT SÉCURITÉ

### 1. Vérifier les secrets
```bash
# Scanner pour secrets exposés
npm install -g gitleaks
gitleaks detect --source . --verbose

# Ou utiliser GitHub
git log -p | grep -i "secret\|password\|key=" | head -20
```

### 2. Audit des dépendances
```bash
# Vérifier les vulnérabilités
npm audit

# Fix automatique
npm audit fix
```

### 3. Vérifier OWASP Top 10
- [ ] A01: Broken Access Control
- [ ] A02: Cryptographic Failures
- [ ] A03: Injection (SQL injection)
- [ ] A04: Insecure Design
- [ ] A05: Security Misconfiguration
- [ ] A06: Vulnerable and Outdated Components
- [ ] A07: Authentication Failures
- [ ] A08: Software and Data Integrity Failures
- [ ] A09: Logging and Monitoring Failures
- [ ] A10: SSRF (Server-Side Request Forgery)

---

## 🚀 DÉPLOIEMENT SÉCURISÉ

### Railway (Backend)
```bash
# 1. Créer projet Railway
# 2. Connecter repo GitHub
# 3. Définir variables d'environnement (pas de .env!)
# 4. Activer auto-deploy sur push à main
# 5. Configurer HTTPS/SSL (automatique)
# 6. Configurer backups (3 jours min)
```

### Vercel (Frontend)
```bash
# 1. Connecter repo GitHub
# 2. Déployer depuis production branch
# 3. Configurer domain custom
# 4. Activer HTTPS (automatique)
# 5. Configurer CSP headers
```

### Cloudflare R2 (Storage)
```bash
# 1. Créer bucket
# 2. Générer API token (permissions limitées)
# 3. Configurer CORS pour domaine
# 4. Utiliser signed URLs pour accès sécurisé
# 5. Activer versioning pour protection
```

---

## 📊 LOGS ET MONITORING

### Sentry (Error Tracking)
```bash
npm install @sentry/node @sentry/tracing

# apps/backend/start/app.ts
import Sentry from '@sentry/node'

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
})
```

### Logging structuré
```bash
# Utiliser Pino (inclus dans AdonisJS)
# Logs structurés en JSON
# Stockage centralisé (CloudWatch, ELK, Datadog)
```

---

## 🔄 ROTATION DES SECRETS

**Tous les 90 jours:**
1. Générer nouvelles clés API
2. Configurer période de transition (old + new keys)
3. Mettre à jour applications
4. Révoquer anciennes clés

---

## 📞 EN CAS D'INCIDENT SÉCURITÉ

1. **IMMÉDIATE**: Révoquer secrets compromis
2. **Dans l'heure**: Alerter les utilisateurs
3. **24 heures**: Rapport incident interne
4. **48 heures**: Audit complet
5. **1 semaine**: Communication publique

---

## 🧪 TEST DE SÉCURITÉ

### Avant chaque déploiement:
```bash
# 1. Audit des dépendances
npm audit

# 2. Scan statique (SAST)
npx semgrep --config p/security-audit

# 3. Vérifier pas de secrets
gitleaks detect

# 4. Tests de sécurité
npm run test:security

# 5. Pen-testing manuel
# - SQL injection
# - XSS
# - CSRF
# - Authorization bypass
```

---

**Dernière mise à jour**: 18 Mai 2026  
**Auteur**: Security Team
