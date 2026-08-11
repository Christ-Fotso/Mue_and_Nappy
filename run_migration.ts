import { runMigrations } from "./server/db/migrate";

runMigrations()
  .then(() => {
    console.log("Migration terminée avec succès.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Erreur lors de la migration:", err);
    process.exit(1);
  });
