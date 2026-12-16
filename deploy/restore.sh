#!/bin/sh
# Restore the shop database from a backup made by backup.sh.
# Usage: restore.sh /root/backups/shop/ecommerce_YYYY-MM-DD_HHMM.archive.gz
# WARNING: replaces the current products, orders and admins with the backup's.
set -eu

FILE=${1:-}
if [ -z "$FILE" ] || [ ! -f "$FILE" ]; then
  echo "Usage: $0 <backup file>"; echo "Available backups:"; ls -1t /root/backups/shop/ 2>/dev/null | head -20
  exit 1
fi

printf "This replaces the live shop database with %s. Type YES to continue: " "$FILE"
read -r answer
[ "$answer" = "YES" ] || { echo "Cancelled."; exit 1; }

cd /docker/shop
docker compose -p shop exec -T mongo mongorestore --quiet --archive --gzip --drop < "$FILE"
echo "Restored from $FILE"
