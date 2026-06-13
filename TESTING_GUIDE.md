# 🧪 GUIDE D'IMPLÉMENTATION DES TESTS

## Installation des dépendances

```bash
cd apps/backend

# Installer les outils de test
npm install -D @japa/runner @japa/assert @japa/api-client @japa/spec-reporter

# Installer supertest pour les tests HTTP
npm install -D supertest @types/supertest
```

## Structure des tests

```
apps/backend/tests/
├── unit/                    # Tests unitaires
│   ├── validators.test.ts
│   ├── services/
│   └── models/
├── functional/              # Tests d'endpoints
│   ├── security.test.ts
│   ├── auth.test.ts
│   └── campaigns.test.ts
├── integration/             # Tests d'intégration
│   └── database.test.ts
└── helpers/                 # Utilitaires de test
    └── auth-helper.ts
```

## Configuration adonisrc.json

```json
{
  "tests": {
    "suites": [
      {
        "name": "functional",
        "files": "tests/functional/**/*.test.ts",
        "timeout": 30000
      },
      {
        "name": "unit",
        "files": "tests/unit/**/*.test.ts",
        "timeout": 6000
      }
    ]
  }
}
```

## Commands package.json

```json
{
  "scripts": {
    "test": "node ace test",
    "test:watch": "node ace test --watch",
    "test:coverage": "node ace test --coverage",
    "test:debug": "node --inspect-brk ./ace test"
  }
}
```

## Exemple de Test Sécurité

```typescript
import { test } from '@japa/runner'
import supertest from 'supertest'

test('validates input prevents SQL injection', async ({ assert }) => {
  const request = supertest(app)
  
  const response = await request
    .get("/api/v1/campaigns?search=' OR '1'='1")
  
  // Request should succeed but return no results
  assert.ok([200, 400].includes(response.status))
})

test('requires authentication for protected routes', async ({ assert }) => {
  const request = supertest(app)
  
  const response = await request
    .get('/api/v1/campaigns')
    .unset('Authorization')
  
  // Should require auth
  assert.equal(response.status, 401)
})

test('prevents unauthorized access', async ({ assert }) => {
  // Create campaign as user A
  const userA = await User.create(...)
  const campaignA = await Campaign.create({ userId: userA.id })
  
  // Try to modify as user B
  const userB = await User.create(...)
  const response = await request
    .put(`/api/v1/campaigns/${campaignA.id}`)
    .set('Authorization', `Bearer ${userBToken}`)
    .send({ title: 'Hacked!' })
  
  // Should be forbidden
  assert.equal(response.status, 403)
})
```

## Checklist Test Coverage

- [ ] **Auth Tests**
  - [ ] Registration validation
  - [ ] Login validation
  - [ ] Token generation
  - [ ] Token verification
  - [ ] Password reset flow
  - [ ] Authorization checks

- [ ] **Validation Tests**
  - [ ] Email validation
  - [ ] Password strength
  - [ ] Campaign data validation
  - [ ] Amount validation (positive, limits)
  - [ ] Date validation (future dates)
  - [ ] Phone number validation

- [ ] **Security Tests**
  - [ ] SQL injection prevention
  - [ ] XSS prevention
  - [ ] CSRF protection
  - [ ] Rate limiting
  - [ ] CORS validation
  - [ ] Authorization bypass attempts

- [ ] **CRUD Tests**
  - [ ] Create with valid data
  - [ ] Read existing items
  - [ ] Update authorization
  - [ ] Delete authorization
  - [ ] Soft delete compliance

- [ ] **Business Logic**
  - [ ] Campaign creation flow
  - [ ] Donation processing
  - [ ] KYC verification
  - [ ] Admin operations
  - [ ] Withdrawal requests

## Minimun Coverage Target

| Phase | Coverage |
|-------|----------|
| Phase 1 | 30% |
| Phase 2 | 50% |
| Phase 3 | 70% |
| Phase 4 | 85% |
| Production | 90%+ |

## Continuous Integration

Create `.github/workflows/test.yml`:

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      mysql:
        image: mysql:8
        env:
          MYSQL_ROOT_PASSWORD: root
          MYSQL_DATABASE: givvly_test
    
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      
      - run: npm install
      - run: npm run test
      - run: npm run test:coverage
      
      - uses: codecov/codecov-action@v3
```

## Running Tests Locally

```bash
# Development - watch mode
npm run test:watch

# Coverage report
npm run test:coverage

# Debug mode
npm run test:debug

# Specific test file
npm run test -- tests/functional/auth.test.ts

# Specific test group
npm run test -- tests/functional/auth.test.ts --grep "Login"
```

## Next Steps

1. Create test directory structure
2. Install dependencies
3. Write unit tests for validators
4. Write functional tests for APIs
5. Setup CI/CD pipeline
6. Target 50% coverage for Phase 2
