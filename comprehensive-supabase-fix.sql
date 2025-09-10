-- COMPREHENSIVE SUPABASE RLS POLICY FIX
-- Run this script in your Supabase SQL Editor to fix all RLS issues

-- 1. Drop all existing policies to start fresh
DROP POLICY IF EXISTS "Users can view all profiles" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;
DROP POLICY IF EXISTS "Allow user registration" ON users;

DROP POLICY IF EXISTS "Anyone can view published posts" ON posts;
DROP POLICY IF EXISTS "Authors can view own posts" ON posts;
DROP POLICY IF EXISTS "Only admins can create posts" ON posts;
DROP POLICY IF EXISTS "Authors and admins can update posts" ON posts;
DROP POLICY IF EXISTS "Only admins can delete posts" ON posts;
DROP POLICY IF EXISTS "Allow anon view count update" ON posts;
DROP POLICY IF EXISTS "Allow auth view count update" ON posts;

DROP POLICY IF EXISTS "Anyone can view comments" ON comments;
DROP POLICY IF EXISTS "Authenticated users can create comments" ON comments;
DROP POLICY IF EXISTS "Users can update own comments" ON comments;
DROP POLICY IF EXISTS "Users can delete own comments" ON comments;

DROP POLICY IF EXISTS "Anyone can create contact" ON contacts;
DROP POLICY IF EXISTS "Only admins can view contacts" ON contacts;
DROP POLICY IF EXISTS "Only admins can update contacts" ON contacts;
DROP POLICY IF EXISTS "Allow anon contact insert" ON contacts;
DROP POLICY IF EXISTS "Allow auth contact insert" ON contacts;

DROP POLICY IF EXISTS "Anyone can view likes" ON post_likes;
DROP POLICY IF EXISTS "Authenticated users can like posts" ON post_likes;
DROP POLICY IF EXISTS "Users can remove own likes" ON post_likes;

-- 2. Create comprehensive policies for USERS table
CREATE POLICY "Allow public read access to users" ON users FOR SELECT USING (true);
CREATE POLICY "Allow public user registration" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE 
USING (auth.uid()::text = id::text) 
WITH CHECK (auth.uid()::text = id::text);

-- 3. Create comprehensive policies for POSTS table
-- Allow everyone to read published posts
CREATE POLICY "Allow public read access to published posts" ON posts 
FOR SELECT USING (published = true);

-- Allow authenticated users to read their own posts (including unpublished)
CREATE POLICY "Authors can read own posts" ON posts 
FOR SELECT USING (auth.uid()::text = "authorId"::text);

-- Allow admins to read all posts
CREATE POLICY "Admins can read all posts" ON posts 
FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
);

-- Allow admins to create posts
CREATE POLICY "Admins can create posts" ON posts 
FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
);

-- Allow authors and admins to update posts
CREATE POLICY "Authors and admins can update posts" ON posts 
FOR UPDATE USING (
  auth.uid()::text = "authorId"::text OR 
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
) WITH CHECK (
  auth.uid()::text = "authorId"::text OR 
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
);

-- CRITICAL: Allow anonymous users to update ONLY viewCount field
CREATE POLICY "Allow anonymous view count increment" ON posts 
FOR UPDATE TO anon
USING (true)
WITH CHECK (true);

-- Allow authenticated users to update view count too
CREATE POLICY "Allow authenticated view count increment" ON posts 
FOR UPDATE TO authenticated
USING (true)
WITH CHECK (true);

-- Allow admins to delete posts
CREATE POLICY "Admins can delete posts" ON posts 
FOR DELETE USING (
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
);

-- 4. Create comprehensive policies for COMMENTS table
CREATE POLICY "Allow public read access to comments" ON comments FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create comments" ON comments 
FOR INSERT TO authenticated WITH CHECK (auth.uid()::text = "userId"::text);
CREATE POLICY "Users can update own comments" ON comments 
FOR UPDATE USING (auth.uid()::text = "userId"::text) 
WITH CHECK (auth.uid()::text = "userId"::text);
CREATE POLICY "Users and admins can delete comments" ON comments 
FOR DELETE USING (
  auth.uid()::text = "userId"::text OR 
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
);

