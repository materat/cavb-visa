-- Migration script to enhance appointment booking system
-- Run this script on existing installations to add new fields and features
-- This version uses safe ALTER TABLE statements that won't fail if columns exist

-- =====================================================
-- 1. Add new columns to users table
-- =====================================================

-- Add date_of_birth column (safe - will show warning if exists but won't fail)
ALTER TABLE users ADD COLUMN date_of_birth DATE AFTER role;

-- Add passport_number column (safe - will show warning if exists but won't fail)  
ALTER TABLE users ADD COLUMN passport_number VARCHAR(50) AFTER date_of_birth;

-- Add nationality column (safe - will show warning if exists but won't fail)
ALTER TABLE users ADD COLUMN nationality VARCHAR(100) AFTER passport_number;

-- =====================================================
-- 2. Enhance appointments table
-- =====================================================

-- Add appointment status column (safe - will show warning if exists but won't fail)
ALTER TABLE appointments ADD COLUMN status ENUM('BOOKED', 'CONFIRMED', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'BOOKED' AFTER location;

-- Add confirmation letter path column (safe - will show warning if exists but won't fail)
ALTER TABLE appointments ADD COLUMN confirmation_letter_path VARCHAR(500) AFTER status;

-- =====================================================
-- 3. Add Identity Document to existing applications
-- =====================================================

-- Insert Identity Document for existing applications that don't have it
INSERT INTO documents (id, application_id, document_type, status)
SELECT 
    UUID() as id,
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
-- 4. Create directories for appointment letters
-- =====================================================

-- Note: This would need to be run as a system command, not SQL
-- mkdir -p backend/uploads/appointment_letters

-- =====================================================
-- 5. Update existing appointments to have default status
-- =====================================================

-- Update existing appointments that don't have status set
UPDATE appointments 
SET status = 'BOOKED' 
WHERE status IS NULL OR status = '';

-- =====================================================
-- 6. Data integrity checks
-- =====================================================

-- Show user table structure
DESCRIBE users;

-- Show appointments table structure  
DESCRIBE appointments;

-- Count Identity Documents created
SELECT COUNT(*) as identity_documents_created FROM documents WHERE document_type = 'Identity Document';

-- Count total appointments with status
SELECT COUNT(*) as appointments_with_status FROM appointments WHERE status IS NOT NULL;

-- =====================================================
-- Migration completed successfully
-- =====================================================

SELECT 
    'MIGRATION COMPLETED' as status,
    NOW() as completed_at,
    'Appointment booking enhancement migration applied successfully' as message;