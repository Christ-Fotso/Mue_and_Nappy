-- Script pour peupler la base de données Render
-- Exécutez ce script dans le Shell Render ou via psql

-- 1. Créer un utilisateur admin
INSERT INTO users (id, email, password, name, role, created_at)
VALUES (
  gen_random_uuid(),
  'admin@muenappy.com',
  '$2a$10$YourHashedPasswordHere', -- Mot de passe: admin123 (à hasher)
  'Admin Müe & Nappy',
  'ADMIN',
  NOW()
) ON CONFLICT (email) DO NOTHING;

-- 2. Créer un utilisateur test
INSERT INTO users (id, email, password, name, role, created_at)
VALUES (
  gen_random_uuid(),
  'test@example.com',
  '$2a$10$YourHashedPasswordHere', -- Mot de passe: test123 (à hasher)
  'Test User',
  'USER',
  NOW()
) ON CONFLICT (email) DO NOTHING;

-- 3. Créer une marque
INSERT INTO brands (id, name, description, created_at)
VALUES (
  gen_random_uuid(),
  'Müe & Nappy',
  'Produits naturels pour bébés',
  NOW()
) ON CONFLICT (name) DO NOTHING;

-- 4. Créer des produits (en utilisant l'ID de la marque)
WITH brand AS (
  SELECT id FROM brands WHERE name = 'Müe & Nappy' LIMIT 1
)
INSERT INTO products (
  id, brand_id, 
  title_fr, title_de, title_en,
  description_fr, description_de, description_en,
  price, discount_percentage, quantity_in_stock,
  image_url_1, image_url_2,
  alt_text_fr, alt_text_de, alt_text_en,
  created_at
)
SELECT 
  gen_random_uuid(),
  brand.id,
  'Crème Hydratante Bébé',
  'Baby Feuchtigkeitscreme',
  'Baby Moisturizing Cream',
  'Crème douce et naturelle pour la peau délicate de bébé',
  'Sanfte und natürliche Creme für die empfindliche Babyhaut',
  'Gentle and natural cream for baby''s delicate skin',
  29.90,
  0,
  50,
  '/images/1a.jpg',
  '/images/1b.jpg',
  'Crème hydratante pour bébé',
  'Feuchtigkeitscreme für Babys',
  'Baby moisturizing cream',
  NOW()
FROM brand
ON CONFLICT DO NOTHING;

-- Ajouter plus de produits
WITH brand AS (
  SELECT id FROM brands WHERE name = 'Müe & Nappy' LIMIT 1
)
INSERT INTO products (
  id, brand_id,
  title_fr, title_de, title_en,
  description_fr, description_de, description_en,
  price, discount_percentage, quantity_in_stock,
  image_url_1, image_url_2,
  alt_text_fr, alt_text_de, alt_text_en,
  created_at
)
SELECT 
  gen_random_uuid(),
  brand.id,
  'Huile de Massage Bébé',
  'Baby Massageöl',
  'Baby Massage Oil',
  'Huile naturelle pour masser et détendre bébé',
  'Natürliches Öl zum Massieren und Entspannen des Babys',
  'Natural oil to massage and relax baby',
  24.90,
  10,
  30,
  '/images/2a.jpg',
  '/images/2b.jpg',
  'Huile de massage',
  'Massageöl',
  'Massage oil',
  NOW()
FROM brand
ON CONFLICT DO NOTHING;

-- Vérifier les données insérées
SELECT 'Users:', COUNT(*) FROM users;
SELECT 'Brands:', COUNT(*) FROM brands;
SELECT 'Products:', COUNT(*) FROM products;
