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
  const required = ["JWT_SECRET", "DATABASE_URL", "SESSION_SECRET"];
  const optional = [
    "STRIPE_SECRET_KEY", 
    "STRIPE_WEBHOOK_SECRET",
    "SHIPPO_PRIVATE_KEY", 
    "RESEND_API_KEY"
  ];
  
  console.log("\n" + "=".repeat(40));
  console.log("🛡️  SECRET VALIDATION REPORT");
  console.log("-".repeat(40));

  let missingCritical = false;

  [...required, ...optional].forEach(key => {
    const isRequired = required.includes(key);
    const value = process.env[key];
    const status = value ? "✅ LOADED" : (isRequired ? "❌ MISSING" : "⚠️  NOT SET");
    
    // Déterminer la source
    let source = "ENV";
    if (value) {
        if (fs.existsSync(`/run/secrets/${key}`)) {
            source = "DOCKER SECRET";
        } else if (fs.existsSync(`/run/secrets/${key.toLowerCase()}`)) {
            source = "DOCKER SECRET (LOWER)";
        } else if (fs.existsSync(`/run/secrets/${key}.txt`)) {
            source = "DOCKER SECRET (.txt)";
        } else if (fs.existsSync(`/run/secrets/${key.toLowerCase()}.txt`)) {
            source = "DOCKER SECRET (LOWER .txt)";
        }
    }

    console.log(`${key.padEnd(25)}: ${status} [${source}]`);
    
    if (isRequired && !value) missingCritical = true;
  });

  console.log("=".repeat(40) + "\n");

    if (missingCritical) {
    console.error("⛔ CRITICAL ERROR: Some required secrets are missing. Application cannot start safely.");
    process.exit(1);
  }

  // Injection automatique du mot de passe dans DATABASE_URL si nécessaire
  const dbUrl = process.env.DATABASE_URL;
  const dbPass = process.env.DB_PASSWORD;
  if (dbUrl && dbPass && dbUrl.includes("@postgres") && !dbUrl.includes(`:${dbPass}@`)) {
     process.env.DATABASE_URL = dbUrl.replace("beaute@postgres", `beaute:${dbPass}@postgres`);
     console.log("🔗 DATABASE_URL updated with secret password.");
  }
}
