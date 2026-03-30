import "dotenv/config";
import { loadDockerSecrets } from "../utils/secrets";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres"; // Utiliser le driver standard compatible avec Docker
import * as schema from "@shared/schema";

// Charger les secrets Docker si présents
loadDockerSecrets();

let DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}

// Injection du mot de passe si on est sous Docker
const dbPass = process.env.DB_PASSWORD;
if (DATABASE_URL.includes("@postgres") && dbPass && !DATABASE_URL.includes(`:${dbPass}@`)) {
    DATABASE_URL = DATABASE_URL.replace("beaute@postgres", `beaute:${dbPass}@postgres`);
}

const client = postgres(DATABASE_URL);
export const db = drizzle(client, { schema });
