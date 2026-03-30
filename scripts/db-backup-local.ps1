$timestamp = Get-Date -Format "yyyyMMdd-HHmm"
$filename = "backup-mue-$timestamp.sql"

Write-Host "📦 Initialisation de la sauvegarde de la base de données..." -ForegroundColor Cyan

# Récupération du nom du conteneur (on cherche par image)
$containerName = docker ps --filter "ancestor=postgres:15-alpine" --format "{{.Names}}"

if (-not $containerName) {
    Write-Host "❌ Erreur : Conteneur Postgres introuvable ou éteint." -ForegroundColor Red
    exit
}

Write-Host "🔍 Sauvegarde du conteneur : $containerName dans $filename..."

# Exécution du dump
docker exec -t $containerName pg_dump -U beaute beaute_suisse > $filename

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Sauvegarde réussie : $filename" -ForegroundColor Green
    Write-Host "👉 Copiez ce fichier sur votre VPS pour la restauration." -ForegroundColor Yellow
} else {
    Write-Host "❌ Erreur lors de la sauvegarde." -ForegroundColor Red
}
