const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Charger .env
const envPath = path.join(process.cwd(), '.env');
const envConfig = dotenv.parse(fs.readFileSync(envPath));

const secretsDir = path.join(process.cwd(), 'secrets');

if (!fs.existsSync(secretsDir)) {
  fs.mkdirSync(secretsDir);
}

const secretMap = {
  'SHIPPO_PRIVATE_KEY': 'shippo_private_key.txt',
  'RESEND_API_KEY': 'resend_api_key.txt',
  'SESSION_SECRET': 'session_secret.txt',
  'STRIPE_WEBHOOK_SECRET': 'stripe_webhook_secret.txt',
  'STRIPE_SECRET_KEY': 'stripe_secret_key.txt',
  'JWT_SECRET': 'jwt_secret.txt',
  'VITE_STRIPE_PUBLISHABLE_KEY': 'stripe_publishable_key.txt'
};

Object.entries(secretMap).forEach(([envKey, fileName]) => {
  const value = envConfig[envKey] || '';
  const filePath = path.join(secretsDir, fileName);
  console.log(`Writing ${envKey} to ${fileName}...`);
  fs.writeFileSync(filePath, value);
});

console.log('✅ Secrets synchronized from .env to secrets/ folder.');
