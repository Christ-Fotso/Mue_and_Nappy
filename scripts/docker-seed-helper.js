const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

try {
  const pwPath = path.join(process.cwd(), 'secrets', 'db_password.txt');
  const pw = fs.readFileSync(pwPath, 'utf8').trim();
  const url = `postgresql://beaute:${pw}@postgres:5432/beaute_suisse`;

  console.log('🚀 Running DB push inside container...');
  execSync(`docker exec -e DATABASE_URL=${url} mue_and_nappy-app-1 npm run db:push`, { stdio: 'inherit' });

  console.log('👤 Seeding custom users inside container...');
  execSync(`docker exec -e DATABASE_URL=${url} mue_and_nappy-app-1 npm run seed:custom`, { stdio: 'inherit' });

  console.log('✨ All operations completed successfully!');
} catch (error) {
  console.error('❌ Error during seeding process:', error.message);
  process.exit(1);
}
