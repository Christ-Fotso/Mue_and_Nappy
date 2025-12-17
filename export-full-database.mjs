import pg from 'pg';
import fs from 'fs';
const { Client } = pg;

// Base locale
const LOCAL_CLIENT = new Client({
    host: 'localhost',
    port: 5432,
    database: 'beaute_suisse',
    user: 'beaute',
    password: 'beaute_password',
});

// Render
const RENDER_URL = process.env.DATABASE_URL;

async function exportFullDatabase() {
    console.log('📤 Export COMPLET de la base de données locale...\n');

    try {
        await LOCAL_CLIENT.connect();
        console.log('✅ Connecté à la base locale\n');

        const data = {};

        // Export toutes les tables
        const tables = ['brands', 'users', 'products', 'shipping_addresses', 'orders', 'order_items', 'reviews', 'discount_codes'];

        for (const table of tables) {
            try {
                const result = await LOCAL_CLIENT.query(`SELECT * FROM ${table} ORDER BY created_at`);
                data[table] = result.rows;
                console.log(`✓ ${table}: ${result.rows.length} enregistrements`);
            } catch (error) {
                console.log(`✗ ${table}: ${error.message}`);
                data[table] = [];
            }
        }

        fs.writeFileSync('full-database-export.json', JSON.stringify(data, null, 2));
        console.log('\n✅ Export complet sauvegardé dans full-database-export.json');
        console.log('\n🚀 Exécutez: node import-full-database.mjs');

    } catch (error) {
        console.error('❌ Erreur:', error.message);
    } finally {
        await LOCAL_CLIENT.end();
    }
}

exportFullDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
