#!/bin/sh
set -e

echo "🔄 Démarrage de Müe & Nappy..."

# Run database migrations to create/update all tables
echo "📦 Application des migrations de base de données..."
npx drizzle-kit push --config drizzle.config.ts --force 2>&1 || {
  echo "⚠️  Migration échouée, on essaie quand même de démarrer..."
}

echo "🚀 Démarrage du serveur..."
exec node dist/index.js