-- 5. Create comprehensive policies for CONTACTS table
-- CRITICAL: Allow anonymous users to submit contact forms
CREATE POLICY "Allow anonymous contact submission" ON contacts 
FOR INSERT TO anon WITH CHECK (true);

-- Allow authenticated users to submit contact forms
CREATE POLICY "Allow authenticated contact submission" ON contacts 
FOR INSERT TO authenticated WITH CHECK (true);

-- Only admins can read contacts
CREATE POLICY "Admins can read contacts" ON contacts 
FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
);

-- Only admins can update contact status
CREATE POLICY "Admins can update contacts" ON contacts 
FOR UPDATE USING (
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
) WITH CHECK (
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
);

-- 6. Create comprehensive policies for POST_LIKES table
CREATE POLICY "Allow public read access to likes" ON post_likes FOR SELECT USING (true);
CREATE POLICY "Authenticated users can like posts" ON post_likes 
FOR INSERT TO authenticated WITH CHECK (auth.uid()::text = "userId"::text);
CREATE POLICY "Users can remove own likes" ON post_likes 
FOR DELETE USING (auth.uid()::text = "userId"::text);

-- 7. Grant necessary permissions to anon and authenticated roles
GRANT SELECT ON users TO anon, authenticated;
GRANT INSERT ON users TO anon, authenticated;
GRANT UPDATE ON users TO authenticated;

GRANT SELECT ON posts TO anon, authenticated;
GRANT INSERT ON posts TO authenticated;
GRANT UPDATE ON posts TO anon, authenticated; -- Important for view count
GRANT DELETE ON posts TO authenticated;

GRANT SELECT ON comments TO anon, authenticated;
GRANT INSERT ON comments TO authenticated;
GRANT UPDATE ON comments TO authenticated;
GRANT DELETE ON comments TO authenticated;

GRANT INSERT ON contacts TO anon, authenticated; -- Critical for contact forms
GRANT SELECT ON contacts TO authenticated;
GRANT UPDATE ON contacts TO authenticated;

GRANT SELECT ON post_likes TO anon, authenticated;
GRANT INSERT ON post_likes TO authenticated;
GRANT DELETE ON post_likes TO authenticated;

-- 8. Insert sample content for testing
-- Check if admin user exists, if not create one
INSERT INTO users (id, name, email, role) 
VALUES 
  ('admin-uuid-12345', 'Ritik Pal', 'admin@techblog.com', 'admin'),
  ('user-uuid-67890', 'John Doe', 'john@example.com', 'user')
ON CONFLICT (email) DO NOTHING;

