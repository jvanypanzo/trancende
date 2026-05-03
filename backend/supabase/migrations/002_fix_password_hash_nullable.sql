-- Fix: Make password_hash nullable for OAuth 42 users
-- OAuth users don't have passwords, so this field should be nullable.

ALTER TABLE public.users
ALTER COLUMN password_hash DROP NOT NULL;
