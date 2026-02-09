-- Migration: Add admin support to users table
-- Run this AFTER the initial db.sql

-- Add role column if not exists
ALTER TABLE users ADD COLUMN IF NOT EXISTS role ENUM('user', 'admin') DEFAULT 'user';

-- Add status column if not exists
ALTER TABLE users ADD COLUMN IF NOT EXISTS status ENUM('active', 'blocked') DEFAULT 'active';

-- Set the test user as admin (ID=1 or first user)
UPDATE users SET role = 'admin' WHERE id = 1;

-- Create admin user if not exists
INSERT INTO users (nom, prenom, email, password, telephone, role, status) 
SELECT 'Admin', 'System', 'admin@stadeticket.ma', '$2y$10$B0cw68AH6HV5lQZCLd/GF.TCp5lSQ351f3huZM00x6sPQkXgEPEti', '0600000000', 'admin', 'active'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@stadeticket.ma');