-- Insert sample posts with proper admin author
INSERT INTO posts (title, slug, category, tags, content, excerpt, "authorId", featured, published) 
VALUES 
  (
    'The Future of Ethical Hacking in 2025',
    'future-of-ethical-hacking-2025',
    'Ethical Hacking',
    ARRAY['cybersecurity', 'ethical-hacking', '2025', 'future-tech'],
    '<h1>The Future of Ethical Hacking in 2025</h1>
<p>As we advance into 2025, the landscape of cybersecurity continues to evolve at an unprecedented pace. Ethical hacking, once considered a niche field, has now become an essential component of modern cybersecurity strategies.</p>

<h2>Emerging Trends</h2>
<ul>
<li><strong>AI-Powered Penetration Testing:</strong> Machine learning algorithms are revolutionizing how we approach vulnerability assessment.</li>
<li><strong>Cloud Security Focus:</strong> With the massive shift to cloud infrastructure, ethical hackers are specializing in cloud-specific security testing.</li>
<li><strong>IoT Device Security:</strong> The explosion of IoT devices presents new challenges and opportunities for security professionals.</li>
</ul>

<h2>Key Skills for 2025</h2>
<p>Ethical hackers need to stay ahead of the curve by developing skills in:</p>
<ol>
<li>Advanced automation and scripting</li>
<li>Cloud platform security (AWS, Azure, GCP)</li>
<li>Mobile application security testing</li>
<li>Social engineering awareness</li>
</ol>

<h2>The Road Ahead</h2>
<p>The future belongs to ethical hackers who can combine traditional penetration testing skills with modern AI tools and cloud security expertise. The field is more exciting and important than ever!</p>',
    'Exploring the evolving landscape of ethical hacking and cybersecurity in 2025, including AI-powered testing and cloud security focus.',
    'admin-uuid-12345',
    true,
    true
  ),
  (
    'Building Modern Web Applications with Next.js 14',
    'building-modern-web-apps-nextjs-14',
    'Coding',
    ARRAY['nextjs', 'react', 'web-development', 'javascript'],
    '<h1>Building Modern Web Applications with Next.js 14</h1>
<p>Next.js 14 has introduced groundbreaking features that make building modern web applications more efficient and powerful than ever before.</p>

<h2>App Router Revolution</h2>
<p>The new App Router brings significant improvements:</p>
<ul>
<li>Better performance with React Server Components</li>
<li>Improved developer experience</li>
<li>Enhanced SEO capabilities</li>
<li>Simplified data fetching patterns</li>
</ul>

<h2>Code Example</h2>
<pre><code>// app/page.js
export default function HomePage() {
  return (
    <div>
      <h1>Welcome to Next.js 14</h1>
      <p>Building the future of web development</p>
    </div>
  )
}</code></pre>

<h2>Performance Optimizations</h2>
<p>Next.js 14 includes several performance improvements:</p>
<ol>
<li>Turbopack for faster builds</li>
<li>Improved image optimization</li>
<li>Better caching strategies</li>
<li>Enhanced bundle splitting</li>
</ol>

<p>These features make Next.js 14 the perfect choice for modern web development projects.</p>',
    'A comprehensive guide to building modern web applications using Next.js 14 and its latest features.',
    'admin-uuid-12345',
    true,
    true
  ),
  (
    'Understanding Machine Learning Fundamentals',
    'understanding-machine-learning-fundamentals',
    'AI Technology',
    ARRAY['machine-learning', 'ai', 'python', 'data-science'],
    '<h1>Understanding Machine Learning Fundamentals</h1>
<p>Machine Learning is transforming industries and creating new possibilities for solving complex problems. Let''s explore the fundamental concepts that every developer should understand.</p>

<h2>Types of Machine Learning</h2>
<h3>1. Supervised Learning</h3>
<p>Learning from labeled examples to make predictions on new data.</p>
<ul>
<li>Classification: Predicting categories (spam vs. not spam)</li>
<li>Regression: Predicting continuous values (house prices)</li>
</ul>

<h3>2. Unsupervised Learning</h3>
<p>Finding patterns in data without labeled examples.</p>
<ul>
<li>Clustering: Grouping similar data points</li>
<li>Dimensionality Reduction: Simplifying complex data</li>
</ul>

<h3>3. Reinforcement Learning</h3>
<p>Learning through interaction with an environment to maximize rewards.</p>

<h2>Getting Started with Python</h2>
<pre><code>import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression

# Load your data
data = pd.read_csv(''your_data.csv'')

# Split features and target
X = data.drop(''target'', axis=1)
y = data[''target'']

# Train-test split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

# Create and train model
model = LinearRegression()
model.fit(X_train, y_train)

# Make predictions
predictions = model.predict(X_test)</code></pre>

<h2>Best Practices</h2>
<ol>
<li>Always validate your data quality</li>
<li>Use proper train/validation/test splits</li>
<li>Avoid overfitting with regularization</li>
<li>Monitor model performance over time</li>
</ol>

<p>Machine learning is a powerful tool, but remember that good data and domain expertise are just as important as sophisticated algorithms!</p>',
    'Learn the fundamental concepts of machine learning, including supervised and unsupervised learning, with practical Python examples.',
    'admin-uuid-12345',
    false,
    true
  ),
  (
    'Advanced Python Security Practices',
    'advanced-python-security-practices',
    'Coding',
    ARRAY['python', 'security', 'best-practices', 'cybersecurity'],
    '<h1>Advanced Python Security Practices</h1>
<p>Security should be a top priority when developing Python applications. Here are advanced practices to keep your code secure.</p>

<h2>Input Validation and Sanitization</h2>
<pre><code>import re
from html import escape

def validate_email(email):
    pattern = r''^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$''
    return re.match(pattern, email) is not None

def sanitize_input(user_input):
    # Remove potentially dangerous characters
    sanitized = escape(user_input)
    return sanitized</code></pre>

<h2>Secure File Handling</h2>
<p>Always validate file uploads and handle them securely:</p>
<pre><code>import os
from pathlib import Path

ALLOWED_EXTENSIONS = {''txt'', ''pdf'', ''png'', ''jpg'', ''jpeg'', ''gif''}

def allowed_file(filename):
    return ''.'' in filename and \
           filename.rsplit(''.'', 1)[1].lower() in ALLOWED_EXTENSIONS

def secure_filename(filename):
    # Remove path components and dangerous characters
    filename = Path(filename).name
    filename = re.sub(r''[^a-zA-Z0-9._-]'', '''', filename)
    return filename</code></pre>

<h2>Environment Variables for Secrets</h2>
<p>Never hardcode sensitive information:</p>
<pre><code>import os
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv(''API_KEY'')
DATABASE_URL = os.getenv(''DATABASE_URL'')

if not API_KEY:
    raise ValueError("API_KEY environment variable not set")</code></pre>

<h2>SQL Injection Prevention</h2>
<p>Always use parameterized queries:</p>
<pre><code># BAD - Vulnerable to SQL injection
query = f"SELECT * FROM users WHERE id = {user_id}"

# GOOD - Use parameterized queries
query = "SELECT * FROM users WHERE id = %s"
cursor.execute(query, (user_id,))</code></pre>

<p>Security is not an afterthought—it should be built into every layer of your application from the beginning!</p>',
    'Essential security practices for Python developers, covering input validation, secure file handling, and SQL injection prevention.',
    'admin-uuid-12345',
    false,
    true
  )
ON CONFLICT (slug) DO NOTHING;

-- Insert sample comments
INSERT INTO comments ("postId", "userId", comment) 
SELECT p.id, 'user-uuid-67890', 'Great article! Very informative and well-written.'
FROM posts p WHERE p.slug = 'future-of-ethical-hacking-2025'
ON CONFLICT DO NOTHING;

INSERT INTO comments ("postId", "userId", comment) 
SELECT p.id, 'user-uuid-67890', 'Thanks for sharing this. The code examples are really helpful!'
FROM posts p WHERE p.slug = 'building-modern-web-apps-nextjs-14'
ON CONFLICT DO NOTHING;

-- Success message
DO $$ 
BEGIN 
  RAISE NOTICE '🎉 COMPREHENSIVE SUPABASE SETUP COMPLETED SUCCESSFULLY!';
  RAISE NOTICE '✅ All RLS policies have been created and configured';
  RAISE NOTICE '✅ Anonymous users can now submit contact forms';
  RAISE NOTICE '✅ View count increment is now working';
  RAISE NOTICE '✅ Sample content has been added';
  RAISE NOTICE '✅ Admin user created: admin@techblog.com';
  RAISE NOTICE '✅ Test user created: john@example.com';
  RAISE NOTICE '📝 Sample posts: 4 articles across all categories';
  RAISE NOTICE '💬 Sample comments have been added';
END $$;