#!/bin/bash

# Database backup script for CAVB Visa Application
set -e

# Configuration
BACKUP_DIR="/backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="cavb_visa_backup_${TIMESTAMP}.sql"
RETENTION_DAYS=30

# Create backup directory if it doesn't exist
mkdir -p "$BACKUP_DIR"

echo "Starting database backup at $(date)"

# Create database backup
mysqldump -h"$MYSQL_HOST" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" \
    --single-transaction \
    --routines \
    --triggers \
    --events \
    --create-options \
    --extended-insert \
    --quick \
    --lock-tables=false \
    "$MYSQL_DATABASE" > "$BACKUP_DIR/$BACKUP_FILE"

# Compress the backup
gzip "$BACKUP_DIR/$BACKUP_FILE"
COMPRESSED_FILE="${BACKUP_FILE}.gz"

echo "Backup created: $COMPRESSED_FILE"

# Remove old backups (older than retention period)
find "$BACKUP_DIR" -name "cavb_visa_backup_*.sql.gz" -mtime +$RETENTION_DAYS -delete

echo "Backup completed successfully at $(date)"
echo "Backup size: $(du -h "$BACKUP_DIR/$COMPRESSED_FILE" | cut -f1)"

# List recent backups
echo "Recent backups:"
ls -la "$BACKUP_DIR"/cavb_visa_backup_*.sql.gz | tail -5