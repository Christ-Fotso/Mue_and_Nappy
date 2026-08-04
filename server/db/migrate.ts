/**
 * Auto-migration: crée toutes les tables manquantes au démarrage.
 * Utilise CREATE TABLE IF NOT EXISTS pour être idempotent.
 * Ne supprime jamais les données existantes.
 */

import { db } from "../db";
import { sql } from "drizzle-orm";
import bcrypt from "bcryptjs";

export async function runMigrations() {
  console.log("📦 Vérification et création des tables de base de données...");

  try {
    // === USERS TABLE ===
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        password TEXT,
        name TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'USER',
        stripe_customer_id VARCHAR UNIQUE,
        first_name TEXT,
        last_name TEXT,
        address TEXT,
        address_line_2 TEXT,
        city TEXT,
        postal_code TEXT,
        country TEXT DEFAULT 'CH',
        reset_password_token TEXT,
        reset_password_expires TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    // === BRANDS TABLE ===
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS brands (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        name TEXT NOT NULL UNIQUE,
        description TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    // === SHIPPING ADDRESSES TABLE ===
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS shipping_addresses (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id VARCHAR NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        label TEXT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        address TEXT NOT NULL,
        address_line_2 TEXT,
        city TEXT NOT NULL,
        postal_code TEXT NOT NULL,
        country TEXT NOT NULL DEFAULT 'CH',
        is_default BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    // === PRODUCTS TABLE ===
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        brand_id VARCHAR REFERENCES brands(id),
        title_fr TEXT NOT NULL,
        title_de TEXT NOT NULL,
        title_en TEXT NOT NULL,
        description_fr TEXT NOT NULL,
        description_de TEXT NOT NULL,
        description_en TEXT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        discount_percentage INTEGER DEFAULT 0,
        quantity_in_stock INTEGER NOT NULL DEFAULT 0,
        image_url_1 TEXT NOT NULL,
        image_url_2 TEXT NOT NULL,
        alt_text_fr TEXT NOT NULL,
        alt_text_de TEXT NOT NULL,
        alt_text_en TEXT NOT NULL,
        average_rating DECIMAL(3,2) DEFAULT 0,
        review_count INTEGER NOT NULL DEFAULT 0,
        order_count INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    // === DISCOUNT CODES TABLE ===
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS discount_codes (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        code TEXT NOT NULL UNIQUE,
        type TEXT NOT NULL,
        value DECIMAL(10,2) NOT NULL,
        max_uses INTEGER,
        current_uses INTEGER NOT NULL DEFAULT 0,
        applicable_to TEXT NOT NULL DEFAULT 'ALL',
        applicable_brand_id VARCHAR REFERENCES brands(id),
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    // === ORDERS TABLE ===
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id VARCHAR NOT NULL REFERENCES users(id),
        shipping_address_id VARCHAR REFERENCES shipping_addresses(id),
        total_amount DECIMAL(10,2) NOT NULL,
        discount_amount DECIMAL(10,2) DEFAULT 0,
        discount_code_id VARCHAR,
        payment_intent_id TEXT UNIQUE,
        status TEXT NOT NULL DEFAULT 'PENDING',
        tracking_number TEXT,
        first_name TEXT,
        last_name TEXT,
        address TEXT,
        address_line_2 TEXT,
        city TEXT,
        postal_code TEXT,
        country TEXT,
        shipping_cost DECIMAL(10,2),
        shipping_carrier TEXT,
        shipping_service TEXT,
        estimated_delivery_days INTEGER,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    // === ORDER ITEMS TABLE ===
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS order_items (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id VARCHAR NOT NULL REFERENCES orders(id),
        product_id VARCHAR NOT NULL REFERENCES products(id),
        quantity INTEGER NOT NULL,
        price_at_purchase DECIMAL(10,2) NOT NULL
      )
    `);

    // === REVIEWS TABLE ===
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS reviews (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        product_id VARCHAR NOT NULL REFERENCES products(id),
        user_id VARCHAR NOT NULL REFERENCES users(id),
        order_id VARCHAR REFERENCES orders(id),
        rating INTEGER NOT NULL,
        comment TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        UNIQUE(user_id, product_id)
      )
    `);

    // === SITE SETTINGS TABLE ===
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS site_settings (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        default_language TEXT NOT NULL DEFAULT 'fr',
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    console.log("✅ Toutes les tables sont prêtes.");

    // === AUTO-SEED: Create default admin if no users exist ===
    const { users: usersTable } = await import("@shared/schema");
    const { eq } = await import("drizzle-orm");
    
    const adminCount = await db.execute(sql`SELECT COUNT(*) as count FROM users WHERE role = 'ADMIN'`);
    const count = Number((adminCount.rows[0] as any)?.count ?? 0);
    
    if (count === 0) {
      console.log("🌱 Aucun admin trouvé, création du compte admin par défaut...");
      const hashedPassword = await bcrypt.hash("muenappy_admin_2024!", 12);
      await db.execute(sql`
        INSERT INTO users (id, email, password, name, role)
        VALUES ('admin_default_001', 'admin@muenappy.com', ${hashedPassword}, 'Admin Müe & Nappy', 'ADMIN')
        ON CONFLICT (email) DO NOTHING
      `);
      console.log("✅ Admin créé: admin@muenappy.com / muenappy_admin_2024!");
    }

    // === AUTO-SEED: Create sample products if none exist ===
    const productCount = await db.execute(sql`SELECT COUNT(*) as count FROM products`);
    const pCount = Number((productCount.rows[0] as any)?.count ?? 0);

    if (pCount === 0) {
      console.log("🌱 Aucun produit trouvé, ajout des produits de démonstration...");
      const hashedPw = await bcrypt.hash("admin123", 10);
      
      await db.execute(sql`
        INSERT INTO products (title_fr, title_de, title_en, description_fr, description_de, description_en, price, quantity_in_stock, image_url_1, image_url_2, alt_text_fr, alt_text_de, alt_text_en)
        VALUES
        ('Huile Capillaire Naturelle', 'Natürliches Haaröl', 'Natural Hair Oil', 'Huile nourrissante pour cheveux texturés et frisés. Formule artisanale à base d''huiles végétales pures.', 'Nährendes Öl für texturiertes und lockiges Haar. Handgemachte Formel mit reinen Pflanzenölen.', 'Nourishing oil for textured and curly hair. Artisanal formula with pure plant oils.', '42.90', 80, '/uploads/placeholder.jpg', '/uploads/placeholder.jpg', 'Flacon d''huile capillaire naturelle', 'Flasche natürliches Haaröl', 'Natural hair oil bottle'),
        ('Sérum Éclat Visage', 'Gesichtsserum für strahlende Haut', 'Radiance Face Serum', 'Sérum concentré pour peaux mixtes et foncées. Unifie le teint et illumine naturellement.', 'Konzentriertes Serum für Mischhaut und dunkle Haut. Vereinheitlicht den Hautton und strahlt natürlich.', 'Concentrated serum for mixed and dark skin. Evens skin tone and naturally illuminates.', '68.50', 50, '/uploads/placeholder.jpg', '/uploads/placeholder.jpg', 'Flacon sérum visage', 'Gesichtsserumflasche', 'Face serum bottle'),
        ('Crème Hydratante Corps', 'Körperfeuchtigkeitscreme', 'Body Moisturizer', 'Crème corps ultra-hydratante pour peaux sèches et sensibles. Absorption rapide sans résidu gras.', 'Intensive Körpercreme für trockene und empfindliche Haut. Schnelle Absorption ohne Fettrückstand.', 'Ultra-moisturizing body cream for dry and sensitive skin. Fast absorption without greasy residue.', '35.90', 120, '/uploads/placeholder.jpg', '/uploads/placeholder.jpg', 'Pot crème corps', 'Körpercreme-Tiegel', 'Body cream jar'),
        ('Masque Capillaire Profond', 'Tiefenpflegende Haarmaske', 'Deep Hair Mask', 'Masque nourrissant intense pour cheveux abîmés et déshydratés. Résultats visibles dès la première application.', 'Intensive Pflegemaske für beschädigtes und dehydriertes Haar. Sichtbare Ergebnisse ab der ersten Anwendung.', 'Intense nourishing mask for damaged and dehydrated hair. Visible results from the first application.', '29.90', 95, '/uploads/placeholder.jpg', '/uploads/placeholder.jpg', 'Pot masque capillaire', 'Haarmasken-Tiegel', 'Hair mask jar'),
        ('Baume Lèvres Naturel', 'Natürlicher Lippenbalsam', 'Natural Lip Balm', 'Baume lèvres ultra-doux à base de beurre de karité et d''huile de coco. Hydratation longue durée.', 'Ultra-sanfter Lippenbalsam auf Basis von Sheabutter und Kokosöl. Langanhaltende Hydratation.', 'Ultra-gentle lip balm based on shea butter and coconut oil. Long-lasting hydration.', '14.90', 200, '/uploads/placeholder.jpg', '/uploads/placeholder.jpg', 'Tube baume lèvres', 'Lippenbalsam-Röhrchen', 'Lip balm tube')
        ON CONFLICT DO NOTHING
      `);
      console.log("✅ 5 produits de démonstration ajoutés.");
    }

    // === AUTO-SEED: Default discount codes ===
    const discountCount = await db.execute(sql`SELECT COUNT(*) as count FROM discount_codes`);
    const dCount = Number((discountCount.rows[0] as any)?.count ?? 0);

    if (dCount === 0) {
      await db.execute(sql`
        INSERT INTO discount_codes (code, type, value, applicable_to, is_active)
        VALUES
        ('WELCOME10', 'PERCENTAGE', 10, 'ALL', TRUE),
        ('MUE20', 'PERCENTAGE', 20, 'ALL', TRUE),
        ('FIRSTORDER', 'FIXED', 15, 'ALL', TRUE)
        ON CONFLICT (code) DO NOTHING
      `);
      console.log("✅ Codes promo par défaut créés (WELCOME10, MUE20, FIRSTORDER).");
    }

    // === AUTO-SEED: Default site settings ===
    await db.execute(sql`
      INSERT INTO site_settings (default_language)
      VALUES ('fr')
      ON CONFLICT DO NOTHING
    `);

  } catch (error) {
    console.error("❌ Erreur lors des migrations:", error);
    throw error;
  }
}
