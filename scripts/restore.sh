#!/bin/bash
set -euo pipefail

if [ -z "${1:-}" ]; then
  echo "Usage: ./restore.sh <backup_file.sql>"
  exit 1
fi

BACKUP_FILE="$1"

if [ ! -f "$BACKUP_FILE" ]; then
  echo "Error: File not found: $BACKUP_FILE"
  exit 1
fi

echo "Restoring from: $BACKUP_FILE"
cat "$BACKUP_FILE" | docker exec -i pos_db psql -U "${DB_USER:-pos_admin}" "${DB_NAME:-pos_system}"
echo "Restore completed"
