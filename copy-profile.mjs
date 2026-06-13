#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

try {
  const consolidatedPath = path.join(__dirname, 'apps', 'frontend', 'src', 'pages', 'ProfilePage_consolidated.tsx');
  const targetPath = path.join(__dirname, 'apps', 'frontend', 'src', 'pages', 'ProfilePage.tsx');

  const content = fs.readFileSync(consolidatedPath, 'utf-8');
  fs.writeFileSync(targetPath, content, 'utf-8');
  
  console.log('SUCCESS: ProfilePage.tsx has been replaced!');
  process.exit(0);
} catch (err) {
  console.error('ERROR:', err.message);
  process.exit(1);
}
