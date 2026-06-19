#!/bin/sh
set -e

echo "Applying database schema..."
npx prisma db push

if [ "${SEED_DATABASE:-true}" = "true" ]; then
  echo "Seeding database (safe upserts)..."
  npx ts-node prisma/seed.ts || echo "Seed skipped or failed (non-fatal)."
fi

if [ "${NODE_ENV}" = "production" ]; then
  echo "Building API..."
  npm run build
  echo "Starting API (production)..."
  exec node dist/src/index.js
fi

echo "Starting API (development)..."
exec npm run dev
