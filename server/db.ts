import "dotenv/config";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "@shared/schema";
import fs from "fs";
import path from "path";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Lire le mot de passe depuis Docker secret si disponible
let databaseUrl = process.env.DATABASE_URL;
const secretPath = "/run/secrets/db_password";
if (fs.existsSync(secretPath)) {
  const dbPassword = fs.readFileSync(secretPath, "utf8").trim();
  // Remplacer le mot de passe dans l'URL
  databaseUrl = `postgresql://beaute:${dbPassword}@postgres:5432/beaute_suisse`;
}

const client = postgres(databaseUrl, {
  prepare: true, // Activer prepared statements pour sécurité et performance
  max: 10, // Maximum 10 connexions dans le pool
  idle_timeout: 20, // Fermer les connexions inactives après 20s
  connect_timeout: 10, // Timeout de connexion de 10s
});

export const db = drizzle(client, { schema });
