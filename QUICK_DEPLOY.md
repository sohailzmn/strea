# Quick Deployment Guide

## 🚀 Fastest Way to Deploy

### Frontend (Netlify) - 5 minutes

1. **Build your frontend:**
   ```bash
   npm run build
   ```

2. **Go to [app.netlify.com](https://app.netlify.com)**
   - Sign up/login
   - Click "Add new site" → "Import an existing project"
   - Connect GitHub/GitLab/Bitbucket
   - Select your repository
   - Build settings:
     - Build command: `npm run build`
     - Publish directory: `dist`
   - Environment variables:
     - `VITE_API_URL` = `https://your-backend.railway.app` (get this after backend deploy)

3. **Deploy!** Netlify will automatically build and deploy.

### Backend (Railway) - 5 minutes

1. **Go to [railway.app](https://railway.app)**
   - Sign up with GitHub
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your repository

2. **Configure:**
   - Railway auto-detects .NET
   - If needed, set root directory to `StreamingAPI`

3. **Add Environment Variables:**
   ```
   Cors__AllowedOrigins__0=https://your-netlify-app.netlify.app
   ```

4. **Get your URL:** Railway gives you `https://xxx.railway.app`

5. **Update Netlify:** Add `VITE_API_URL` with your Railway URL

## Manual Alternative

Don't have Git? Deploy manually:

**Frontend:**
1. Run `npm run build`
2. Go to Netlify
3. Drag & drop the `dist` folder

**Backend:**
- Use Railway's GitHub integration (recommended)
- Or use Fly.io with CLI: `fly launch`

## Environment Variables Reference

### Frontend (Netlify)
```
VITE_API_URL=https://your-backend.railway.app
```

### Backend (Railway)
```
Cors__AllowedOrigins__0=https://your-app.netlify.app
```

## Testing After Deployment

1. Open your Netlify URL
2. Check browser console for errors
3. Try searching for a series
4. Test video playback

## Troubleshooting

**CORS Errors:**
- Make sure your backend CORS includes your Netlify URL
- Check Railway environment variables

**404 Errors:**
- Verify `VITE_API_URL` is set correctly in Netlify
- Check that backend is running on Railway

**Build Errors:**
- Check Netlify build logs
- Make sure `package.json` has correct build script

