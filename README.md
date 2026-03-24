# Müe – Boutique en ligne

Plateforme e-commerce full-stack dédiée à la vente de produits cosmétiques haut de gamme.  
Architecture **Node.js / Express** côté serveur + **React / Vite** côté client, entièrement conteneurisée avec **Docker**.

---

## ✨ Fonctionnalités

| Domaine | Fonctionnalités |
|---|---|
| **Authentification** | Inscription, connexion JWT, réinitialisation de mot de passe |
| **Produits** | Catalogue, recherche, filtres par catégorie et marque |
| **Panier & Paiement** | Panier persistant, paiement sécurisé **Stripe**, multi-devises (CHF, EUR, USD, GBP) |
| **Commandes** | Historique, suivi de statut, confirmation par e-mail |
| **Livraison** | Calcul de frais en temps réel via **Shippo** |
| **Avis** | Notation et commentaires par produit |
| **Admin** | Dashboard stats, gestion produits / marques / commandes / codes promo |
| **Sécurité** | Helmet, Rate Limiting, HPP, validation Zod, anti-price-tampering |

---

## 🛠 Stack technique

- **Backend** : Node.js · Express · TypeScript · Drizzle ORM · PostgreSQL (Neon)
- **Frontend** : React 18 · Vite · TailwindCSS · shadcn/ui · Framer Motion
- **Paiements** : Stripe
- **Livraison** : Shippo
- **Conteneurisation** : Docker · Docker Compose
- **Langue** : Multilingue (FR / EN) via contexte React

---

## 🚀 Démarrage rapide (développement)

```bash
# 1. Cloner le projet
git clone <repo-url>

# 2. Installer les dépendances
npm install

# 3. Configurer les variables d'environnement
cp .env.example .env
# Remplir .env avec tes clés (DATABASE_URL, STRIPE_SECRET_KEY…)

# 4. Pousser le schéma en base de données
npm run db:push

# 5. Lancer en mode développement
npm run dev
```

L'API et le client sont accessibles sur **http://localhost:5000**.

---

## 📂 Structure du projet

```
Mue_and_Nappy/
├── client/          # Frontend React + Vite
│   └── src/
│       ├── components/
│       ├── contexts/
│       ├── pages/
│       └── layouts/
├── server/          # Backend Express + TypeScript
│   ├── db/          # Schéma et seeds Drizzle
│   ├── middleware/  # Sécurité, auth, upload
│   ├── repositories/
│   ├── routes.ts
│   └── services/
├── shared/          # Schémas Zod partagés
├── secrets/         # Secrets Docker (non versionnés)
├── Dockerfile
├── docker-compose.prod.yml
└── README.md
```

---

## 📖 Documentation complète

- [DOCUMENTATION.md](./DOCUMENTATION.md) – API, architecture, sécurité
- [DEPLOYMENT.md](./DEPLOYMENT.md) – Guide de déploiement via Docker Hub

---

## 🔑 Variables d'environnement requises

| Variable | Description |
|---|---|
| `DATABASE_URL` | URL de connexion PostgreSQL (ex: Neon) |
| `STRIPE_SECRET_KEY` | Clé secrète Stripe |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Clé publique Stripe (build frontend) |
| `JWT_SECRET` | Secret pour la signature des JWT |
| `EMAIL_USER` | Adresse Gmail SMTP |
| `EMAIL_PASSWORD` | Mot de passe d'application Gmail |
| `SHIPPO_PRIVATE_KEY` | Clé API Shippo (livraison, optionnel) |
| `FRONTEND_URL` | URL publique du frontend (production) |
| `ALLOWED_HOSTS` | Hosts autorisés, séparés par virgule |

---

## 🛡 Sécurité

- **Helmet** – Headers HTTP sécurisés (CSP, HSTS, XFO…)
- **Rate Limiting** – 2000 req / 15 min en production
- **HPP** – Protection contre la pollution des paramètres HTTP
- **Validation Zod** – Toutes les entrées API sont validées côté serveur
- **Anti-Price Tampering** – Les prix sont toujours recalculés depuis la base de données
- **DNS Rebinding** – Validation du header `Host`

---

## 📄 Licence

MIT – Müe © 2026
