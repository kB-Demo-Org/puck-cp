# Deployment Guide

This document explains how to deploy the Puck + Pantheon Content Publisher application and test deployments locally.

## Prerequisites

Before deploying, you'll need:

1. **Pantheon Content Publisher Account**
   - Site ID, API Token, and Collection ID
   - Get these from your Pantheon dashboard

2. **Supabase Account** (for database storage)
   - Free account at [supabase.com](https://supabase.com)
   - Create a project and get your credentials
   - Run the SQL schema from [STORAGE-OPTIONS.md](./STORAGE-OPTIONS.md#option-1-supabase-postgresql--recommended)

3. **Environment Variables**
   - See [Environment Variables Required](#environment-variables-required) below

## Local Testing with Docker

To replicate the production deployment environment locally:

### Prerequisites
- Docker installed
- Docker Compose installed
- `.env.local` file with Pantheon credentials

### Build and Run

```bash
# Build the Docker image
docker-compose build

# Run the container
docker-compose up

# Or run in detached mode
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the container
docker-compose down
```

The application will be available at `http://localhost:3000`

### Testing the Build Only

```bash
# Build without running
docker build -t puck-cp:test .

# Run the built image
docker run -p 3000:3000 \
  -e PCC_SITE_ID=your_site_id \
  -e PCC_TOKEN=your_token \
  -e PCC_COLLECTION_ID=Hb5wmJiWkamV52CMeBn2 \
  -e NEXT_PUBLIC_SUPABASE_URL=your_supabase_url \
  -e NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key \
  -e SUPABASE_SERVICE_ROLE_KEY=your_service_role_key \
  puck-cp:test
```

## Database Storage

This application uses **Supabase** (PostgreSQL) for storing Puck page data. This is required because file-based storage doesn't work on cloud platforms like Pantheon, Vercel, or Netlify.

### Why Supabase?

- ✅ **Free tier**: 500MB storage, 2GB bandwidth, unlimited API requests
- ✅ **Persistent**: Data survives redeployments
- ✅ **Scalable**: Handles any number of pages
- ✅ **Built-in auth**: Can add authentication later

### Setup Instructions

1. Create a free Supabase account at [supabase.com](https://supabase.com)
2. Create a new project
3. Go to SQL Editor and run the schema from [STORAGE-OPTIONS.md](./STORAGE-OPTIONS.md)
4. Get your credentials from Project Settings → API
5. Add environment variables to your deployment platform

See [STORAGE-OPTIONS.md](./STORAGE-OPTIONS.md) for detailed setup instructions and alternative storage options.

## Google Cloud Platform Deployment

### Configuration Files

- **`project.toml`**: Buildpack configuration that prevents symlink issues
- **`next.config.js`**: Enables standalone output for optimized deployments
- **`package.json`**: Includes postinstall script to build after dependency installation

### Key Settings

The `project.toml` file includes:
```toml
[[build.env]]
name = "GOOGLE_NODEJS_INSTALL_YARN_NO_MODULES_FOLDER"
value = "true"
```

This prevents the buildpack from using a custom modules folder with symlinks, which fixes the Turbopack error.

### Environment Variables Required

Set these in your deployment platform:

**Pantheon Content Publisher:**
```bash
PCC_SITE_ID=your_pantheon_site_id
PCC_TOKEN=your_pantheon_api_token
PCC_COLLECTION_ID=Hb5wmJiWkamV52CMeBn2
```

**Supabase (Database Storage):**
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

⚠️ **IMPORTANT**: The `SUPABASE_SERVICE_ROLE_KEY` is a secret and should never be exposed to the client. Only use it in server-side code and secure environment variables.

See [STORAGE-OPTIONS.md](./STORAGE-OPTIONS.md) for Supabase setup instructions.

### Deploy to Cloud Run

```bash
gcloud run deploy puck-cp \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars \
PCC_SITE_ID=your_site_id,\
PCC_TOKEN=your_token,\
PCC_COLLECTION_ID=your_collection_id,\
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url,\
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key,\
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### Deploy to App Engine

Create `app.yaml`:
```yaml
runtime: nodejs22
env: standard
instance_class: F2

env_variables:
  # Pantheon Content Publisher
  PCC_SITE_ID: "your_site_id"
  PCC_TOKEN: "your_token"
  PCC_COLLECTION_ID: "your_collection_id"

  # Supabase
  NEXT_PUBLIC_SUPABASE_URL: "your_supabase_url"
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "your_anon_key"
  SUPABASE_SERVICE_ROLE_KEY: "your_service_role_key"
```

Deploy:
```bash
gcloud app deploy
```

## Vercel Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables
vercel env add PCC_SITE_ID
vercel env add PCC_TOKEN
vercel env add PCC_COLLECTION_ID
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
```

Alternatively, add them in the Vercel dashboard under Project Settings → Environment Variables.

## Troubleshooting

### Turbopack Symlink Error

If you see:
```
Error [TurbopackInternalError]: Symlink node_modules is invalid, it points out of the filesystem root
```

**Solution**: The `project.toml` file should prevent this. Ensure it exists and the buildpack respects it.

### Build Not Running

If deployment fails with "Could not find a production build":

**Solution**: The `postinstall` script in package.json should run automatically. Verify your deployment platform runs npm/yarn hooks.

### Missing Environment Variables

If articles don't load or pages return 500 errors:

**Solution**: Ensure all required environment variables are set in your deployment platform. Check server logs for messages like "Cannot find module" or "Supabase error".

### Supabase Connection Issues

If you see errors like "Failed to fetch page from Supabase":

**Causes:**
- Missing or incorrect Supabase credentials
- Supabase project is paused (free tier auto-pauses after 7 days of inactivity)
- Network connectivity issues

**Solutions:**
1. Verify environment variables are correct in deployment platform
2. Check Supabase dashboard - project should be "Active" (not "Paused")
3. Test Supabase connection locally with same credentials
4. Check server logs for detailed error messages

### Database Not Found Errors

If pages show 404 even though they should exist:

**Cause:** Data hasn't been migrated to Supabase

**Solution:** Run the migration script locally:
```bash
npx tsx scripts/migrate-to-supabase.ts
```

Then verify data in Supabase dashboard under Table Editor → puck_pages.

## Performance Optimization

The application uses:
- **Standalone output**: Optimized for serverless/container deployments
- **ISR (Incremental Static Regeneration)**: Articles revalidate every 60 seconds
- **Static generation**: Article pages pre-rendered at build time
- **Supabase connection pooling**: Efficient database queries with automatic connection management
- **Edge-compatible**: Works on edge runtimes (Vercel Edge, Cloudflare Workers, etc.)

## Security Notes

⚠️ **IMPORTANT**: Add authentication to `/edit` routes before deploying to production!

The Puck editor is currently public. See README.md for implementation guidance.
