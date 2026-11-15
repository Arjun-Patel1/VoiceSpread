import fs from 'fs';
import path from 'fs';

const filesToScan = [
  'app/page.tsx',
  'app/dashboard/page.tsx',
  'app/editor/[postId]/page.tsx',
  'app/admin/page.tsx',
  'app/test-lab/page.tsx',
  'app/login/page.tsx',
  'app/signup/page.tsx',
  'app/onboarding/page.tsx',
];

console.log('=== VOICESPREAD CODEBASE AUDIT ===\n');

for (const file of filesToScan) {
  if (!fs.existsSync(file)) continue;
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');

  console.log(`\n📄 Auditing ${file} (${lines.length} lines)...`);

  // Check 1: Empty or dead hrefs
  lines.forEach((line, idx) => {
    if (line.includes('href="#"') || line.includes("href='#'") || line.includes('href=""')) {
      console.log(`   ⚠️ [Dead Href] Line ${idx + 1}: ${line.trim()}`);
    }
  });

  // Check 2: Hardcoded localhost
  lines.forEach((line, idx) => {
    if (line.includes('http://localhost:3000') && !line.includes('process.env') && !line.includes('APP_BASE_URL') && !line.includes('||')) {
      console.log(`   ⚠️ [Hardcoded Localhost] Line ${idx + 1}: ${line.trim()}`);
    }
  });

  // Check 3: Buttons without type or click
  lines.forEach((line, idx) => {
    if (line.includes('<button') && !line.includes('type=') && !line.includes('//')) {
      // Missing button type attribute
      console.log(`   ℹ️ [Button missing type] Line ${idx + 1}: ${line.trim().slice(0, 70)}`);
    }
  });

  // Check 4: Unhandled alerts/confirms
  lines.forEach((line, idx) => {
    if (line.includes('window.alert') || line.includes('alert(') && !line.includes('systemAlert') && !line.includes('notifyPublishFailureAlert') && !line.includes('dispatchAdminOutageAlert') && !line.includes('show_alert')) {
      console.log(`   ⚠️ [Native Alert Call] Line ${idx + 1}: ${line.trim()}`);
    }
  });
}

console.log('\nAudit complete.');
