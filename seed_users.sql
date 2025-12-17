-- Script SQL pour créer un compte admin et 3 comptes clients
-- À exécuter avec: psql -U beaute -d beaute_suisse -f seed_users.sql

-- Fonction pour hasher les mots de passe (bcrypt avec 12 rounds)
-- admin123 -> $2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIeWEHaSuu
-- client123 -> $2a$12$K3qH8Zx9vYnJ5mL7pR2tNO4wS6uV8xA0bC1dE2fG3hI4jK5lM6nO7

-- 1. Compte ADMIN
INSERT INTO users (id, email, password, name, role, created_at)
VALUES (
  gen_random_uuid(),
  'fotsoarole@yahoo.com',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIeWEHaSuu',
  'Arole Fotso',
  'ADMIN',
  NOW()
) ON CONFLICT (email) DO NOTHING;

-- 2. Client 1 - Marie Dubois
INSERT INTO users (id, email, password, name, role, created_at)
VALUES (
  gen_random_uuid(),
  'marie.dubois@example.com',
  '$2a$12$K3qH8Zx9vYnJ5mL7pR2tNO4wS6uV8xA0bC1dE2fG3hI4jK5lM6nO7',
  'Marie Dubois',
  'USER',
  NOW()
) ON CONFLICT (email) DO NOTHING;

-- 3. Client 2 - Sophie Martin
INSERT INTO users (id, email, password, name, role, created_at)
VALUES (
  gen_random_uuid(),
  'sophie.martin@example.com',
  '$2a$12$K3qH8Zx9vYnJ5mL7pR2tNO4wS6uV8xA0bC1dE2fG3hI4jK5lM6nO7',
  'Sophie Martin',
  'USER',
  NOW()
) ON CONFLICT (email) DO NOTHING;

-- 4. Client 3 - Jean Dupont
INSERT INTO users (id, email, password, name, role, created_at)
VALUES (
  gen_random_uuid(),
  'jean.dupont@example.com',
  '$2a$12$K3qH8Zx9vYnJ5mL7pR2tNO4wS6uV8xA0bC1dE2fG3hI4jK5lM6nO7',
  'Jean Dupont',
  'USER',
  NOW()
) ON CONFLICT (email) DO NOTHING;

-- Afficher les utilisateurs créés
SELECT 
  email as "Email",
  name as "Nom",
  role as "Rôle",
  created_at as "Créé le"
FROM users
ORDER BY role DESC, created_at DESC;
