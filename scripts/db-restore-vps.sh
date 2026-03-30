#!/bin/bash

# Script de restauration de la base de données sur le VPS
# Usage : ./db-restore-vps.sh mon-fichier-backup.sql

if [ -z "$1" ]; then
    echo "❌ Erreur : Veuillez spécifier le fichier .sql à importer."
    echo "Exemple : ./db-restore-vps.sh backup-mue-20261030.sql"
    exit 1
fi

FILE=$1

if [ ! -f "$FILE" ]; then
    echo "❌ Erreur : Le fichier $FILE est introuvable."
    exit 1
fi

echo "📦 Restauration de la base de données depuis $FILE..."

# Recherche automatique du nom du conteneur Postgres
CONTAINER=$(docker-compose ps -q postgres)

if [ -z "$CONTAINER" ]; then
    echo "❌ Erreur : Le conteneur Postgres n'est pas démarré."
    echo "Lancez d'abord : docker-compose -f docker-compose.deploy.yml up -d"
    exit 1
fi

echo "🔄 Importation en cours dans le conteneur $CONTAINER..."

# Restauration
cat "$FILE" | docker exec -i "$CONTAINER" psql -U beaute -d beaute_suisse

if [ $? -eq 0 ]; then
    echo "✅ Restauration terminée avec succès !"
else
    echo "❌ Erreur lors de la restauration."
fi
