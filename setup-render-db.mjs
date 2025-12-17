import pg from 'pg';
import bcrypt from 'bcryptjs';

const { Client } = pg;

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
    console.error('❌ DATABASE_URL non définie');
    process.exit(1);
}

async function setupRenderDatabase() {
    console.log('🚀 Configuration de la base de données Render...\n');

    const client = new Client({
        connectionString: DATABASE_URL,
        ssl: { rejectUnauthorized: false },
        connectionTimeoutMillis: 10000,
    });

    try {
        await client.connect();
        console.log('✅ Connecté à Render PostgreSQL\n');

        // 1. Créer les tables
        console.log('📋 Création des tables...');

        await client.query(`
      CREATE TABLE IF NOT EXISTS brands (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        name TEXT NOT NULL UNIQUE,
        description TEXT,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `);
        console.log('  ✅ Table brands');

        await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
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
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `);
        console.log('  ✅ Table users');

        await client.query(`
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
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `);
        console.log('  ✅ Table products');

        // 2. Peupler les données
        console.log('\n🌱 Peuplement des données...\n');

        // Admin
        const adminPassword = await bcrypt.hash('admin123', 10);
        await client.query(`
      INSERT INTO users (email, password, name, role)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (email) DO NOTHING
    `, ['admin@muenappy.com', adminPassword, 'Admin', 'ADMIN']);
        console.log('👤 Admin créé: admin@muenappy.com / admin123');

        // Marque
        await client.query(`
      INSERT INTO brands (name, description)
      VALUES ($1, $2)
      ON CONFLICT (name) DO NOTHING
    `, ['Müe & Nappy', 'Produits naturels pour bébés']);
        console.log('🏷️  Marque créée: Müe & Nappy');

        // Récupérer l'ID de la marque
        const brandResult = await client.query(`SELECT id FROM brands WHERE name = 'Müe & Nappy'`);
        const brandId = brandResult.rows[0].id;

        // Produits
        const products = [
            ['Crème Hydratante', 'Feuchtigkeitscreme', 'Moisturizing Cream', 'Crème douce', 'Sanfte Creme', 'Gentle cream', 29.90],
            ['Huile de Massage', 'Massageöl', 'Massage Oil', 'Huile naturelle', 'Natürliches Öl', 'Natural oil', 24.90],
            ['Savon Doux', 'Sanfte Seife', 'Gentle Soap', 'Savon surgras', 'Überfettete Seife', 'Superfatted soap', 12.90],
        ];

        for (let i = 0; i < products.length; i++) {
            const [tfr, tde, ten, dfr, dde, den, price] = products[i];
            await client.query(`
        INSERT INTO products (
          brand_id, title_fr, title_de, title_en,
          description_fr, description_de, description_en,
          price, quantity_in_stock,
          image_url_1, image_url_2,
          alt_text_fr, alt_text_de, alt_text_en
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      `, [
                brandId, tfr, tde, ten, dfr, dde, den, price, 50,
                `/images/${i + 1}a.jpg`, `/images/${i + 1}b.jpg`,
                tfr, tde, ten
            ]);
            console.log(`📦 Produit ${i + 1}/3: ${tfr}`);
        }

        // Stats
        const stats = await client.query(`
      SELECT 
        (SELECT COUNT(*) FROM users) as users,
        (SELECT COUNT(*) FROM products) as products
    `);

        console.log('\n✅ Base de données configurée !');
        console.log(`📊 ${stats.rows[0].users} utilisateurs, ${stats.rows[0].products} produits`);
        console.log('\n🔐 Connexion: admin@muenappy.com / admin123');
        console.log('🌐 App: https://mue-and-nappy.onrender.com\n');

    } catch (error) {
        console.error('\n❌ Erreur:', error.message);
        throw error;
    } finally {
        await client.end();
    }
}

setupRenderDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
