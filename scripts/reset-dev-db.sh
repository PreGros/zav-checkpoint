#!/usr/bin/env bash
set -e

echo "🛑 Zastavuju kontejnery..."
docker compose down

echo "🗑️ Mažu Postgres volume..."
docker volume rm zav-checkpoint_pgdata || true

echo "🐘 Startuju kontejnery..."
docker compose up -d

echo "⏳ Čekám na Postgres..."
until docker compose exec -T postgres pg_isready -U postgres >/dev/null 2>&1; do
  sleep 1
done

echo "🔐 Migruju Better Auth..."
npx auth generate
npx auth migrate

echo "📦 Spouštím migrace..."
npm run db:migrate

echo "👤 Vytvářím admina..."
npx tsx --env-file=.env scripts/create-admin.ts \
  "thomas.zaviacic@gmail.com" \
  "chip-theory-games" \
  "Admin Tomáš"

echo "🌱 Seeduju testovací uživatele..."
npx tsx --env-file=.env scripts/seed-test-users.ts

echo "✅ Hotovo."