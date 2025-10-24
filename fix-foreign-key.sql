-- Fix Foreign Key Constraint
-- Run this in your Supabase SQL Editor

-- Drop the existing foreign key constraint
ALTER TABLE students DROP CONSTRAINT IF EXISTS students_user_id_fkey;

-- Add the correct foreign key constraint to auth.users
ALTER TABLE students 
ADD CONSTRAINT students_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Do the same for admins table
ALTER TABLE admins DROP CONSTRAINT IF EXISTS admins_user_id_fkey;

ALTER TABLE admins 
ADD CONSTRAINT admins_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Success message
SELECT 'Foreign key constraints fixed!' as message;
