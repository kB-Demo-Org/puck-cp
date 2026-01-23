# Deployment Guide

This document explains how to deploy the Puck + Pantheon Content Publisher application and test deployments locally.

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
  puck-cp:test
```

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

```bash
PCC_SITE_ID=your_pantheon_site_id
PCC_TOKEN=your_pantheon_api_token
PCC_COLLECTION_ID=Hb5wmJiWkamV52CMeBn2
```

### Deploy to Cloud Run

```bash
gcloud run deploy puck-cp \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars PCC_SITE_ID=your_site_id,PCC_TOKEN=your_token,PCC_COLLECTION_ID=Hb5wmJiWkamV52CMeBn2
```

### Deploy to App Engine

Create `app.yaml`:
```yaml
runtime: nodejs22
env: standard
instance_class: F2

env_variables:
  PCC_SITE_ID: "your_site_id"
  PCC_TOKEN: "your_token"
  PCC_COLLECTION_ID: "Hb5wmJiWkamV52CMeBn2"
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
```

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

If articles don't load:

**Solution**: Ensure all required environment variables are set in your deployment platform.

## Performance Optimization

The application uses:
- **Standalone output**: Optimized for serverless/container deployments
- **ISR (Incremental Static Regeneration)**: Articles revalidate every 60 seconds
- **Static generation**: Article pages pre-rendered at build time

## Security Notes

⚠️ **IMPORTANT**: Add authentication to `/edit` routes before deploying to production!

The Puck editor is currently public. See README.md for implementation guidance.
