-- ============================================
-- Migration: Ajout des colonnes pour la réinitialisation de mot de passe
-- ============================================
-- Exécuter ce script dans pgAdmin ou via psql
-- Commande: psql -U beaute -d beaute_suisse -f add_password_reset_columns.sql

-- Ajouter les colonnes si elles n'existent pas déjà
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS reset_password_token TEXT,
ADD COLUMN IF NOT EXISTS reset_password_expires TIMESTAMP;

-- Créer un index pour améliorer les performances de recherche par token
CREATE INDEX IF NOT EXISTS idx_users_reset_token ON users(reset_password_token);

-- Vérifier que les colonnes ont été ajoutées
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'users' 
AND column_name IN ('reset_password_token', 'reset_password_expires');
