# Deployment Guide

This guide explains how to deploy your streaming application to production.

## Architecture Overview

Your application consists of two parts:
1. **Frontend** (React + Vite) - Can be deployed to Netlify, Vercel, etc.
2. **Backend** (ASP.NET Core) - Needs a platform that supports .NET

## Frontend Deployment (Netlify)

### Prerequisites
- Git repository (GitHub, GitLab, or Bitbucket)
- Netlify account (free at [netlify.com](https://netlify.com))

### Steps

1. **Prepare your frontend:**
   ```bash
   npm run build
   ```
   This creates a `dist` folder with your production-ready files.

2. **Create a `.env.production` file** (optional, can also use Netlify's UI):
   ```
   VITE_API_URL=https://your-backend-url.com
   ```

3. **Create `netlify.toml`** (see below)

4. **Push to Git:**
   ```bash
   git add .
   git commit -m "Prepare for deployment"
   git push origin main
   ```

5. **Deploy on Netlify:**
   - Go to [app.netlify.com](https://app.netlify.com)
   - Click "Add new site" → "Import an existing project"
   - Connect your Git repository
   - Configure build settings:
     - **Build command:** `npm run build`
     - **Publish directory:** `dist`
   - Add environment variable:
     - Key: `VITE_API_URL`
     - Value: `https://your-backend-url.com` (see backend deployment)
   - Click "Deploy site"

### Manual Deployment Alternative

1. Build your project:
   ```bash
   npm run build
   ```

2. Go to [app.netlify.com](https://app.netlify.com)

3. Drag and drop the `dist` folder onto Netlify's deploy area

## Backend Deployment Options

Netlify doesn't support .NET backends. Use one of these alternatives:

### Option 1: Railway (Recommended - Easy & Free Tier)

1. Go to [railway.app](https://railway.app) and sign up
2. Click "New Project" → "Deploy from GitHub"
3. Select your repository
4. Railway auto-detects .NET projects
5. Set environment variables if needed
6. Deploy!

### Option 2: Fly.io (Free Tier Available)

1. Install Fly CLI: `iwr https://fly.io/install.ps1 -useb | iex`
2. Login: `fly auth login`
3. Initialize: `fly launch` (in StreamingAPI directory)
4. Deploy: `fly deploy`

### Option 3: Render.com (Free Tier Available)

1. Go to [render.com](https://render.com) and sign up
2. Click "New" → "Web Service"
3. Connect your repository
4. Configure:
   - **Environment:** .NET
   - **Build Command:** `dotnet build`
   - **Start Command:** `dotnet run`
   - **Root Directory:** `StreamingAPI`

### Option 4: Azure App Service

1. Go to [portal.azure.com](https://portal.azure.com)
2. Create new App Service
3. Configure for .NET
4. Deploy via Git or VS Code

## Configuration Files

### netlify.toml
See `netlify.toml` file in root directory.

### Environment Variables

**Frontend (Netlify):**
- `VITE_API_URL` - Your backend URL (e.g., `https://your-app.railway.app`)

**Backend (Railway/Fly/Render):**
- `SerienStream:HostUrl` (optional, defaults to `https://s.to/`)
- `SerienStream:Site` (optional, defaults to `serie`)
- `ASPNETCORE_URLS` - Set to use your platform's URL

## CORS Configuration

Make sure your backend allows requests from your frontend domain:

In `StreamingAPI/Program.cs`, update the CORS policy:
```csharp
policy.WithOrigins("https://your-netlify-app.netlify.app")
```

Or use:
```csharp
policy.AllowAnyOrigin() // Less secure but easier for development
```

## Post-Deployment Checklist

- [ ] Backend is deployed and accessible
- [ ] Frontend `VITE_API_URL` points to backend
- [ ] CORS is configured correctly
- [ ] Test search functionality
- [ ] Test video playback
- [ ] Verify suggestions work

## Custom Domain

Both Netlify and backend platforms support custom domains. Check their respective documentation for setup.

