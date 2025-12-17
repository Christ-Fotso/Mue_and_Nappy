import pg from 'pg';
import bcrypt from 'bcryptjs';

const { Client } = pg;

// IMPORTANT: Remplacez cette URL par votre External Database URL depuis Render
const DATABASE_URL = process.env.DATABASE_URL || "postgresql://user:password@host:5432/database";

async function seedRenderDatabase() {
    console.log('🌱 Connexion à la base de données Render...');

    const client = new Client({
        connectionString: DATABASE_URL,
        ssl: {
            rejectUnauthorized: false // Nécessaire pour Render
        }
    });

    try {
        await client.connect();
        console.log('✅ Connecté à la base de données Render');

        // 1. Créer un utilisateur admin
        console.log('\n👤 Création de l\'utilisateur admin...');
        const adminPassword = await bcrypt.hash('admin123', 10);

        await client.query(`
      INSERT INTO users (id, email, password, name, role, created_at)
      VALUES (
        gen_random_uuid(),
        'admin@muenappy.com',
        $1,
        'Admin Müe & Nappy',
        'ADMIN',
        NOW()
      )
      ON CONFLICT (email) DO NOTHING
    `, [adminPassword]);
        console.log('✅ Admin créé: admin@muenappy.com / admin123');

        // 2. Créer un utilisateur test
        console.log('\n👤 Création d\'un utilisateur test...');
        const testPassword = await bcrypt.hash('test123', 10);

        await client.query(`
      INSERT INTO users (id, email, password, name, role, created_at)
      VALUES (
        gen_random_uuid(),
        'test@example.com',
        $1,
        'Test User',
        'USER',
        NOW()
      )
      ON CONFLICT (email) DO NOTHING
    `, [testPassword]);
        console.log('✅ Utilisateur test créé: test@example.com / test123');

        // 3. Créer une marque
        console.log('\n🏷️  Création de la marque...');
        await client.query(`
      INSERT INTO brands (id, name, description, created_at)
      VALUES (
        gen_random_uuid(),
        'Müe & Nappy',
        'Produits naturels et bio pour bébés',
        NOW()
      )
      ON CONFLICT (name) DO NOTHING
    `);
        console.log('✅ Marque "Müe & Nappy" créée');

        // 4. Récupérer l'ID de la marque
        const brandResult = await client.query(`
      SELECT id FROM brands WHERE name = 'Müe & Nappy' LIMIT 1
    `);
        const brandId = brandResult.rows[0]?.id;

        if (!brandId) {
            throw new Error('Impossible de récupérer l\'ID de la marque');
        }

        // 5. Créer des produits
        console.log('\n📦 Création des produits...');

        const products = [
            {
                titleFr: 'Crème Hydratante Bébé',
                titleDe: 'Baby Feuchtigkeitscreme',
                titleEn: 'Baby Moisturizing Cream',
                descFr: 'Crème douce et naturelle pour la peau délicate de bébé. Formule hypoallergénique.',
                descDe: 'Sanfte und natürliche Creme für die empfindliche Babyhaut. Hypoallergene Formel.',
                descEn: 'Gentle and natural cream for baby\'s delicate skin. Hypoallergenic formula.',
                price: 29.90,
                stock: 50
            },
            {
                titleFr: 'Huile de Massage Bébé',
                titleDe: 'Baby Massageöl',
                titleEn: 'Baby Massage Oil',
                descFr: 'Huile naturelle pour masser et détendre bébé. 100% bio.',
                descDe: 'Natürliches Öl zum Massieren und Entspannen des Babys. 100% bio.',
                descEn: 'Natural oil to massage and relax baby. 100% organic.',
                price: 24.90,
                stock: 30
            },
            {
                titleFr: 'Savon Doux Bébé',
                titleDe: 'Sanfte Babyseife',
                titleEn: 'Gentle Baby Soap',
                descFr: 'Savon surgras sans parfum pour le bain de bébé.',
                descDe: 'Überfettete Seife ohne Duft für das Babybad.',
                descEn: 'Superfatted soap without fragrance for baby\'s bath.',
                price: 12.90,
                stock: 100
            }
        ];

        for (let i = 0; i < products.length; i++) {
            const p = products[i];
            await client.query(`
        INSERT INTO products (
          id, brand_id,
          title_fr, title_de, title_en,
          description_fr, description_de, description_en,
          price, discount_percentage, quantity_in_stock,
          image_url_1, image_url_2,
          alt_text_fr, alt_text_de, alt_text_en,
          created_at
        )
        VALUES (
          gen_random_uuid(),
          $1,
          $2, $3, $4,
          $5, $6, $7,
          $8, 0, $9,
          $10, $11,
          $12, $13, $14,
          NOW()
        )
      `, [
                brandId,
                p.titleFr, p.titleDe, p.titleEn,
                p.descFr, p.descDe, p.descEn,
                p.price, p.stock,
                `/images/${i + 1}a.jpg`, `/images/${i + 1}b.jpg`,
                p.titleFr, p.titleDe, p.titleEn
            ]);
            console.log(`✅ Produit ${i + 1}/3 créé: ${p.titleFr}`);
        }

        // 6. Vérifier les données
        console.log('\n📊 Vérification des données...');
        const stats = await client.query(`
      SELECT 
        (SELECT COUNT(*) FROM users) as users,
        (SELECT COUNT(*) FROM brands) as brands,
        (SELECT COUNT(*) FROM products) as products
    `);

        console.log('\n✅ Base de données peuplée avec succès !');
        console.log('📊 Statistiques:');
        console.log(`   - Utilisateurs: ${stats.rows[0].users}`);
        console.log(`   - Marques: ${stats.rows[0].brands}`);
        console.log(`   - Produits: ${stats.rows[0].products}`);

        console.log('\n🔐 Identifiants admin:');
        console.log('   Email: admin@muenappy.com');
        console.log('   Mot de passe: admin123');

        console.log('\n🌐 Testez votre app: https://mue-and-nappy.onrender.com');

    } catch (error) {
        console.error('❌ Erreur:', error);
        throw error;
    } finally {
        await client.end();
        console.log('\n👋 Déconnexion de la base de données');
    }
}

// Exécuter le script
seedRenderDatabase()
    .then(() => {
        console.log('\n✨ Terminé !');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n💥 Échec:', error.message);
        process.exit(1);
    });
