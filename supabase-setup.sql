-- Tech Blog Platform Database Setup
-- Tech Blog Platform Database Setup
-- Run this script in your Supabase SQL Editor (Settings → SQL Editor)

-- Enable UUID extension for generating unique IDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables if recreating (optional - remove if first time setup)
-- DROP TABLE IF EXISTS comments;
-- DROP TABLE IF EXISTS posts;
-- DROP TABLE IF EXISTS contacts;
-- DROP TABLE IF EXISTS users;

-- 1. Users Table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  "avatarUrl" TEXT,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Posts Table
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Coding', 'Ethical Hacking', 'AI Technology')),
  tags TEXT[], -- Array of tags
  content TEXT NOT NULL,
  excerpt TEXT,
  "coverImage" TEXT,
  "authorId" UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  featured BOOLEAN DEFAULT false,
  published BOOLEAN DEFAULT true,
  "viewCount" INTEGER DEFAULT 0,
  "likeCount" INTEGER DEFAULT 0,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Comments Table
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "postId" UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  "userId" UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  comment TEXT NOT NULL,
  "parentId" UUID REFERENCES comments(id) ON DELETE CASCADE, -- for nested replies
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Contacts Table
CREATE TABLE contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied')),
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Post Likes Table (for tracking user likes)
CREATE TABLE post_likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "postId" UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  "userId" UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE("postId", "userId") -- One like per user per post
);

-- Create indexes for better performance
CREATE INDEX idx_posts_category ON posts(category);
CREATE INDEX idx_posts_author ON posts("authorId");
CREATE INDEX idx_posts_created ON posts("createdAt" DESC);
CREATE INDEX idx_posts_slug ON posts(slug);
CREATE INDEX idx_posts_featured ON posts(featured) WHERE featured = true;
CREATE INDEX idx_posts_published ON posts(published) WHERE published = true;

CREATE INDEX idx_comments_post ON comments("postId");
CREATE INDEX idx_comments_user ON comments("userId");
CREATE INDEX idx_comments_created ON comments("createdAt" DESC);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

CREATE INDEX idx_contacts_status ON contacts(status);
CREATE INDEX idx_contacts_created ON contacts("createdAt" DESC);

CREATE INDEX idx_post_likes_post ON post_likes("postId");
CREATE INDEX idx_post_likes_user ON post_likes("userId");

-- Auto-update timestamp trigger function
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW."updatedAt" = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for auto-updating timestamps
CREATE TRIGGER update_users_timestamp
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_posts_timestamp
  BEFORE UPDATE ON posts
  FOR EACH ROW
  EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_comments_timestamp
  BEFORE UPDATE ON comments
  FOR EACH ROW
  EXECUTE FUNCTION update_timestamp();

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Users
CREATE POLICY "Users can view all profiles" ON users FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid()::text = id::text);
CREATE POLICY "Allow user registration" ON users FOR INSERT WITH CHECK (true);

-- RLS Policies for Posts
CREATE POLICY "Anyone can view published posts" ON posts FOR SELECT USING (published = true);
CREATE POLICY "Authors can view own posts" ON posts FOR SELECT USING (auth.uid()::text = "authorId"::text);
CREATE POLICY "Only admins can create posts" ON posts FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
);
CREATE POLICY "Authors and admins can update posts" ON posts FOR UPDATE USING (
  auth.uid()::text = "authorId"::text OR 
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
);
CREATE POLICY "Only admins can delete posts" ON posts FOR DELETE USING (
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
);

-- RLS Policies for Comments
CREATE POLICY "Anyone can view comments" ON comments FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create comments" ON comments FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Users can update own comments" ON comments FOR UPDATE USING (auth.uid()::text = "userId"::text);
CREATE POLICY "Users can delete own comments" ON comments FOR DELETE USING (
  auth.uid()::text = "userId"::text OR 
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
);

-- RLS Policies for Contacts
CREATE POLICY "Anyone can create contact" ON contacts FOR INSERT WITH CHECK (true);
CREATE POLICY "Only admins can view contacts" ON contacts FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
);
CREATE POLICY "Only admins can update contacts" ON contacts FOR UPDATE USING (
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
);

-- RLS Policies for Post Likes
CREATE POLICY "Anyone can view likes" ON post_likes FOR SELECT USING (true);
CREATE POLICY "Authenticated users can like posts" ON post_likes FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Users can remove own likes" ON post_likes FOR DELETE USING (auth.uid()::text = "userId"::text);

-- Function to auto-generate slug from title
CREATE OR REPLACE FUNCTION generate_slug(title_text TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN lower(
    regexp_replace(
      regexp_replace(
        regexp_replace(title_text, '[^a-zA-Z0-9\s]', '', 'g'),
        '\s+', '-', 'g'
      ),
      '^-+|-+$', '', 'g'
    )
  );
END;
$$ LANGUAGE plpgsql;

-- Function to update post like count
CREATE OR REPLACE FUNCTION update_post_like_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE posts SET "likeCount" = "likeCount" + 1 WHERE id = NEW."postId";
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE posts SET "likeCount" = "likeCount" - 1 WHERE id = OLD."postId";
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update like count when likes are added/removed
CREATE TRIGGER post_like_count_trigger
  AFTER INSERT OR DELETE ON post_likes
  FOR EACH ROW
  EXECUTE FUNCTION update_post_like_count();

-- Insert sample admin user (you can change this)
INSERT INTO users (name, email, role) VALUES 
('Ritik Pal', 'admin@techblog.com', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Insert sample categories and tags data
INSERT INTO posts (title, slug, category, tags, content, excerpt, "authorId", featured) 
SELECT 
  'Welcome to Tech Blog Platform',
  'welcome-to-tech-blog-platform',
  'Coding',
  ARRAY['welcome', 'introduction', 'tech'],
  '# Welcome to our Tech Blog Platform

This is a comprehensive platform for sharing knowledge about Coding, Ethical Hacking, and AI Technology.

## Features

- Rich text editor with syntax highlighting
- User authentication and admin panel
- Comment system for engaging discussions
- Search and filter capabilities
- Responsive design with dark/light themes

Stay tuned for more amazing content!',
  'Welcome to our comprehensive tech blog platform covering coding, ethical hacking, and AI technology.',
  u.id,
  true
FROM users u WHERE u.role = 'admin' LIMIT 1
ON CONFLICT (slug) DO NOTHING;

-- Success message
DO $$ 
BEGIN 
  RAISE NOTICE 'Database setup completed successfully! ✅';
  RAISE NOTICE 'Tables created: users, posts, comments, contacts, post_likes';
  RAISE NOTICE 'Sample admin user and welcome post added';
END $$;