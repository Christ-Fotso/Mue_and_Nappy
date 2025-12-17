// Script Node.js pour insérer les produits avec le bon encodage UTF-8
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

async function insertProducts() {
    try {
        await client.connect();
        console.log('✅ Connecté à PostgreSQL');

        // Supprimer les produits existants
        await client.query('DELETE FROM products');
        console.log('🗑️  Produits existants supprimés');

        // Récupérer l'ID de la marque
        const brandResult = await client.query('SELECT id FROM brands LIMIT 1');
        const brandId = brandResult.rows[0]?.id;

        if (!brandId) {
            console.error('❌ Aucune marque trouvée. Créez d\'abord une marque.');
            return;
        }

        // Insérer les produits
        const products = [
            {
                titleFr: 'Sérum Anti-Âge Premium',
                titleDe: 'Premium Anti-Aging Serum',
                titleEn: 'Premium Anti-Aging Serum',
                descriptionFr: 'Sérum révolutionnaire qui réduit visiblement les rides et raffermit la peau. Formule enrichie en acide hyaluronique et vitamine C.',
                descriptionDe: 'Revolutionäres Serum, das Falten sichtbar reduziert und die Haut strafft. Formel angereichert mit Hyaluronsäure und Vitamin C.',
                descriptionEn: 'Revolutionary serum that visibly reduces wrinkles and firms the skin. Formula enriched with hyaluronic acid and vitamin C.',
                price: 89.90,
                discount: 0,
                stock: 50,
                img1: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80',
                img2: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80',
                altFr: 'Sérum anti-âge premium dans un flacon élégant',
                altDe: 'Premium Anti-Aging Serum in eleganter Flasche',
                altEn: 'Premium anti-aging serum in elegant bottle',
                rating: 4.5,
                reviews: 12,
                orders: 45
            },
            {
                titleFr: 'Crème Hydratante Intense',
                titleDe: 'Intensive Feuchtigkeitscreme',
                titleEn: 'Intense Moisturizing Cream',
                descriptionFr: 'Crème hydratante luxueuse qui nourrit en profondeur et protège votre peau toute la journée. Texture légère et non grasse.',
                descriptionDe: 'Luxuriöse Feuchtigkeitscreme, die tief nährt und Ihre Haut den ganzen Tag schützt. Leichte, nicht fettende Textur.',
                descriptionEn: 'Luxurious moisturizing cream that deeply nourishes and protects your skin all day. Light, non-greasy texture.',
                price: 65.00,
                discount: 10,
                stock: 75,
                img1: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&q=80',
                img2: 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=800&q=80',
                altFr: 'Pot de crème hydratante luxueuse',
                altDe: 'Tiegel mit luxuriöser Feuchtigkeitscreme',
                altEn: 'Jar of luxurious moisturizing cream',
                rating: 4.8,
                reviews: 28,
                orders: 92
            },
            {
                titleFr: 'Masque Purifiant au Charbon',
                titleDe: 'Reinigungsmaske mit Aktivkohle',
                titleEn: 'Purifying Charcoal Mask',
                descriptionFr: 'Masque détoxifiant au charbon actif qui élimine les impuretés et resserre les pores. Résultats visibles dès la première utilisation.',
                descriptionDe: 'Entgiftende Maske mit Aktivkohle, die Unreinheiten beseitigt und Poren verfeinert. Sichtbare Ergebnisse ab der ersten Anwendung.',
                descriptionEn: 'Detoxifying activated charcoal mask that removes impurities and tightens pores. Visible results from first use.',
                price: 45.00,
                discount: 15,
                stock: 100,
                img1: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800&q=80',
                img2: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80',
                altFr: 'Tube de masque purifiant au charbon',
                altDe: 'Tube mit reinigender Aktivkohlemaske',
                altEn: 'Tube of purifying charcoal mask',
                rating: 4.3,
                reviews: 18,
                orders: 67
            },
            {
                titleFr: 'Huile Visage Régénérante',
                titleDe: 'Regenerierendes Gesichtsöl',
                titleEn: 'Regenerating Face Oil',
                descriptionFr: 'Huile précieuse aux extraits botaniques qui régénère et illumine la peau. Parfaite pour tous les types de peau.',
                descriptionDe: 'Kostbares Öl mit botanischen Extrakten, das die Haut regeneriert und zum Strahlen bringt. Perfekt für alle Hauttypen.',
                descriptionEn: 'Precious oil with botanical extracts that regenerates and illuminates the skin. Perfect for all skin types.',
                price: 79.00,
                discount: 0,
                stock: 60,
                img1: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800&q=80',
                img2: 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=800&q=80',
                altFr: 'Flacon d\'huile visage régénérante',
                altDe: 'Flasche mit regenerierendem Gesichtsöl',
                altEn: 'Bottle of regenerating face oil',
                rating: 4.7,
                reviews: 22,
                orders: 58
            },
            {
                titleFr: 'Contour des Yeux Anti-Cernes',
                titleDe: 'Augencreme gegen Augenringe',
                titleEn: 'Anti-Dark Circle Eye Contour',
                descriptionFr: 'Soin ciblé qui réduit les cernes et poches sous les yeux. Formule légère à absorption rapide avec caféine et peptides.',
                descriptionDe: 'Gezielte Pflege, die Augenringe und Tränensäcke reduziert. Leichte Formel mit schneller Absorption mit Koffein und Peptiden.',
                descriptionEn: 'Targeted care that reduces dark circles and bags under the eyes. Light formula with fast absorption with caffeine and peptides.',
                price: 55.00,
                discount: 20,
                stock: 85,
                img1: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80',
                img2: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&q=80',
                altFr: 'Tube de contour des yeux anti-cernes',
                altDe: 'Tube mit Augencreme gegen Augenringe',
                altEn: 'Tube of anti-dark circle eye contour',
                rating: 4.6,
                reviews: 35,
                orders: 103
            },
            {
                titleFr: 'Gel Nettoyant Doux',
                titleDe: 'Sanftes Reinigungsgel',
                titleEn: 'Gentle Cleansing Gel',
                descriptionFr: 'Gel nettoyant doux qui purifie sans dessécher. Convient aux peaux sensibles. pH équilibré.',
                descriptionDe: 'Sanftes Reinigungsgel, das reinigt ohne auszutrocknen. Geeignet für empfindliche Haut. Ausgewogener pH-Wert.',
                descriptionEn: 'Gentle cleansing gel that purifies without drying. Suitable for sensitive skin. Balanced pH.',
                price: 35.00,
                discount: 0,
                stock: 120,
                img1: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80',
                img2: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800&q=80',
                altFr: 'Flacon de gel nettoyant doux',
                altDe: 'Flasche mit sanftem Reinigungsgel',
                altEn: 'Bottle of gentle cleansing gel',
                rating: 4.4,
                reviews: 41,
                orders: 156
            }
        ];

        for (const product of products) {
            await client.query(`
        INSERT INTO products (
          brand_id, title_fr, title_de, title_en,
          description_fr, description_de, description_en,
          price, discount_percentage, quantity_in_stock,
          image_url_1, image_url_2,
          alt_text_fr, alt_text_de, alt_text_en,
          average_rating, review_count, order_count
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
      `, [
                brandId, product.titleFr, product.titleDe, product.titleEn,
                product.descriptionFr, product.descriptionDe, product.descriptionEn,
                product.price, product.discount, product.stock,
                product.img1, product.img2,
                product.altFr, product.altDe, product.altEn,
                product.rating, product.reviews, product.orders
            ]);
            console.log(`✅ Produit créé: ${product.titleFr}`);
        }

        console.log('\n🎉 Tous les produits ont été créés avec succès !');

        // Vérifier
        const result = await client.query('SELECT title_fr, price FROM products');
        console.log('\n📊 Produits en base:');
        result.rows.forEach(row => {
            console.log(`  - ${row.title_fr}: CHF ${row.price}`);
        });

    } catch (error) {
        console.error('❌ Erreur:', error);
    } finally {
        await client.end();
    }
}

insertProducts();
