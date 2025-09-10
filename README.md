# Tech Blog Platform

A comprehensive, production-ready blog platform built with Next.js 14, Supabase, and modern web technologies. Perfect for sharing knowledge about coding, ethical hacking, and AI technology.

## 🌟 Features

### 🎨 Design & UI
- **Modern Design**: Clean, professional interface inspired by Medium/Dev.to
- **Responsive Layout**: Fully responsive across all devices
- **Dark/Light Theme**: Toggle between themes with smooth transitions
- **Animations**: Smooth Framer Motion animations throughout
- **Beautiful Typography**: Optimized reading experience

### 📝 Content Management
- **Rich Text Editor**: TipTap editor with syntax highlighting
- **Code Syntax Highlighting**: Support for multiple programming languages
- **Image Support**: Easy image embedding and optimization
- **Categories**: Organized content (Coding, Ethical Hacking, AI Technology)
- **Tags System**: Flexible tagging for better organization
- **SEO Optimized**: Clean URLs and meta tags

### 👥 User System
- **Authentication**: Email/password and Google OAuth via Supabase
- **User Roles**: Admin and regular user permissions
- **Profile Management**: User profiles with avatars
- **Comments System**: Threaded comments on blog posts
- **Like System**: Users can like/unlike posts

### 🔐 Admin Features
- **Admin Dashboard**: Comprehensive management interface
- **Post Management**: Create, edit, delete, and publish posts
- **Comment Moderation**: Review and manage comments
- **Contact Messages**: Handle contact form submissions
- **Analytics**: View counts, engagement metrics
- **User Management**: Admin role assignment

### 📊 Analytics & Engagement
- **View Tracking**: Automatic page view counting
- **Like/Unlike**: Post engagement tracking
- **Comment System**: User discussions and feedback
- **Contact Forms**: Direct communication channel
- **Search Functionality**: Full-text search across posts

## 🚀 Tech Stack

### Frontend
- **Next.js 14**: React framework with App Router
- **TailwindCSS**: Utility-first CSS framework
- **Framer Motion**: Animation library
- **shadcn/ui**: Modern UI component library
- **TipTap**: Rich text editor with extensions
- **Lucide React**: Beautiful icons

### Backend
- **Supabase**: Backend-as-a-Service
  - PostgreSQL database
  - Authentication system
  - Row Level Security (RLS)
  - Real-time subscriptions

### Development Tools
- **TypeScript Ready**: Easy migration to TypeScript
- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Git**: Version control

## 📁 Project Structure

```
/app
├── app/                          # Next.js App Router
│   ├── api/[[...path]]/         # API routes
│   ├── auth/                    # Authentication pages
│   ├── admin/                   # Admin dashboard
│   ├── blog/[slug]/            # Dynamic blog post pages
│   ├── categories/             # Categories page
│   ├── about/                  # About page
│   ├── contact/                # Contact page
│   ├── page.js                 # Home page
│   ├── layout.js               # Root layout
│   └── globals.css             # Global styles
├── components/                  # Reusable components
│   ├── ui/                     # shadcn/ui components
│   ├── navigation.js           # Navigation component
│   ├── theme-provider.js       # Theme context
│   └── tiptap-editor.js        # Rich text editor
├── lib/                        # Utility functions
│   ├── supabase.js            # Supabase client
│   ├── auth.js                # Authentication helpers
│   └── utils.js               # General utilities
└── public/                     # Static assets
```

## 🗄️ Database Schema

### Tables
- **users**: User accounts and profiles
- **posts**: Blog articles with metadata
- **comments**: User comments on posts
- **contacts**: Contact form submissions
- **post_likes**: Like tracking for posts

### Features
- Row Level Security (RLS) policies
- Automatic timestamps
- Foreign key relationships
- Indexes for performance

## 🛠️ Setup Instructions

### 1. Prerequisites
- Node.js 18+ installed
- Supabase account
- Google Cloud Console account (for OAuth)

### 2. Database Setup
1. Create a new Supabase project
2. Run the SQL script from `/app/comprehensive-supabase-fix.sql`
3. Verify tables and policies are created

### 3. Environment Configuration
Add to your `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Google OAuth Setup
Follow the detailed instructions in `/app/GOOGLE_OAUTH_SETUP.md`

### 5. Install Dependencies
```bash
yarn install
```

### 6. Run Development Server
```bash
yarn dev
```

## 🔧 Configuration

### Supabase Setup
1. **Database**: PostgreSQL with RLS enabled
2. **Authentication**: Email/password + Google OAuth
3. **Storage**: For file uploads (optional)
4. **Edge Functions**: For advanced features (optional)

### Theme Configuration
The app supports both light and dark themes with automatic system detection.

### Admin Access
- Create your first admin user through the signup flow
- Update their role to 'admin' in the Supabase users table
- Access the admin dashboard at `/admin`

## 📱 Pages & Routes

- `/` - Homepage with featured and latest posts
- `/blog/[slug]` - Individual blog post pages
- `/categories` - Browse posts by category
- `/about` - About the author
- `/contact` - Contact form
- `/auth/login` - User login
- `/auth/signup` - User registration
- `/admin` - Admin dashboard (admin only)
- `/admin/new-post` - Create new post (admin only)

## 🎯 Usage

### For Readers
- Browse articles by category
- Search for specific content
- Create account to comment and like posts
- Contact the author through the contact form

### For Admins
- Access admin dashboard after login
- Create, edit, and manage blog posts
- Moderate comments and user interactions
- View analytics and engagement metrics
- Manage contact form submissions

## 🔐 Security Features

- Row Level Security (RLS) policies
- Input validation and sanitization
- CSRF protection
- Secure authentication flows
- Environment variable protection

## 🚀 Deployment

### Recommended Platforms
- **Vercel**: Optimal for Next.js applications
- **Netlify**: Alternative with good Next.js support
- **Railway**: Full-stack deployment option

### Environment Variables
Ensure all environment variables are set in your deployment platform.

## 📈 Performance

- Server-side rendering (SSR)
- Static site generation (SSG) where applicable
- Image optimization
- Code splitting and lazy loading
- Database query optimization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 📞 Support

For support, please use the contact form in the application or open an issue on GitHub.

---

**Built with ❤️ by Ritik Pal**

*A modern tech blog platform for sharing knowledge about coding, ethical hacking, and AI technology.*