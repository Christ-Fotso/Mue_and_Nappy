-- Mise à jour du mot de passe admin avec un mot de passe sécurisé
-- Hash bcrypt (12 rounds) du mot de passe: Bty$2025!Sec@Adm#9xZ

UPDATE users 
SET password = '$2a$12$vHxZ9K0mL3nO5pQ7rS8tTu.qQgz0gqAWTSzdj23HonPyYzWaw3K0q'
WHERE email = 'fotsoarole@yahoo.com';

-- Vérifier la mise à jour
SELECT 
  email as "Email",
  name as "Nom",
  role as "Rôle",
  created_at as "Créé le"
FROM users
WHERE email = 'fotsoarole@yahoo.com';
