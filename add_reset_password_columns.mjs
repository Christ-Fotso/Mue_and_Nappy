import { db } from "./server/db.js";
import { sql } from "drizzle-orm";

async function addPasswordResetColumns() {
    console.log("Adding password reset columns to users table...");

    try {
        // Ajouter les colonnes pour la réinitialisation de mot de passe
        await db.execute(sql`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS reset_password_token TEXT,
      ADD COLUMN IF NOT EXISTS reset_password_expires TIMESTAMP;
    `);

        // Créer un index pour améliorer les performances
        await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_users_reset_token ON users(reset_password_token);
    `);

        console.log("✅ Password reset columns added successfully!");
    } catch (error) {
        console.error("❌ Error adding columns:", error);
        throw error;
    }
}

addPasswordResetColumns()
    .then(() => {
        console.log("Migration completed!");
        process.exit(0);
    })
    .catch((error) => {
        console.error("Migration failed:", error);
        process.exit(1);
    });
