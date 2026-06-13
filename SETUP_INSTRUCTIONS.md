# GIVVLY Platform Setup Instructions

## Prerequisites
1. Install pnpm globally: `npm install -g pnpm@latest`
2. Install MySQL (local)
3. Install Docker Desktop (for local development)
4. Install Node.js (v18+ recommended)

## Project Structure
```
givvly-platform/
├── apps/
│   ├── frontend/         # TanStack (React + Vite)
│   ├── backend/          # AdonisJS (TypeScript)
│   ├── workers-go/       # Go workers (media processing, jobs)
│   └── security-rust/    # Rust security (encryption)
├── packages/
│   ├── shared-types/     # Shared TypeScript types
│   └── shared-utils/     # Shared utilities
├── pnpm-workspace.yaml   # PNPM workspace configuration
└── SETUP_INSTRUCTIONS.md # This file
```

## Setup Steps

### 1. Install PNPM
```bash
npm install -g pnpm@latest
```

### 2. Initialize Project
```bash
cd givvly-platform
pnpm install
```

### 3. Setup MySQL Database
- Host: localhost
- Port: 3306
- User: root
- Password: root
- Database: givvly_crowdfunding

```sql
CREATE DATABASE givvly_crowdfunding
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE givvly_crowdfunding;
-- Then run the schema creation script (see DATABASE_SCHEMA.sql)
```

### 4. Environment Variables
Create `.env` files in each app with required configuration (see respective app directories).

### 5. Development
```bash
# Install dependencies
pnpm install

# Run development servers
pnpm dev  # Runs all apps in development mode

# Or run individually:
pnpm --filter frontend dev
pnpm --filter backend dev
```

## Next Steps
Refer to the detailed specification for:
- Database schema implementation
- Frontend (TanStack) setup
- Backend (AdonisJS) setup
- AI agents implementation
- Deployment instructions

## Notes
- This platform uses a monorepo structure with PNPM workspaces
- Shared types and utilities are in the `packages/` directory
- Each app can be developed and deployed independently