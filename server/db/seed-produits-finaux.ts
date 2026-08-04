import { db } from "../db";
import { products, brands } from "@shared/schema";
import { ilike, or } from "drizzle-orm";

async function run() {
  console.log("Recherche des marques existantes...");
  
  const allBrands = await db.query.brands.findMany();
  
  let nappyBrand = allBrands.find(b => b.name.toLowerCase().includes("nappy") || b.name.toLowerCase().includes("capillaire"));
  let mueBrand = allBrands.find(b => b.name.toLowerCase().includes("müe") || b.name.toLowerCase().includes("mue") || b.name.toLowerCase().includes("corporel") || b.name.toLowerCase().includes("visage"));

  console.log("Marque Capillaire trouvée:", nappyBrand?.name || "Aucune");
  console.log("Marque Corporelle trouvée:", mueBrand?.name || "Aucune");

  const newProducts = [
    // Nappy (Capillaire)
    { title: "Nappy Care Butter 150g", price: "20.00", brandId: nappyBrand?.id || null },
    { title: "Nappy Leavin’ Conditioner - 150g", price: "20.00", brandId: nappyBrand?.id || null },
    { title: "Nappy Care Oil - 100 mL", price: "15.00", brandId: nappyBrand?.id || null },
    { title: "Nappy Spray - 250 mL", price: "10.95", brandId: nappyBrand?.id || null },
    { title: "Nappy Stimulating Oil - 100 mL", price: "25.00", brandId: nappyBrand?.id || null },
    // Müe (Visage / Corps)
    { title: "Crème de visage - 50 mL", price: "35.00", brandId: mueBrand?.id || null },
    { title: "Sérum Jour - 30 mL", price: "35.00", brandId: mueBrand?.id || null }, // Estimé
    { title: "Sérum nuit - 30 mL", price: "35.00", brandId: mueBrand?.id || null },
    { title: "Gel visage - 100 mL", price: "15.00", brandId: mueBrand?.id || null },
  ];

  console.log("Insertion de", newProducts.length, "produits...");

  for (const prod of newProducts) {
    await db.insert(products).values({
      titleFr: prod.title,
      titleDe: prod.title,
      titleEn: prod.title,
      descriptionFr: "Description à ajouter",
      descriptionDe: "Description à ajouter",
      descriptionEn: "Description à ajouter",
      price: prod.price,
      quantityInStock: 50,
      brandId: prod.brandId,
      imageUrl1: "",
      imageUrl2: "",
      altTextFr: prod.title,
      altTextDe: prod.title,
      altTextEn: prod.title,
    });
    console.log(`✅ Ajouté : ${prod.title}`);
  }

  console.log("Terminé avec succès !");
  process.exit(0);
}

run().catch(e => {
  console.error("Erreur:", e);
  process.exit(1);
});
