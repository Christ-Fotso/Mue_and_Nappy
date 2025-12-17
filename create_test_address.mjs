// Script pour créer une adresse de test pour marie.dubois@example.com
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

async function createTestAddress() {
    try {
        await client.connect();
        console.log('✅ Connecté à PostgreSQL');

        // Récupérer l'ID de Marie Dubois
        const userResult = await client.query(
            "SELECT id FROM users WHERE email = 'marie.dubois@example.com'"
        );

        if (userResult.rows.length === 0) {
            console.error('❌ Utilisateur marie.dubois@example.com non trouvé');
            return;
        }

        const userId = userResult.rows[0].id;
        console.log('👤 User ID:', userId);

        // Créer une adresse de test
        await client.query(`
      INSERT INTO shipping_addresses (
        user_id, label, first_name, last_name, address, address_line_2,
        city, postal_code, country, is_default
      ) VALUES (
        $1, 'Domicile', 'Marie', 'Dubois', '123 Rue de la Paix', 'Appartement 4B',
        'Genève', '1200', 'CH', true
      )
    `, [userId]);

        console.log('✅ Adresse de test créée avec succès !');

        // Vérifier
        const addressResult = await client.query(
            'SELECT * FROM shipping_addresses WHERE user_id = $1',
            [userId]
        );

        console.log('\n📍 Adresses de Marie Dubois:');
        addressResult.rows.forEach(addr => {
            console.log(`  - ${addr.label}: ${addr.address}, ${addr.postal_code} ${addr.city}`);
        });

    } catch (error) {
        console.error('❌ Erreur:', error);
    } finally {
        await client.end();
    }
}

createTestAddress();
