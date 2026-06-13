#!/bin/sh
# Container entrypoint for the API: apply pending DB migrations, then boot Nest.
# Migrations run here (not at build time) because the database only exists at
# runtime. `migrate deploy` applies committed migrations and is a no-op when the
# schema is already up to date, so it is safe to run on every container start.
set -e

echo "→ Applying database migrations (prisma migrate deploy)..."
./node_modules/.bin/prisma migrate deploy --schema=./prisma/schema.prisma

echo "→ Starting MedBoard API..."
exec node main.js
