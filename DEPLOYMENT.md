# Guide de Déploiement Docker Production

## Préparation des Secrets

Créez le dossier `secrets/` et les fichiers suivants:

```bash
mkdir secrets
```

### 1. JWT Secret
```bash
echo "votre_jwt_secret_32_caracteres_minimum" > secrets/jwt_secret.txt
```

### 2. Database Password
```bash
echo "votre_mot_de_passe_postgres_securise" > secrets/db_password.txt
```

### 3. Stripe Keys
```bash
echo "sk_live_VOTRE_CLE_SECRETE_STRIPE" > secrets/stripe_secret.txt
echo "pk_live_VOTRE_CLE_PUBLIQUE_STRIPE" > secrets/stripe_publishable.txt
```

### 4. Email Password (Gmail App Password)
```bash
echo "votre_mot_de_passe_application_gmail_16_caracteres" > secrets/email_password.txt
```

## Déploiement

### 1. Build et Démarrage
```bash
docker-compose -f docker-compose.prod.yml up -d --build
```

### 2. Vérifier les Logs
```bash
docker-compose -f docker-compose.prod.yml logs -f app
```

### 3. Vérifier la Santé
```bash
docker-compose -f docker-compose.prod.yml ps
```

## Mise à Jour

```bash
# Arrêter
docker-compose -f docker-compose.prod.yml down

# Rebuild
docker-compose -f docker-compose.prod.yml up -d --build
```

## Backup Base de Données

```bash
docker-compose -f docker-compose.prod.yml exec postgres pg_dump -U beaute beaute_suisse > backup.sql
```

## Restore Base de Données

```bash
cat backup.sql | docker-compose -f docker-compose.prod.yml exec -T postgres psql -U beaute beaute_suisse
```

## Variables à Modifier

Dans `docker-compose.prod.yml`, changez:
- `FRONTEND_URL`: Votre domaine de production
- `EMAIL_USER`: Votre email Gmail
- `SHIPPO_PRIVATE_KEY`: Si vous utilisez Shippo
