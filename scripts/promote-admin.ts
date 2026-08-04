import { db } from "../server/db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";

async function promoteAdmin() {
  const email = process.argv[2];

  if (!email) {
    console.error("❌ Erreur : Vous devez fournir une adresse email.");
    console.log("Usage : npx tsx scripts/promote-admin.ts <email>");
    process.exit(1);
  }

  try {
    console.log(`🔍 Recherche de l'utilisateur avec l'email : ${email}...`);

    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (!user) {
      console.error(`❌ Aucun utilisateur trouvé avec l'email : ${email}`);
      console.log("Assurez-vous de vous être connecté au moins une fois sur le site avec ce compte.");
      process.exit(1);
    }

    if (user.role === "ADMIN") {
      console.log(`✅ L'utilisateur ${email} est DÉJÀ administrateur !`);
      process.exit(0);
    }

    await db.update(users)
      .set({ role: "ADMIN" })
      .where(eq(users.email, email));

    console.log(`🎉 SUCCÈS : L'utilisateur ${email} a été promu ADMINISTRATEUR.`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Une erreur est survenue :", error);
    process.exit(1);
  }
}

promoteAdmin();
