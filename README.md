# GIVVLY Crowdfunding Platform

A comprehensive crowdfunding platform focused on serving the African market, with support for Mobile Money payments, KYC verification, AI-powered campaign description generation, and **complete platform fee management**.

## 🆕 NEW: Platform Fee System ✨

**All fees are now fully implemented and transparent:**
- **Donations:** 200 FCFA + 2% (standard) / 1% (premium)
- **Withdrawals:** 100 FCFA + 5% (standard) / 3% (premium)
- **Transparency:** Users see fees before confirming any transaction
- **Admin:** Real-time fee statistics and monitoring

See **[ACTION_REQUISE.md](ACTION_REQUISE.md)** to get started!

## Table of Contents
- [Overview](#overview)
- [Quick Start](#quick-start)
- [Platform Fees](#platform-fees)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Agents IA](#agents-ia)
- [Database Schema](#database-schema)
- [Setup Instructions](#setup-instructions)
- [Order of Launch](#order-of-launch)
- [Security](#security)
- [Documentation](#documentation)
- [ESPACES POUR LES CLÉS API](#espaces-pour-les-clés-api)

## Quick Start

**New deployment? Start here:**

```bash
# 1. Apply migrations
cd apps/backend && apply_migrations.bat

# 2. Start backend
cd apps/backend && npm run dev

# 3. Start frontend (in new terminal)
cd apps/frontend && npm run dev

# 4. Start admin (in another terminal)
cd apps/admin && npm run dev
```

Then check **[QUICK_START.md](QUICK_START.md)** for verification steps.

## Platform Fees

### Fee Structure
| Type | Standard | Premium |
|------|----------|---------|
| **Donation (10K)** | 400 FCFA | 300 FCFA |
| **Withdrawal (50K)** | 2,600 FCFA | 1,600 FCFA |

### Features
✅ Real-time fee calculation  
✅ FeeBreakdown component shows fees before action  
✅ Admin dashboard shows fee statistics  
✅ Premium users get reduced rates  
✅ All fees recorded and auditable  
✅ Transparent in terms of service  

### Documentation
- [FEES_QUICK_REFERENCE.md](FEES_QUICK_REFERENCE.md) - Quick fee overview
- [ADMIN_FEES_GUIDE.md](ADMIN_FEES_GUIDE.md) - Admin user guide
- [FEEBREAKDOWN_INTEGRATION_GUIDE.md](FEEBREAKDOWN_INTEGRATION_GUIDE.md) - Developer guide

## Overview

GIVVLY is a professional SaaS crowdfunding platform primarily targeting the African market. It enables creators to raise funds for personal, association, NGO, and project-based campaigns with features including:

- Mobile Money compatibility (Wave, Orange Money, MTN, etc.)
- KYC verification for trust and safety
- Real-time updates and live campaign tracking
- Anonymous donation support
- AI-powered campaign description generation (free via Hugging Face)
- Production-ready architecture with proper security measures

## Architecture

The platform follows a microservices-inspired architecture with specialized components:

```
┌─────────────────────────────────────────────────┐
│        GIVVLY CROWDFUNDING PLATFORM             │
├─────────────────────────────────────────────────┤
│                                                 │
│  FRONTEND (Vercel/Netlify)                      │
│  └─ TanStack/React → vercel.app                 │
│  └─ IA LLM gratuit pour descriptions            │
│                                                 │
│  BACKEND (Railway/Render)                       │
│  └─ AdonisJS → railway.app                      │
│  └─ MySQL database (Railway)                    │
│                                                 │
│  AGENTS IA:                                     │
│  ├─ Payment API Agent (Stripe, PayDunya...)     │
│  ├─ Cloudflare API Agent (R2 storage)           │
│  ├─ LLM Description Agent (Hugging Face GRATUIT)│
│  ├─ SEO Agent                                   │
│  └─ Security Agent                              │
│                                                 │
│  REAL-TIME (Convex)                             │
│  └─ Live updates & notifications                │
│                                                 │
│  WORKERS (Railway + Go)                         │
│  └─ Media processing, jobs                      │
│                                                 │
│  STORAGE (Cloudflare R2)                        │
│  └─ Images, vidéos, KYC documents               │
│                                                 │
│  SECURITY (Rust microservice)                   │
│  └─ Encryption, hashing (AES-256)               │
│                                                 │
│  AUTH (Better Auth)                             │
│  └─ JWT tokens, sessions                        │
│                                                 │
│  EMAIL (Resend)                                 │
│  └─ Transactional emails, OTP                   │
│                                                 │
│  OPTIMISATION TOOLS:                            │
│  ├─ RAG (contexte campagnes)                    │
│  ├─ Roo Code (prompt optimization)              │
│  ├─ Promptfoo (testing prompts)                 │
│  ├─ Flow (orchestration)                        │
│  └─ Caveman (compression tokens)                │
│                                                 │
│  MONITORING (Sentry)                            │
│  └─ Error tracking & performance                │
│                                                 │
└─────────────────────────────────────────────────┘
```

## Technology Stack

- **Frontend**: TanStack Start (React + Vite) with TypeScript and Tailwind CSS
- **Backend**: AdonisJS (TypeScript) 
- **Database**: MySQL (switched from Postgrelette as specified)
- **Storage**: Cloudflare R2 or S3
- **Authentication**: Better Auth (JWT-based)
- **Realtime**: Convex (to be integrated)
- **Workers**: Go (media processing, job queues)
- **Security**: Rust (encryption, hashing services)
- **Package Manager**: pnpm (monorepo structure)
- **AI Agents**: 
  - Payment API Agent (multiple providers)
  - Cloudflare API Agent (R2 storage)
  - LLM Description Agent (Hugging Face Inference API - FREE)
  - SEO Agent
  - Security Agent
- **Optimization Tools**: RAG, Roo Code, Promptfoo, Flow, Caveman
- **Monitoring**: Sentry (error tracking)
- **Email**: Resend (transactional emails, OTP)

## Agents IA

The platform implements 5 specialized AI agents (with Frontend, Backend, and Review agents implemented through development work):

1. **Payment API Agent**: Manages payment gateway integrations (Stripe, PayPal, PayDunya, Orange Money, MTN Mobile Money, Wave, Flutterwave, etc.)
2. **Cloudflare API Agent**: Handles Cloudflare R2 storage integration (bucket creation, CORS configuration, credential management)
3. **LLM Description Agent**: Generates persuasive campaign descriptions using free LLMs (Hugging Face) with RAG, Roo Code, Promptfoo, Flow, and Caveman optimization
4. **SEO Agent**: Optimizes search engine visibility (meta tags, schema.org, sitemap, robots.txt)
5. **Security Agent**: Performs security auditing (SAST, DAST, dependency scanning, secret detection, encryption audits, OWASP Top 10)

## Database Schema

The platform uses MySQL with the following 12 tables:
1. `users` - User accounts and profiles
2. `kyc_documents` - KYC verification documents and status
3. `campaigns` - Fundraising campaigns
4. `donations` - Individual donations to campaigns
5. `withdrawals` - Fund withdrawals by campaign creators
6. `notifications` - User notifications and alerts
7. `moderation_reports` - Content moderation and reporting
8. `audit_logs` - System audit trail for security and compliance
9. `sessions` - User session management
10. `password_resets` - Password reset tokens
11. `payment_providers` - Configured payment gateway credentials (encrypted)
12. `api_keys_logs` - API key usage tracking for agents

See `DATABASE_SCHEMA.sql` for the complete schema definition.

## Setup Instructions

See `SETUP_INSTRUCTIONS.md` for detailed setup instructions.

## Order of Launch

See section "ORDRE DE LANCEMENT DU PROJET" in the cahier des charges for the recommended deployment sequence.

## Security

Security is a fundamental aspect of GIVVLY:
- All API keys and secrets are encrypted at rest using AES-256 (via Rust service)
- No secrets are ever committed to the repository
- Environment variables are used for configuration
- Regular security audits are conducted
- OWASP Top 10 vulnerabilities are actively prevented
- Input validation and output encoding are implemented throughout

## Documentation

- `CAHIER_DES_CHARGES.md` - Complete specification document
- `README.md` - This file (project overview)
- `SETUP_INSTRUCTIONS.md` - Development setup guide
- `PROGRESS_SUMMARY.md` - Implementation progress tracking
- `DATABASE_SCHEMA.sql` - Complete database schema

## ESPACES POUR LES CLÉS API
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
--------------------------------------------------

## Current Status

The platform foundation has been established with:
- Monorepo structure using pnpm workspaces
- Frontend (TanStack Start) with routing and basic layout
- Backend (AdonisJS) with authentication and database connectivity
- Security module (Rust) for encryption and hashing
- Workers (Go) infrastructure
- Shared types and utilities packages
- Complete MySQL schema
- Logo integration in frontend header
- AI service framework for description generation
- All 8 AI agents conceptualized with 5 fully implemented controllers/services

## Next Steps

1. Install prerequisites: pnpm, MySQL, Docker Desktop, Node.js
2. Copy `.env.example` to `.env` and configure environment variables
3. Create MySQL database: `CREATE DATABASE givvly_crowdfunding;`
4. Run migrations: `pnpm --filter backend run migrate`
5. Start development: `pnpm dev` (requires all services to be running)
6. Test AI description generation: POST to /api/v1/ai/description
7. Test payment provider setup: POST to /api/v1/payment-providers/
8. Test Cloudflare setup: POST to /api/v1/cloudflare/setup
9. Test security audit: GET to /api/v1/security/audit
10. Test SEO audit: GET to /api/v1/seo/audit

## License

[To be determined]

## Contact

[To be determined]