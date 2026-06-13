#!/usr/bin/env node

/**
 * Script to run database migrations
 * Usage: node run_migrations.js
 */

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting database migrations...\n');

// Run the migration command
const migration = spawn('node', ['ace', 'migration:run'], {
  cwd: __dirname,
  stdio: 'inherit',
  shell: true
});

migration.on('close', (code) => {
  if (code === 0) {
    console.log('\n✅ Migrations completed successfully!');
    process.exit(0);
  } else {
    console.log(`\n❌ Migration failed with code ${code}`);
    process.exit(1);
  }
});

migration.on('error', (err) => {
  console.error('❌ Error running migrations:', err);
  process.exit(1);
});
