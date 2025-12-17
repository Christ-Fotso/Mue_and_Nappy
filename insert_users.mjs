// Script pour créer les utilisateurs avec le bon encodage
import pg from 'pg';
import bcrypt from 'bcryptjs';
const { Client } = pg;

const client = new Client({
    host: 'localhost',
    port: 5432,
    database: 'beaute_suisse',
    user: 'beaute',
    password: 'beaute_password',
    client_encoding: 'UTF8'
});

async function createUsers() {
    try {
        await client.connect();
        console.log('✅ Connecté à PostgreSQL');

        // Supprimer les utilisateurs existants
        await client.query('DELETE FROM users');
        console.log('🗑️  Utilisateurs existants supprimés');

        // Hash des mots de passe
        const adminPassword = await bcrypt.hash('admin123', 12);
        const clientPassword = await bcrypt.hash('client123', 12);

        // Créer les utilisateurs
        const users = [
            {
                email: 'fotsoarole@yahoo.com',
                password: adminPassword,
                name: 'Arole Fotso',
                role: 'ADMIN'
            },
            {
                email: 'marie.dubois@example.com',
                password: clientPassword,
                name: 'Marie Dubois',
                role: 'USER'
            },
            {
                email: 'sophie.martin@example.com',
                password: clientPassword,
                name: 'Sophie Martin',
                role: 'USER'
            },
            {
                email: 'jean.dupont@example.com',
                password: clientPassword,
                name: 'Jean Dupont',
                role: 'USER'
            }
        ];

        for (const user of users) {
            await client.query(`
        INSERT INTO users (email, password, name, role)
        VALUES ($1, $2, $3, $4)
      `, [user.email, user.password, user.name, user.role]);
            console.log(`✅ Utilisateur créé: ${user.email} (${user.role})`);
        }

        console.log('\n🎉 Tous les utilisateurs ont été créés avec succès !');

        // Vérifier
        const result = await client.query('SELECT email, name, role FROM users ORDER BY role DESC');
        console.log('\n📊 Utilisateurs en base:');
        result.rows.forEach(row => {
            console.log(`  - ${row.email} (${row.name}) - ${row.role}`);
        });

        console.log('\n🔑 Identifiants de connexion:');
        console.log('  Admin: fotsoarole@yahoo.com / admin123');
        console.log('  Client: marie.dubois@example.com / client123');

    } catch (error) {
        console.error('❌ Erreur:', error);
    } finally {
        await client.end();
    }
}

createUsers();
