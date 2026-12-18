#!/usr/bin/env bash
set -euo pipefail
umask 077

cd "$(dirname "$0")/.."
: "${DIRECT_URL:?Set DIRECT_URL to the database connection used for backups and migrations}"
export DIRECT_URL
backup_dir="${BACKUP_DIR:-../homefolio-backups}"
pm2_app="${PM2_APP:-homefolio}"

git pull --ff-only
npm ci
mkdir -p "$backup_dir"
backup_file="$backup_dir/homefolio-$(date -u +%Y%m%dT%H%M%SZ).dump"
backup_url="$(node -e 'const url = new URL(process.env.DIRECT_URL); for (const key of ["schema", "pgbouncer", "connection_limit", "pool_timeout", "sslaccept"]) url.searchParams.delete(key); process.stdout.write(url.toString())')"
pg_dump --dbname="$backup_url" --format=custom --file="$backup_file"
printf 'Database backup saved to %s\n' "$backup_file"
npx prisma migrate deploy
npm run build
pm2 restart "$pm2_app" --update-env
