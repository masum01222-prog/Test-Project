#!/bin/sh
# Daily backup of the shop's MongoDB database.
# Writes a compressed dump to $BACKUP_DIR and keeps the last $KEEP_DAYS days.
# Run from cron on the VPS; see deploy/README in the repo.
set -eu

PROJECT_DIR=/docker/shop
BACKUP_DIR=${BACKUP_DIR:-/root/backups/shop}
KEEP_DAYS=${KEEP_DAYS:-14}
DB=ecommerce

mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"
FILE="$BACKUP_DIR/${DB}_$(date +%Y-%m-%d_%H%M).archive.gz"
TMP="$FILE.part"

cd "$PROJECT_DIR"
docker compose -p shop exec -T mongo mongodump --quiet --db "$DB" --archive --gzip > "$TMP"

# An empty or tiny file means the dump failed
if [ "$(wc -c < "$TMP")" -lt 100 ]; then
  rm -f "$TMP"
  echo "$(date '+%F %T') FAILED: dump was empty" >&2
  exit 1
fi
mv "$TMP" "$FILE"
chmod 600 "$FILE"

find "$BACKUP_DIR" -name "${DB}_*.archive.gz" -mtime +"$KEEP_DAYS" -delete
echo "$(date '+%F %T') OK: $FILE ($(du -h "$FILE" | cut -f1))"
