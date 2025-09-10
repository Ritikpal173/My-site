# Google OAuth Setup Instructions

## Step 1: Create Google OAuth Application

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Sign in with your Google account

2. **Create a New Project (if needed)**
   - Click "Select a project" → "New Project"
   - Name: "Tech Blog Platform"
   - Click "Create"

3. **Enable Google+ API**
   - Go to "APIs & Services" → "Library"
   - Search for "Google+ API"
   - Click on it and press "Enable"

4. **Configure OAuth Consent Screen**
   - Go to "APIs & Services" → "OAuth consent screen"
   - Choose "External" user type
   - Fill in required fields:
     - App name: "Tech Blog Platform"
     - User support email: your email
     - Developer contact email: your email
   - Add scopes: `email`, `profile`
   - Save and continue

5. **Create OAuth 2.0 Credentials**
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth 2.0 Client ID"
   - Application type: "Web application"
   - Name: "Tech Blog Platform Web Client"
   - Authorized JavaScript origins:
     - `http://localhost:3000` (for development)
     - `https://hackcode-blog.preview.emergentagent.com` (for production)
   - Authorized redirect URIs:
     - `http://localhost:3000/auth/callback` (for development)
     - `https://hackcode-blog.preview.emergentagent.com/auth/callback` (for production)
   - Click "Create"

6. **Copy Your Credentials**
   - Copy the Client ID and Client Secret
   - You'll need these for Supabase configuration

## Step 2: Configure Supabase Google OAuth

1. **Go to Supabase Dashboard**
   - Visit: https://niykewkprzcimujcmtbv.supabase.co
   - Navigate to "Authentication" → "Providers"

2. **Enable Google Provider**
   - Find "Google" in the list
   - Toggle it to "Enabled"
   - Enter your Google OAuth credentials:
     - Client ID: (from Google Cloud Console)
     - Client Secret: (from Google Cloud Console)
   - Click "Save"

3. **Configure Redirect URLs**
   - In Supabase, go to "Authentication" → "URL Configuration"
   - Site URL: `https://hackcode-blog.preview.emergentagent.com`
   - Redirect URLs: Add these URLs:
     - `http://localhost:3000/auth/callback`
     - `https://hackcode-blog.preview.emergentagent.com/auth/callback`

## Step 3: Test Google OAuth

1. **Local Testing**
   - Make sure your app is running on `http://localhost:3000`
   - Go to the login page
   - Click "Continue with Google"
   - Complete the OAuth flow

2. **Production Testing**
   - Deploy your app to the production URL
   - Test the Google OAuth flow
   - Verify user creation in Supabase

## Environment Variables

No additional environment variables needed! Supabase handles the OAuth configuration through its dashboard.

## Troubleshooting

**Common Issues:**

1. **"redirect_uri_mismatch" Error**
   - Ensure redirect URIs in Google Console match exactly
   - Include both development and production URLs

2. **"unauthorized_client" Error**
   - Verify the Client ID is correct in Supabase
   - Make sure the OAuth consent screen is configured

3. **"access_denied" Error**
   - Check if your Google project is in "Testing" mode
   - Add test users in Google Console if needed

4. **User Not Created in Database**
   - Check Supabase Auth logs
   - Verify the `users` table trigger is working
   - Ensure RLS policies allow user creation

## Production Deployment Checklist

- [ ] Google OAuth credentials configured
- [ ] Supabase Google provider enabled
- [ ] Redirect URLs updated for production domain
- [ ] OAuth consent screen verified
- [ ] Test Google login flow
- [ ] Verify user creation in database
- [ ] Check user roles assignment

## Security Notes

- Keep your Google Client Secret secure
- Only add trusted redirect URIs
- Regularly review OAuth permissions
- Monitor authentication logs in Supabase

---

🎉 **Google OAuth is now ready for your Tech Blog Platform!**