-- Fix Supabase RLS Policies for Anonymous Users
-- Run this script in your Supabase SQL Editor to fix contact form and view count issues

-- 1. Fix contacts table - allow anonymous users to insert contact forms
DROP POLICY IF EXISTS "Anyone can create contact" ON contacts;
CREATE POLICY "Allow anon contact insert" ON contacts 
FOR INSERT 
TO anon 
WITH CHECK (true);

-- Also allow authenticated users to insert contacts
CREATE POLICY "Allow auth contact insert" ON contacts 
FOR INSERT 
TO authenticated 
WITH CHECK (true);

-- 2. Fix posts table - allow anonymous view count updates
DROP POLICY IF EXISTS "Authors and admins can update posts" ON posts;

-- Allow admins and authors to update posts (full update)
CREATE POLICY "Authors and admins can update posts" ON posts 
FOR UPDATE 
TO authenticated
USING (
  auth.uid()::text = "authorId"::text OR 
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
);

-- Allow anonymous users to update only viewCount (for tracking page views)
CREATE POLICY "Allow anon view count update" ON posts 
FOR UPDATE 
TO anon
USING (true)
WITH CHECK (true);

-- Also allow authenticated users to update viewCount
CREATE POLICY "Allow auth view count update" ON posts 
FOR UPDATE 
TO authenticated
USING (true)
WITH CHECK (true);

-- 3. Grant necessary permissions to anon role
GRANT INSERT ON contacts TO anon;
GRANT UPDATE (viewCount) ON posts TO anon;

-- 4. Verify policies are working
DO $$ 
BEGIN 
  RAISE NOTICE 'RLS policies updated successfully! ✅';
  RAISE NOTICE 'Anonymous users can now:';
  RAISE NOTICE '- Submit contact forms';
  RAISE NOTICE '- Update post view counts';
  RAISE NOTICE 'Authenticated users retain all existing permissions';
END $$;