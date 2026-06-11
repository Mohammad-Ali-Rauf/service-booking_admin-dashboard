#!/bin/sh
set -e

echo "→ Running database migrations..."
npx prisma db push --skip-generate

echo "→ Seeding database if needed..."
npx tsx src/scripts/seed.ts

echo "→ Starting application..."
exec node server.js
