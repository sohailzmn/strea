# Deploying Backend to Railway

Railway is the easiest option for deploying your .NET backend. Here's how:

## Step-by-Step Guide

### 1. Prepare Your Project

Make sure your `StreamingAPI` project is ready:
- It should be in the `StreamingAPI` folder
- It should have a valid `StreamingAPI.csproj` file

### 2. Create a Railway Account

1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub (recommended)

### 3. Deploy Your Backend

1. Click **"New Project"**
2. Select **"Deploy from GitHub repo"**
3. Select your repository
4. Railway will auto-detect your .NET project
5. Set the **Root Directory** to `StreamingAPI` if needed
6. Click **"Deploy"**

### 4. Configure Environment Variables

In Railway dashboard, go to your service → **Variables** tab:

- **CORS Origins**: Add your frontend URL
  ```
  Cors__AllowedOrigins__0=https://your-app.netlify.app
  ```
  (Railway uses `__` for nested config, so `Cors:AllowedOrigins:0` becomes `Cors__AllowedOrigins__0`)

### 5. Get Your Backend URL

After deployment, Railway gives you a URL like:
```
https://your-app.up.railway.app
```

Copy this URL - you'll need it for your frontend's `VITE_API_URL`.

### 6. Update Frontend Environment Variable

In Netlify (or your frontend host):
- Add environment variable: `VITE_API_URL`
- Value: `https://your-app.up.railway.app`

### 7. Update CORS in Backend

Edit `StreamingAPI/appsettings.Production.json` or use Railway's environment variables to add your Netlify domain.

## Railway Pricing

- **Free Tier**: $5/month credit (usually enough for small projects)
- **Hobby Plan**: $20/month for more resources

## Troubleshooting

- If build fails, check Railway logs
- Make sure `.NET 9.0` runtime is available on Railway
- Verify port configuration (Railway auto-assigns PORT environment variable)

