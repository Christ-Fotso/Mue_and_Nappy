import pg from 'pg';
import fs from 'fs';
const { Client } = pg;

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
    console.error('❌ DATABASE_URL non définie');
    process.exit(1);
}

async function importToRender() {
    console.log('📥 Import des produits vers Render...\n');

    // Lire le fichier JSON
    if (!fs.existsSync('render-data.json')) {
        console.error('❌ Fichier render-data.json introuvable');
        console.log('💡 Exécutez d\'abord: node export-products.mjs');
        process.exit(1);
    }

    const data = JSON.parse(fs.readFileSync('render-data.json', 'utf8'));
    console.log(`📊 Données chargées: ${data.brands.length} marques, ${data.products.length} produits\n`);

    const client = new Client({
        connectionString: DATABASE_URL,
        ssl: { rejectUnauthorized: false },
    });

    try {
        await client.connect();
        console.log('✅ Connecté à Render PostgreSQL\n');

        // Importer les marques
        console.log('🏷️  Import des marques...');
        for (const brand of data.brands) {
            await client.query(`
        INSERT INTO brands (id, name, description, created_at)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (name) DO UPDATE SET description = $2
      `, [brand.id, brand.name, brand.description, brand.created_at]);
        }
        console.log(`✅ ${data.brands.length} marques importées\n`);

        // Importer les produits
        console.log('📦 Import des produits...');
        let imported = 0;
        for (const p of data.products) {
            try {
                await client.query(`
          INSERT INTO products (
            id, brand_id,
            title_fr, title_de, title_en,
            description_fr, description_de, description_en,
            price, discount_percentage, quantity_in_stock,
            image_url_1, image_url_2,
            alt_text_fr, alt_text_de, alt_text_en,
            average_rating, review_count, order_count,
            created_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
          ON CONFLICT (id) DO UPDATE SET
            title_fr = $3,
            price = $9,
            quantity_in_stock = $11
        `, [
                    p.id, p.brand_id,
                    p.title_fr, p.title_de, p.title_en,
                    p.description_fr, p.description_de, p.description_en,
                    p.price, p.discount_percentage, p.quantity_in_stock,
                    p.image_url_1, p.image_url_2,
                    p.alt_text_fr, p.alt_text_de, p.alt_text_en,
                    p.average_rating, p.review_count, p.order_count,
                    p.created_at
                ]);
                imported++;
                console.log(`   ✓ ${imported}/${data.products.length}: ${p.title_fr}`);
            } catch (error) {
                console.log(`   ✗ Erreur: ${p.title_fr} - ${error.message}`);
            }
        }

        console.log(`\n✅ ${imported} produits importés avec succès !`);

        // Importer les admins
        console.log('\n👤 Import des admins...');
        for (const admin of data.admins) {
            await client.query(`
        INSERT INTO users (
          id, email, password, name, role, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (email) DO NOTHING
      `, [admin.id, admin.email, admin.password, admin.name, admin.role, admin.created_at]);
        }
        console.log(`✅ ${data.admins.length} admins importés\n`);

        // Stats finales
        const stats = await client.query(`
      SELECT 
        (SELECT COUNT(*) FROM users) as users,
        (SELECT COUNT(*) FROM brands) as brands,
        (SELECT COUNT(*) FROM products) as products
    `);

        console.log('📊 Base de données Render:');
        console.log(`   - ${stats.rows[0].users} utilisateurs`);
        console.log(`   - ${stats.rows[0].brands} marques`);
        console.log(`   - ${stats.rows[0].products} produits`);
        console.log('\n🌐 App: https://mue-and-nappy.onrender.com');
        console.log('✨ Tous vos produits sont maintenant en ligne !\n');

    } catch (error) {
        console.error('\n❌ Erreur:', error.message);
        throw error;
    } finally {
        await client.end();
    }
}

importToRender()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
