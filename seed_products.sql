-- Script SQL pour créer des produits de test avec images
-- À exécuter avec: psql -U beaute -d beaute_suisse -f seed_products.sql

-- Créer une marque
INSERT INTO brands (id, name, description) VALUES 
('550e8400-e29b-41d4-a716-446655440000', 'Luxury Beauty', 'Marque de cosmétiques de luxe')
ON CONFLICT (id) DO NOTHING;

-- Créer des produits avec 2 images chacun
INSERT INTO products (
  id, brand_id, 
  title_fr, title_de, title_en,
  description_fr, description_de, description_en,
  price, discount_percentage, quantity_in_stock,
  image_url_1, image_url_2,
  alt_text_fr, alt_text_de, alt_text_en,
  average_rating, review_count, order_count
) VALUES 
-- Produit 1: Sérum Anti-Âge
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440000',
  'Sérum Anti-Âge Premium',
  'Premium Anti-Aging Serum',
  'Premium Anti-Aging Serum',
  'Sérum révolutionnaire qui réduit visiblement les rides et raffermit la peau. Formule enrichie en acide hyaluronique et vitamine C.',
  'Revolutionäres Serum, das Falten sichtbar reduziert und die Haut strafft. Formel angereichert mit Hyaluronsäure und Vitamin C.',
  'Revolutionary serum that visibly reduces wrinkles and firms the skin. Formula enriched with hyaluronic acid and vitamin C.',
  89.90, 0, 50,
  'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80',
  'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80',
  'Sérum anti-âge premium dans un flacon élégant',
  'Premium Anti-Aging Serum in eleganter Flasche',
  'Premium anti-aging serum in elegant bottle',
  4.5, 12, 45
),

-- Produit 2: Crème Hydratante
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440000',
  'Crème Hydratante Intense',
  'Intensive Feuchtigkeitscreme',
  'Intense Moisturizing Cream',
  'Crème hydratante luxueuse qui nourrit en profondeur et protège votre peau toute la journée. Texture légère et non grasse.',
  'Luxuriöse Feuchtigkeitscreme, die tief nährt und Ihre Haut den ganzen Tag schützt. Leichte, nicht fettende Textur.',
  'Luxurious moisturizing cream that deeply nourishes and protects your skin all day. Light, non-greasy texture.',
  65.00, 10, 75,
  'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&q=80',
  'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=800&q=80',
  'Pot de crème hydratante luxueuse',
  'Tiegel mit luxuriöser Feuchtigkeitscreme',
  'Jar of luxurious moisturizing cream',
  4.8, 28, 92
),

-- Produit 3: Masque Purifiant
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440000',
  'Masque Purifiant au Charbon',
  'Reinigungsmaske mit Aktivkohle',
  'Purifying Charcoal Mask',
  'Masque détoxifiant au charbon actif qui élimine les impuretés et resserre les pores. Résultats visibles dès la première utilisation.',
  'Entgiftende Maske mit Aktivkohle, die Unreinheiten beseitigt und Poren verfeinert. Sichtbare Ergebnisse ab der ersten Anwendung.',
  'Detoxifying activated charcoal mask that removes impurities and tightens pores. Visible results from first use.',
  45.00, 15, 100,
  'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800&q=80',
  'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80',
  'Tube de masque purifiant au charbon',
  'Tube mit reinigender Aktivkohlemaske',
  'Tube of purifying charcoal mask',
  4.3, 18, 67
),

-- Produit 4: Huile Visage
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440000',
  'Huile Visage Régénérante',
  'Regenerierendes Gesichtsöl',
  'Regenerating Face Oil',
  'Huile précieuse aux extraits botaniques qui régénère et illumine la peau. Parfaite pour tous les types de peau.',
  'Kostbares Öl mit botanischen Extrakten, das die Haut regeneriert und zum Strahlen bringt. Perfekt für alle Hauttypen.',
  'Precious oil with botanical extracts that regenerates and illuminates the skin. Perfect for all skin types.',
  79.00, 0, 60,
  'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800&q=80',
  'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=800&q=80',
  'Flacon d''huile visage régénérante',
  'Flasche mit regenerierendem Gesichtsöl',
  'Bottle of regenerating face oil',
  4.7, 22, 58
),

-- Produit 5: Contour des Yeux
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440000',
  'Contour des Yeux Anti-Cernes',
  'Augencreme gegen Augenringe',
  'Anti-Dark Circle Eye Contour',
  'Soin ciblé qui réduit les cernes et poches sous les yeux. Formule légère à absorption rapide avec caféine et peptides.',
  'Gezielte Pflege, die Augenringe und Tränensäcke reduziert. Leichte Formel mit schneller Absorption mit Koffein und Peptiden.',
  'Targeted care that reduces dark circles and bags under the eyes. Light formula with fast absorption with caffeine and peptides.',
  55.00, 20, 85,
  'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80',
  'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&q=80',
  'Tube de contour des yeux anti-cernes',
  'Tube mit Augencreme gegen Augenringe',
  'Tube of anti-dark circle eye contour',
  4.6, 35, 103
),

-- Produit 6: Nettoyant Visage
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440000',
  'Gel Nettoyant Doux',
  'Sanftes Reinigungsgel',
  'Gentle Cleansing Gel',
  'Gel nettoyant doux qui purifie sans dessécher. Convient aux peaux sensibles. pH équilibré.',
  'Sanftes Reinigungsgel, das reinigt ohne auszutrocknen. Geeignet für empfindliche Haut. Ausgewogener pH-Wert.',
  'Gentle cleansing gel that purifies without drying. Suitable for sensitive skin. Balanced pH.',
  35.00, 0, 120,
  'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80',
  'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800&q=80',
  'Flacon de gel nettoyant doux',
  'Flasche mit sanftem Reinigungsgel',
  'Bottle of gentle cleansing gel',
  4.4, 41, 156
);

-- Afficher le résultat
SELECT 
  title_fr as "Produit",
  price as "Prix (CHF)",
  quantity_in_stock as "Stock",
  average_rating as "Note",
  review_count as "Avis"
FROM products
ORDER BY created_at DESC
LIMIT 10;
