# Guide de déploiement – Müe

Déploiement via **Docker Hub** sur n'importe quel VPS Linux.  
Ce workflow te permet de migrer de VPS A à VPS B en quelques minutes sans perdre aucune donnée.

---

## Vue d'ensemble

```
[Ton PC]                     [Docker Hub]                [VPS]
  │                               │                        │
  ├─ docker build ──────────────► │                        │
  ├─ docker push ───────────────► │                        │
  │                               │                        │
  │                               │◄─── docker pull ───────┤
  │                               │                        ├─ docker-compose up
  │                               │                        └─ Serveur en ligne ✅
```

---

## Prérequis

- Docker & Docker Compose installés sur ton PC (build) et sur chaque VPS (run)
- Un compte [Docker Hub](https://hub.docker.com) — gratuit
- Une base de données PostgreSQL externe (ex: **Neon** – recommandé pour la portabilité)

---

## 1. Préparer les secrets

Remplis les fichiers dans le dossier `secrets/` :

```
secrets/
├── jwt_secret.txt          ← clé aléatoire 64+ caractères
├── stripe_secret.txt       ← sk_live_...
├── stripe_publishable.txt  ← pk_live_...
├── db_password.txt         ← mot de passe PostgreSQL
└── email_password.txt      ← mot de passe d'application Gmail (optionnel)
```

> **⚠️ Sécurité :** Ne commite jamais ces fichiers. Le `.gitignore` les exclut déjà.

---

## 2. Build et Push vers Docker Hub

```bash
# Se connecter à Docker Hub
docker login

# Construire l'image de production
# Remplace <username> par ton identifiant Docker Hub
docker build -t <username>/mue-and-nappy:prod .

# Taguer avec un numéro de version (recommandé)
docker tag <username>/mue-and-nappy:prod <username>/mue-and-nappy:v1.0.0

# Pousser vers Docker Hub
docker push <username>/mue-and-nappy:prod
docker push <username>/mue-and-nappy:v1.0.0
```

---

## 3. Déployer sur un VPS

### Fichiers à transférer sur le VPS

Tu n'as besoin de copier que deux choses :

```bash
# Depuis ton PC, transférer via scp
scp docker-compose.prod.yml user@VPS_IP:/app/
scp -r secrets/ user@VPS_IP:/app/secrets/
```

### Modifier docker-compose.prod.yml sur le VPS

Remplace la section `build` par une référence à l'image Docker Hub :

```yaml
# Avant (build local) :
app:
  build:
    context: .

# Après (image Docker Hub) :
app:
  image: <username>/mue-and-nappy:prod
```

### Lancer les conteneurs

```bash
# Se connecter au VPS
ssh user@VPS_IP

# Aller dans le dossier du projet
cd /app

# Télécharger l'image et lancer
docker-compose -f docker-compose.prod.yml up -d

# Vérifier les logs
docker-compose -f docker-compose.prod.yml logs -f app
```

### Exécuter les migrations de base de données

À la première installation (ou après une mise à jour du schéma) :

```bash
docker exec -it mue_and_nappy-app-1 npm run db:push
```

---

## 4. Migrer de VPS A vers VPS B

### Option A – Base de données Cloud (Neon) — Recommandé ✅

Si tu utilises Neon (ou toute BDD cloud externe), **aucune action n'est nécessaire**.  
Les deux VPS pointent vers la même `DATABASE_URL`. Les données sont toujours synchronisées.

1. Sur VPS B : transfère `docker-compose.prod.yml` et `secrets/`.
2. Lance les conteneurs sur VPS B.
3. Pointe ton nom de domaine vers l'IP du VPS B.
4. Coupe les conteneurs sur VPS A.

### Option B – Base de données locale (dans Docker)

Si ta BDD tourne dans le conteneur Docker (auto-hébergé) :

```bash
# Sur VPS A — Exporter toutes les données
docker exec -t mue_and_nappy-postgres-1 pg_dumpall -c -U beaute > dump_$(date +%Y%m%d).sql

# Transférer le dump vers VPS B
scp dump_*.sql user@VPS_B_IP:/app/

# Sur VPS B — Importer les données (après docker-compose up)
cat dump_*.sql | docker exec -i mue_and_nappy-postgres-1 psql -U beaute

# Vérifier que les données sont présentes
docker exec -it mue_and_nappy-postgres-1 psql -U beaute -c "\dt"
```

---

## 5. Mettre à jour l'application

```bash
# Sur ton PC : rebuild et push une nouvelle version
docker build -t <username>/mue-and-nappy:prod .
docker push <username>/mue-and-nappy:prod

# Sur le VPS : télécharger et relancer
docker-compose -f docker-compose.prod.yml pull
docker-compose -f docker-compose.prod.yml up -d
```

---

## 6. Commandes utiles

```bash
# Voir l'état des conteneurs
docker-compose -f docker-compose.prod.yml ps

# Voir les logs en temps réel
docker-compose -f docker-compose.prod.yml logs -f app

# Redémarrer l'application
docker-compose -f docker-compose.prod.yml restart app

# Arrêter tous les conteneurs
docker-compose -f docker-compose.prod.yml down

# Arrêter ET supprimer les volumes (⚠️ supprime les données locales)
docker-compose -f docker-compose.prod.yml down -v
```

---

## 7. Configuration DNS et reverse proxy (Nginx)

Pour accéder à l'application via un nom de domaine avec HTTPS, installe **Nginx** et **Certbot** sur ton VPS :

```bash
# Installer Nginx et Certbot
sudo apt install nginx certbot python3-certbot-nginx

# Configurer le virtual host
sudo nano /etc/nginx/sites-available/mue

# Contenu du virtual host
server {
    server_name votre-domaine.com www.votre-domaine.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Activer et recharger
sudo ln -s /etc/nginx/sites-available/mue /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# Générer le certificat SSL
sudo certbot --nginx -d votre-domaine.com -d www.votre-domaine.com
```

---

## Checklist de mise en production

- [ ] Secrets remplis dans `secrets/`
- [ ] `DATABASE_URL` configuré (Neon ou Postgres local)
- [ ] Image buildée et poussée sur Docker Hub
- [ ] `docker-compose.prod.yml` mis à jour avec le nom de l'image Docker Hub
- [ ] Conteneurs démarrés sur le VPS (`docker-compose up -d`)
- [ ] Migrations exécutées (`npm run db:push`)
- [ ] Nginx configuré avec HTTPS
- [ ] `ALLOWED_HOSTS` mis à jour avec le nom de domaine
- [ ] `FRONTEND_URL` mis à jour avec le nom de domaine
