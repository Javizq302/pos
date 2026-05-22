#!/bin/bash
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-./backups}"
DATE=$(date +%F_%H%M)
FILENAME="pos_backup_${DATE}.sql"

mkdir -p "$BACKUP_DIR"

echo "Generating backup: $FILENAME"
docker exec pos_db pg_dump -U "${DB_USER:-pos_admin}" "${DB_NAME:-pos_system}" > "$BACKUP_DIR/$FILENAME"

# Keep only the last 30 backups
ls -t "$BACKUP_DIR"/pos_backup_*.sql | tail -n +31 | xargs -r rm --

echo "Backup completed: $BACKUP_DIR/$FILENAME"

# Copy to USB if mounted
if [ -d "${BACKUP_USB_PATH:-/mnt/usb_backup}" ]; then
  cp "$BACKUP_DIR/$FILENAME" "${BACKUP_USB_PATH}/$FILENAME"
  echo "USB copy completed"
fi
