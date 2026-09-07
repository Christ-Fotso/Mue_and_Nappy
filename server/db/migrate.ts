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

    // === HERO IMAGES TABLE ===
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS hero_images (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        image_url TEXT NOT NULL,
        title VARCHAR,
        section TEXT NOT NULL DEFAULT 'HERO',
        order_index INTEGER NOT NULL DEFAULT 0,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    try {
      await db.execute(sql`ALTER TABLE hero_images ADD COLUMN IF NOT EXISTS section TEXT NOT NULL DEFAULT 'HERO'`);
    } catch (e) {
      console.log("Ignored alter table errors for hero_images");
    }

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
        category VARCHAR(50),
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

    // Ensure category column exists in case the table was already created
    try {
      await db.execute(sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS category VARCHAR(50)`);
    } catch (e) {
      // Ignored if column already exists in some postgres versions
    }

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

    // === GLOBAL PROMOTIONS TABLE ===
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS global_promotions (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        title TEXT NOT NULL,
        banner_text TEXT NOT NULL,
        type TEXT NOT NULL,
        value DECIMAL(10,2) NOT NULL,
        applicable_to TEXT NOT NULL DEFAULT 'ALL',
        applicable_brand_id VARCHAR REFERENCES brands(id),
        is_active BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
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
        user_id VARCHAR REFERENCES users(id),
        pseudonym VARCHAR,
        email VARCHAR,
        order_id VARCHAR REFERENCES orders(id),
        rating INTEGER NOT NULL,
        comment TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    try {
      // Modify existing table if needed (remove NOT NULL, add pseudonym, drop constraint)
      await db.execute(sql`ALTER TABLE reviews ALTER COLUMN user_id DROP NOT NULL`);
      await db.execute(sql`ALTER TABLE reviews ADD COLUMN IF NOT EXISTS pseudonym VARCHAR`);
      await db.execute(sql`ALTER TABLE reviews ADD COLUMN IF NOT EXISTS email VARCHAR`);
      await db.execute(sql`ALTER TABLE reviews DROP CONSTRAINT IF EXISTS reviews_user_id_product_id_key`);
    } catch (e) {
      console.log("Ignored alter table errors for reviews");
    }

    // === SITE SETTINGS TABLE ===
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS site_settings (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        default_language TEXT NOT NULL DEFAULT 'fr',
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    // === SITE TEXTS TABLE ===
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS site_texts (
        key TEXT PRIMARY KEY,
        fr TEXT,
        en TEXT,
        de TEXT,
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    console.log("✅ Toutes les tables sont prêtes.");

    // === AUTO-SEED: Create default admin if no users exist ===
    const adminCount = await db.execute(sql`SELECT COUNT(*) as count FROM users WHERE role = 'ADMIN'`);
    const count = Number((adminCount[0] as any)?.count ?? 0);
    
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

    // === AUTO-SEED: Les produits de démonstration ont été retirés à la demande de l'utilisateur ===
    // Pour éviter qu'ils ne se ré-insèrent à chaque fois que la table est vide.

    // === AUTO-SEED: Default discount codes ===
    const discountCount = await db.execute(sql`SELECT COUNT(*) as count FROM discount_codes`);
    const dCount = Number((discountCount[0] as any)?.count ?? 0);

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

export async function runMigrationsWithRetry(maxRetries = 12, delayMs = 2500) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`📦 Connexion et migrations base de données (tentative ${attempt}/${maxRetries})...`);
      await runMigrations();
      console.log("✅ Migrations de la base de données terminées avec succès.");
      return;
    } catch (error: any) {
      console.warn(`⚠️ Tentative ${attempt}/${maxRetries} échouée (${error.message || error}). Nouvelle tentative dans ${delayMs / 1000}s...`);
      if (attempt === maxRetries) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

