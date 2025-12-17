import pg from 'pg';
import fs from 'fs';
const { Client } = pg;

const DATABASE_URL = process.env.DATABASE_URL;

async function importFullDatabase() {
    console.log('📥 Import COMPLET vers Render...\n');

    if (!fs.existsSync('full-database-export.json')) {
        console.error('❌ Fichier full-database-export.json introuvable');
        process.exit(1);
    }

    const data = JSON.parse(fs.readFileSync('full-database-export.json', 'utf8'));

    const client = new Client({
        connectionString: DATABASE_URL,
        ssl: { rejectUnauthorized: false },
    });

    try {
        await client.connect();
        console.log('✅ Connecté à Render\n');

        // Import dans l'ordre (dépendances d'abord)
        const importOrder = ['brands', 'users', 'products', 'shipping_addresses', 'discount_codes', 'orders', 'order_items', 'reviews'];

        for (const table of importOrder) {
            const rows = data[table] || [];
            if (rows.length === 0) {
                console.log(`⊘ ${table}: aucune donnée`);
                continue;
            }

            console.log(`📦 Import ${table}: ${rows.length} enregistrements...`);

            for (const row of rows) {
                const columns = Object.keys(row);
                const values = Object.values(row);
                const placeholders = columns.map((_, i) => `$${i + 1}`).join(', ');

                const conflictColumn = table === 'brands' ? 'name' :
                    table === 'users' ? 'email' :
                        table === 'discount_codes' ? 'code' : 'id';

                try {
                    await client.query(`
            INSERT INTO ${table} (${columns.join(', ')})
            VALUES (${placeholders})
            ON CONFLICT (${conflictColumn}) DO NOTHING
          `, values);
                } catch (error) {
                    console.log(`  ✗ Erreur: ${error.message}`);
                }
            }
            console.log(`  ✓ ${table} importé\n`);
        }

        // Stats finales
        const stats = await client.query(`
      SELECT 
        (SELECT COUNT(*) FROM users) as users,
        (SELECT COUNT(*) FROM products) as products,
        (SELECT COUNT(*) FROM orders) as orders
    `);

        console.log('📊 Base Render:');
        console.log(`   - ${stats.rows[0].users} utilisateurs`);
        console.log(`   - ${stats.rows[0].products} produits`);
        console.log(`   - ${stats.rows[0].orders} commandes`);
        console.log('\n✨ Import complet terminé !');

    } catch (error) {
        console.error('❌ Erreur:', error.message);
    } finally {
        await client.end();
    }
}

importFullDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
