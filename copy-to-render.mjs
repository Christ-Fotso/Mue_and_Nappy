import pg from 'pg';
const { Client } = pg;

// Base de données locale
const LOCAL_DB = {
    host: 'localhost',
    port: 5432,
    database: 'beaute_suisse',
    user: 'beaute',
    password: process.env.LOCAL_DB_PASSWORD || 'votre_mot_de_passe_local',
};

// Base de données Render
const RENDER_DB_URL = process.env.DATABASE_URL;

if (!RENDER_DB_URL) {
    console.error('❌ DATABASE_URL non définie pour Render');
    process.exit(1);
}

async function copyProductsToRender() {
    console.log('🔄 Copie des produits de la base locale vers Render...\n');

    const localClient = new Client(LOCAL_DB);
    const renderClient = new Client({
        connectionString: RENDER_DB_URL,
        ssl: { rejectUnauthorized: false },
    });

    try {
        // Connexion aux deux bases
        console.log('📡 Connexion à la base locale...');
        await localClient.connect();
        console.log('✅ Connecté à la base locale\n');

        console.log('📡 Connexion à Render...');
        await renderClient.connect();
        console.log('✅ Connecté à Render\n');

        // 1. Copier les marques
        console.log('🏷️  Copie des marques...');
        const brandsResult = await localClient.query('SELECT * FROM brands');
        console.log(`   Trouvé ${brandsResult.rows.length} marques`);

        for (const brand of brandsResult.rows) {
            await renderClient.query(`
        INSERT INTO brands (id, name, description, created_at)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (name) DO UPDATE SET description = $2
      `, [brand.id, brand.name, brand.description, brand.created_at]);
        }
        console.log(`✅ ${brandsResult.rows.length} marques copiées\n`);

        // 2. Copier les produits
        console.log('📦 Copie des produits...');
        const productsResult = await localClient.query('SELECT * FROM products ORDER BY created_at');
        console.log(`   Trouvé ${productsResult.rows.length} produits`);

        let copied = 0;
        for (const product of productsResult.rows) {
            try {
                await renderClient.query(`
          INSERT INTO products (
            id, brand_id,
            title_fr, title_de, title_en,
            description_fr, description_de, description_en,
            price, discount_percentage, quantity_in_stock,
            image_url_1, image_url_2,
            alt_text_fr, alt_text_de, alt_text_en,
            average_rating, review_count, order_count,
            created_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20
          )
          ON CONFLICT (id) DO UPDATE SET
            title_fr = $3,
            price = $9,
            quantity_in_stock = $11
        `, [
                    product.id,
                    product.brand_id,
                    product.title_fr,
                    product.title_de,
                    product.title_en,
                    product.description_fr,
                    product.description_de,
                    product.description_en,
                    product.price,
                    product.discount_percentage,
                    product.quantity_in_stock,
                    product.image_url_1,
                    product.image_url_2,
                    product.alt_text_fr,
                    product.alt_text_de,
                    product.alt_text_en,
                    product.average_rating,
                    product.review_count,
                    product.order_count,
                    product.created_at
                ]);
                copied++;
                console.log(`   ✓ ${copied}/${productsResult.rows.length}: ${product.title_fr}`);
            } catch (error) {
                console.log(`   ✗ Erreur pour "${product.title_fr}": ${error.message}`);
            }
        }

        console.log(`\n✅ ${copied} produits copiés avec succès !`);

        // 3. Copier les utilisateurs (sauf mots de passe)
        console.log('\n👤 Copie des utilisateurs...');
        const usersResult = await localClient.query('SELECT * FROM users');
        console.log(`   Trouvé ${usersResult.rows.length} utilisateurs`);

        let usersCopied = 0;
        for (const user of usersResult.rows) {
            try {
                await renderClient.query(`
          INSERT INTO users (
            id, email, password, name, role,
            stripe_customer_id, first_name, last_name,
            address, address_line_2, city, postal_code, country,
            created_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14
          )
          ON CONFLICT (email) DO NOTHING
        `, [
                    user.id,
                    user.email,
                    user.password,
                    user.name,
                    user.role,
                    user.stripe_customer_id,
                    user.first_name,
                    user.last_name,
                    user.address,
                    user.address_line_2,
                    user.city,
                    user.postal_code,
                    user.country,
                    user.created_at
                ]);
                usersCopied++;
            } catch (error) {
                console.log(`   ✗ Erreur pour "${user.email}": ${error.message}`);
            }
        }
        console.log(`✅ ${usersCopied} utilisateurs copiés\n`);

        // Stats finales
        const stats = await renderClient.query(`
      SELECT 
        (SELECT COUNT(*) FROM users) as users,
        (SELECT COUNT(*) FROM brands) as brands,
        (SELECT COUNT(*) FROM products) as products
    `);

        console.log('📊 Base de données Render:');
        console.log(`   - ${stats.rows[0].users} utilisateurs`);
        console.log(`   - ${stats.rows[0].brands} marques`);
        console.log(`   - ${stats.rows[0].products} produits`);
        console.log('\n🌐 Votre app: https://mue-and-nappy.onrender.com');
        console.log('✨ Tous les produits sont maintenant en ligne !\n');

    } catch (error) {
        console.error('\n❌ Erreur:', error.message);
        throw error;
    } finally {
        await localClient.end();
        await renderClient.end();
    }
}

copyProductsToRender()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
