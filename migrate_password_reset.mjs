import pkg from 'pg';
const { Client } = pkg;

async function addPasswordResetColumns() {
    const client = new Client({
        host: 'localhost',
        port: 5432,
        database: 'beaute_suisse',
        user: 'beaute',
        password: process.env.POSTGRES_PASSWORD || 'votre_mot_de_passe',
    });

    try {
        await client.connect();
        console.log('✅ Connected to database');

        // Ajouter les colonnes
        await client.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS reset_password_token TEXT,
      ADD COLUMN IF NOT EXISTS reset_password_expires TIMESTAMP;
    `);
        console.log('✅ Columns added successfully');

        // Créer l'index
        await client.query(`
      CREATE INDEX IF NOT EXISTS idx_users_reset_token ON users(reset_password_token);
    `);
        console.log('✅ Index created successfully');

        await client.end();
        console.log('✅ Migration completed!');
    } catch (error) {
        console.error('❌ Error:', error);
        await client.end();
        process.exit(1);
    }
}

addPasswordResetColumns();
