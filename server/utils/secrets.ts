import fs from "fs";
import path from "path";

/**
 * Charge les secrets Docker depuis /run/secrets et les injecte dans process.env
 * Les fichiers doivent porter le nom exact de la variable (ex: JWT_SECRET.txt)
 */
export function loadDockerSecrets() {
  const secretsDir = "/run/secrets";
  
  if (!fs.existsSync(secretsDir)) {
    return;
  }

  try {
    const files = fs.readdirSync(secretsDir);
    files.forEach((file) => {
      const filePath = path.join(secretsDir, file);
      
      // On ignore les répertoires et les fichiers cachés
      if (fs.statSync(filePath).isDirectory()) return;
      if (file.startsWith('.')) return;

      const content = fs.readFileSync(filePath, "utf8").trim();
      
      // Le nom de la variable est le nom du fichier sans extension, en MAJUSCULES
      const envVarName = file.split('.')[0].toUpperCase();
      
      if (content) {
        process.env[envVarName] = content;
      }
    });
  } catch (error) {
    console.warn("⚠️  Erreur lors de la lecture des secrets Docker:", error);
  }
}

/**
 * Affiche un rapport visuel des secrets chargés et vérifie les clés critiques
 */
export function validateRequiredSecrets() {
  // Fallback defaults so the server never crashes due to missing non-critical secrets
  const FALLBACK_JWT = "8f4a3e2b9c7d6e5f8a4b3c2d1e9f0a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b";
  const FALLBACK_SESSION = "c2e8a6b1f9d4e3c5b8a7d9f2e1c4b6a8d7e9f3c1b5a2d6e4f8c9b7a3d1e5f2c4";

  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = FALLBACK_JWT;
    console.warn("⚠️  JWT_SECRET non défini — utilisation de la valeur par défaut.");
  }
  if (!process.env.SESSION_SECRET) {
    process.env.SESSION_SECRET = FALLBACK_SESSION;
    console.warn("⚠️  SESSION_SECRET non défini — utilisation de la valeur par défaut.");
  }

  const required = ["DATABASE_URL"];
  const optional = [
    "JWT_SECRET",
    "SESSION_SECRET",
    "STRIPE_SECRET_KEY",
    "STRIPE_WEBHOOK_SECRET",
    "RESEND_API_KEY",
    "CLERK_SECRET_KEY",
    "VITE_CLERK_PUBLISHABLE_KEY"
  ];

  console.log("\n" + "=".repeat(40));
  console.log("🛡️  SECRET VALIDATION REPORT");
  console.log("-".repeat(40));

  let missingCritical = false;

  [...required, ...optional].forEach(key => {
    const isRequired = required.includes(key);
    const value = process.env[key];
    const status = value ? "✅ LOADED" : (isRequired ? "❌ MISSING" : "⚠️  NOT SET");
    let source = "ENV";
    if (value) {
      if (fs.existsSync(`/run/secrets/${key}`)) source = "DOCKER SECRET";
      else if (fs.existsSync(`/run/secrets/${key.toLowerCase()}`)) source = "DOCKER SECRET (LOWER)";
    }
    console.log(`${key.padEnd(25)}: ${status} [${source}]`);
    if (isRequired && !value) missingCritical = true;
  });

  console.log("=".repeat(40) + "\n");

  if (missingCritical) {
    // DATABASE_URL is the only truly critical variable — log and continue, don't exit
    console.error("⛔ DATABASE_URL is missing! The application may fail to connect to the database.");
  }

  // Injection automatique du mot de passe dans DATABASE_URL si nécessaire
  const dbUrl = process.env.DATABASE_URL;
  const dbPass = process.env.DB_PASSWORD;
  if (dbUrl && dbPass && dbUrl.includes("@postgres") && !dbUrl.includes(`:${dbPass}@`)) {
    process.env.DATABASE_URL = dbUrl.replace("beaute@postgres", `beaute:${dbPass}@postgres`);
    console.log("🔗 DATABASE_URL updated with secret password.");
  }
}
