// Script pour migrer les adresses des commandes
// Copie les adresses depuis shipping_addresses vers orders pour les commandes sans adresse
import pg from 'pg';
const { Client } = pg;

const client = new Client({
    host: 'localhost',
    port: 5432,
    database: 'beaute_suisse',
    user: 'beaute',
    password: 'beaute_password',
    client_encoding: 'UTF8'
});

async function migrateOrderAddresses() {
    try {
        await client.connect();
        console.log('✅ Connecté à PostgreSQL');

        // Trouver toutes les commandes sans adresse complète
        const ordersWithoutAddress = await client.query(`
      SELECT o.id, o.user_id, o.first_name, o.last_name, o.address
      FROM orders o
      WHERE o.first_name IS NULL OR o.last_name IS NULL OR o.address IS NULL
      ORDER BY o.created_at DESC
    `);

        console.log(`\n📦 Trouvé ${ordersWithoutAddress.rows.length} commandes sans adresse complète`);

        if (ordersWithoutAddress.rows.length === 0) {
            console.log('✅ Toutes les commandes ont déjà une adresse !');
            return;
        }

        let updated = 0;
        let skipped = 0;

        for (const order of ordersWithoutAddress.rows) {
            // Récupérer l'adresse par défaut de l'utilisateur
            const addressResult = await client.query(`
        SELECT first_name, last_name, address, address_line_2, city, postal_code, country
        FROM shipping_addresses
        WHERE user_id = $1
        ORDER BY is_default DESC, created_at DESC
        LIMIT 1
      `, [order.user_id]);

            if (addressResult.rows.length === 0) {
                console.log(`⚠️  Commande ${order.id.slice(0, 8)}: Aucune adresse trouvée pour l'utilisateur`);
                skipped++;
                continue;
            }

            const address = addressResult.rows[0];

            // Mettre à jour la commande avec l'adresse
            await client.query(`
        UPDATE orders
        SET 
          first_name = $1,
          last_name = $2,
          address = $3,
          address_line_2 = $4,
          city = $5,
          postal_code = $6,
          country = $7
        WHERE id = $8
      `, [
                address.first_name,
                address.last_name,
                address.address,
                address.address_line_2,
                address.city,
                address.postal_code,
                address.country,
                order.id
            ]);

            console.log(`✅ Commande ${order.id.slice(0, 8)}: Adresse copiée (${address.city})`);
            updated++;
        }

        console.log(`\n📊 Résumé:`);
        console.log(`   ✅ ${updated} commandes mises à jour`);
        console.log(`   ⚠️  ${skipped} commandes ignorées (pas d'adresse disponible)`);

    } catch (error) {
        console.error('❌ Erreur:', error);
    } finally {
        await client.end();
    }
}

migrateOrderAddresses();
