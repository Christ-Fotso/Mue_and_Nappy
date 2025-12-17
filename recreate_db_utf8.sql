-- Solution définitive pour le problème d'encodage UTF-8
-- Étape 1: Recréer la base de données avec le bon encodage

-- Se connecter à postgres
-- psql -U postgres

-- Terminer toutes les connexions à la base
SELECT pg_terminate_backend(pid) 
FROM pg_stat_activity 
WHERE datname = 'beaute_suisse' AND pid <> pg_backend_pid();

-- Supprimer l'ancienne base
DROP DATABASE IF EXISTS beaute_suisse;

-- Recréer avec UTF-8
CREATE DATABASE beaute_suisse
  WITH 
  ENCODING = 'UTF8'
  LC_COLLATE = 'French_France.1252'
  LC_CTYPE = 'French_France.1252'
  TEMPLATE = template0;

-- Donner les droits à l'utilisateur beaute
GRANT ALL PRIVILEGES ON DATABASE beaute_suisse TO beaute;

-- Se connecter à la nouvelle base
\c beaute_suisse

-- Donner tous les droits sur le schéma public
GRANT ALL ON SCHEMA public TO beaute;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO beaute;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO beaute;
