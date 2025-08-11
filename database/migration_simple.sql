-- Simple Migration Script for Appointment Enhancement
-- This version avoids permission issues and is safe to run multiple times

-- Start transaction for safety
START TRANSACTION;

-- =====================================================
-- 1. Add new columns to users table
-- =====================================================

-- These statements will show warnings if columns exist but won't fail
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS date_of_birth DATE,
ADD COLUMN IF NOT EXISTS passport_number VARCHAR(50),
ADD COLUMN IF NOT EXISTS nationality VARCHAR(100);

-- =====================================================
-- 2. Enhance appointments table  
-- =====================================================

-- Add new columns to appointments table
ALTER TABLE appointments 
ADD COLUMN IF NOT EXISTS status ENUM('BOOKED', 'CONFIRMED', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'BOOKED',
ADD COLUMN IF NOT EXISTS confirmation_letter_path VARCHAR(500);

-- =====================================================
-- 3. Add Identity Document to existing applications
-- =====================================================

-- Add Identity Document for applications that don't have it
INSERT IGNORE INTO documents (id, application_id, document_type, status)
SELECT 
    CONCAT('id_doc_', a.id) as id,
    a.id as application_id,
    'Identity Document' as document_type,
    'MISSING' as status
FROM applications a
WHERE NOT EXISTS (
    SELECT 1 FROM documents d 
    WHERE d.application_id = a.id 
    AND d.document_type = 'Identity Document'
);

-- =====================================================
-- 4. Update existing appointments
-- =====================================================

-- Set default status for appointments that don't have one
UPDATE appointments 
SET status = 'BOOKED' 
WHERE status IS NULL;

-- =====================================================
-- 5. Verification
-- =====================================================

-- Verify the changes
SELECT 'Migration verification:' as info;

-- Check users table
SELECT 'Users table:' as table_info;
SHOW COLUMNS FROM users LIKE 'date_of_birth';
SHOW COLUMNS FROM users LIKE 'passport_number'; 
SHOW COLUMNS FROM users LIKE 'nationality';

-- Check appointments table
SELECT 'Appointments table:' as table_info;
SHOW COLUMNS FROM appointments LIKE 'status';
SHOW COLUMNS FROM appointments LIKE 'confirmation_letter_path';

-- Count Identity Documents
SELECT COUNT(*) as identity_documents_count, 'Identity Documents created' as description
FROM documents WHERE document_type = 'Identity Document';

-- Count appointments with status
SELECT COUNT(*) as appointments_with_status_count, 'Appointments with status' as description
FROM appointments WHERE status IS NOT NULL;

-- Commit the transaction
COMMIT;

SELECT 'MIGRATION COMPLETED SUCCESSFULLY' as status, NOW() as completed_at;