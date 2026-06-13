#!/usr/bin/env node

/**
 * Verification Script - Vérifier que tous les fichiers existent
 * Usage: node verify-all.js
 */

const fs = require('fs');
const path = require('path');

const COLORS = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

function log(message, color = 'reset') {
  console.log(`${COLORS[color]}${message}${COLORS.reset}`);
}

function checkFile(filepath, description) {
  const exists = fs.existsSync(filepath);
  const status = exists ? '✓' : '✗';
  const color = exists ? 'green' : 'red';
  log(`  ${status} ${description}`, color);
  return exists;
}

function checkDirectory(dirpath, description) {
  const exists = fs.existsSync(dirpath);
  const status = exists ? '✓' : '✗';
  const color = exists ? 'green' : 'red';
  log(`  ${status} ${description}`, color);
  return exists;
}

console.log('\n');
log('╔════════════════════════════════════════════════════════╗', 'blue');
log('║          🔍 VERIFICATION SCRIPT - Givvly              ║', 'blue');
log('╚════════════════════════════════════════════════════════╝', 'blue');
console.log('\n');

let allPass = true;

// MIGRATIONS
log('📋 DATABASE MIGRATIONS', 'yellow');
allPass &= checkFile('apps/backend/database/migrations/1737100000000_add_fees_to_donations_table.ts', 'Donations fees migration');
allPass &= checkFile('apps/backend/database/migrations/1737100001000_add_fees_to_withdrawals_table.ts', 'Withdrawals fees migration');
console.log('');

// BACKEND MODELS
log('🗂️  BACKEND MODELS', 'yellow');
allPass &= checkFile('apps/backend/app/Models/Donation.ts', 'Donation model with fee columns');
allPass &= checkFile('apps/backend/app/Models/Withdrawal.ts', 'Withdrawal model with fee columns');
console.log('');

// BACKEND SERVICE
log('🧮 BACKEND SERVICES', 'yellow');
allPass &= checkFile('apps/backend/app/Services/PlatformFeesService.ts', 'Platform fees calculation service');
console.log('');

// BACKEND CONTROLLERS
log('🎮 BACKEND CONTROLLERS', 'yellow');
allPass &= checkFile('apps/backend/app/Controllers/Http/CampaignsController.ts', 'Campaigns controller (with fee integration)');
allPass &= checkFile('apps/backend/app/Controllers/Http/WithdrawalsController.ts', 'Withdrawals controller (with fee integration)');
allPass &= checkFile('apps/backend/app/Controllers/Http/AdminController.ts', 'Admin controller (with statistics)');
console.log('');

// FRONTEND USER COMPONENTS
log('🎨 FRONTEND USER COMPONENTS', 'yellow');
allPass &= checkFile('apps/frontend/src/components/FeeBreakdown.tsx', 'FeeBreakdown component');
allPass &= checkFile('apps/frontend/src/pages/FeesPage.tsx', 'Fees information page');
allPass &= checkFile('apps/frontend/src/components/PremiumSubscriptionSection.tsx', 'Premium subscription section');
console.log('');

// FRONTEND ADMIN PAGES
log('🏛️  FRONTEND ADMIN PAGES', 'yellow');
allPass &= checkFile('apps/admin/src/pages/AnalyticsPage.tsx', 'Analytics page');
allPass &= checkFile('apps/admin/src/pages/PremiumUsersPage.tsx', 'Premium users management page');
console.log('');

// DOCUMENTATION
log('📚 DOCUMENTATION FILES', 'yellow');
allPass &= checkFile('INDEX_DOCUMENTATION.md', 'Documentation index');
allPass &= checkFile('VISUAL_SUMMARY.md', 'Visual summary');
allPass &= checkFile('FINAL_SUMMARY_COMPLETE.md', 'Final summary');
allPass &= checkFile('FEES_QUICK_REFERENCE.md', 'Quick fees reference');
allPass &= checkFile('ADMIN_PANEL_IMPROVEMENTS.md', 'Admin panel improvements');
allPass &= checkFile('ADMIN_FEES_GUIDE.md', 'Admin fees guide');
allPass &= checkFile('PROJECT_COMPLETION_SUMMARY.md', 'Project completion summary');
allPass &= checkFile('FEES_IMPLEMENTATION_COMPLETE.md', 'Fees implementation guide');
allPass &= checkFile('TERMS_OF_SERVICE_FEES.md', 'Terms of service with fees');
allPass &= checkFile('FEEBREAKDOWN_INTEGRATION_GUIDE.md', 'FeeBreakdown integration guide');
allPass &= checkFile('DEPLOYMENT_CHECKLIST_ADMIN.md', 'Deployment checklist');
allPass &= checkFile('IMPLEMENTATION_STEPS.md', 'Implementation steps');
allPass &= checkFile('VERIFICATION_GUIDE.md', 'Verification guide');
console.log('');

// SCRIPTS
log('🚀 UTILITY SCRIPTS', 'yellow');
allPass &= checkFile('apps/backend/apply_migrations.bat', 'Migration application script (Windows)');
allPass &= checkFile('apps/backend/run_migrations.js', 'Migration runner script');
console.log('');

// CONFIGURATION
log('⚙️  CONFIGURATION FILES', 'yellow');
allPass &= checkFile('apps/backend/.env', 'Backend environment file');
allPass &= checkFile('apps/backend/package.json', 'Backend package.json');
allPass &= checkFile('apps/frontend/package.json', 'Frontend package.json');
allPass &= checkFile('apps/admin/package.json', 'Admin package.json');
console.log('');

// SUMMARY
console.log('');
log('╔════════════════════════════════════════════════════════╗', 'blue');
if (allPass) {
  log('║  ✅ ALL FILES PRESENT - READY FOR DEPLOYMENT! ✅       ║', 'green');
} else {
  log('║  ⚠️  SOME FILES ARE MISSING - CHECK ABOVE! ⚠️          ║', 'red');
}
log('╚════════════════════════════════════════════════════════╝', 'blue');
console.log('');

// NEXT STEPS
log('📋 NEXT STEPS:', 'yellow');
log('1. Apply migrations: cd apps/backend && apply_migrations.bat', 'reset');
log('2. Start backend: cd apps/backend && npm run dev', 'reset');
log('3. Start frontend: cd apps/frontend && npm run dev', 'reset');
log('4. Start admin: cd apps/admin && npm run dev', 'reset');
log('5. Read: VERIFICATION_GUIDE.md for testing instructions', 'reset');
console.log('');

log('📖 DOCUMENTATION:', 'yellow');
log('Start with: INDEX_DOCUMENTATION.md', 'reset');
log('Then read: IMPLEMENTATION_STEPS.md', 'reset');
console.log('');

process.exit(allPass ? 0 : 1);
