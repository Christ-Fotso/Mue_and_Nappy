import pg from 'pg';
import fs from 'fs';
const { Client } = pg;

// Connexion à la base locale (utilisez votre .env)
const client = new Client({
    host: 'localhost',
    port: 5432,
    database: 'beaute_suisse',
    user: 'beaute',
    password: process.env.POSTGRES_PASSWORD || 'beaute_password', // Changez si nécessaire
});

async function exportProducts() {
    console.log('📤 Export des produits depuis la base locale...\n');

    try {
        await client.connect();
        console.log('✅ Connecté à la base locale\n');

        // Exporter les marques
        const brands = await client.query('SELECT * FROM brands ORDER BY created_at');
        console.log(`🏷️  ${brands.rows.length} marques trouvées`);

        // Exporter les produits
        const products = await client.query('SELECT * FROM products ORDER BY created_at');
        console.log(`📦 ${products.rows.length} produits trouvés`);

        // Exporter les utilisateurs admin
        const admins = await client.query("SELECT * FROM users WHERE role = 'ADMIN'");
        console.log(`👤 ${admins.rows.length} admins trouvés\n`);

        // Créer le fichier JSON
        const data = {
            brands: brands.rows,
            products: products.rows,
            admins: admins.rows,
            exportedAt: new Date().toISOString(),
        };

        fs.writeFileSync('render-data.json', JSON.stringify(data, null, 2));
        console.log('✅ Données exportées vers render-data.json');
        console.log(`📊 Total: ${brands.rows.length} marques, ${products.rows.length} produits\n`);
        console.log('🚀 Exécutez maintenant: node import-to-render.mjs');

    } catch (error) {
        console.error('❌ Erreur:', error.message);
        console.log('\n💡 Si erreur de mot de passe, modifiez la ligne 9 du script avec le bon mot de passe');
    } finally {
        await client.end();
    }
}

exportProducts()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
