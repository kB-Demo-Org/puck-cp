# Pantheon Deployment FAQ

Common issues and solutions when deploying Next.js applications to Pantheon's infrastructure (Google Cloud Platform).

## Table of Contents
- [Build Issues](#build-issues)
- [Turbopack Compatibility](#turbopack-compatibility)
- [Node Modules & Caching](#node-modules--caching)
- [Database Storage](#database-storage)
- [Environment Variables](#environment-variables)
- [Best Practices](#best-practices)

---

## Build Issues

### Issue: "Could not find a production build in the '.next' directory"

**Symptoms:**
```
error: Could not find a production build in the '.next' directory.
Try building your app with 'next build'
```

**Cause:** Deployment platform runs `yarn install` then immediately `yarn start`, but never runs `yarn build`.

**Solution:** Add `postinstall` script to automatically build after installing dependencies:

```json
{
  "scripts": {
    "postinstall": "next build"
  }
}
```

**Status:** ✅ Fixed in commit `617fc0c`

---

## Turbopack Compatibility

### Issue: Turbopack Symlink Error on Google Cloud Buildpacks

**Symptoms:**
```
Error [TurbopackInternalError]: Symlink node_modules is invalid,
it points out of the filesystem root
```

**Cause:**
- Next.js 16 uses Turbopack as the default bundler for production builds
- Google Cloud Buildpacks installs node_modules to a custom location with symlinks:
  ```
  --modules-folder=/layers/google.nodejs.yarn/yarn_modules/node_modules
  ```
- Turbopack cannot handle symlinked node_modules that point outside the filesystem root

**Attempted Solutions that DIDN'T Work:**
1. ❌ `project.toml` with `GOOGLE_NODEJS_INSTALL_YARN_NO_MODULES_FOLDER=true` (ignored by buildpack)
2. ❌ Environment variable `TURBOPACK=0` in Next.js 16 (no effect)
3. ❌ `next.config.js` with `experimental.turbo: false` (not supported in Next.js 16)
4. ❌ `--no-turbopack` flag (doesn't exist in Next.js 16)

**Working Solution:** Downgrade to Next.js 15.x

Next.js 15 uses Webpack as the default bundler for production builds (Turbopack is opt-in for dev mode only). Webpack handles symlinked node_modules correctly.

```json
{
  "dependencies": {
    "next": "15.5.9"
  }
}
```

**Status:** ✅ Fixed in commit `5378fb6`

**Why Next.js 15:**
- Webpack is stable and battle-tested with various build environments
- No symlink issues on Google Cloud Platform
- Compatible with all deployment platforms
- Turbopack in Next.js 16 is still experimental for production
- Security patches continue for Next.js 15.x

---

## Node Modules & Caching

### Issue: Google Cloud Buildpack Custom Node Modules Location

**Observation:**
Google Cloud Buildpacks uses a custom modules folder location:
```bash
yarn install --modules-folder=/layers/google.nodejs.yarn/yarn_modules/node_modules
```

This creates symlinks from the project's `node_modules` to the layer cache location.

**Why This Happens:**
- Buildpacks cache dependencies in layers to speed up subsequent builds
- Symlinks allow sharing cached modules across builds
- This is a performance optimization for Google Cloud

**Impact:**
- ✅ Works fine with Webpack (Next.js 15)
- ❌ Breaks with Turbopack (Next.js 16)
- ⚠️ Some tools may have issues resolving dependencies through symlinks

**Recommendation:** Use Next.js 15 until Turbopack better supports non-standard module locations.

---

## Missing Middleware

### Issue: Edit Routes Return 404

**Symptoms:**
- Visiting any page with `/edit` suffix shows Next.js 404 page
- Header/navigation renders but content area shows "404 | This page could not be found"
- Occurs both locally and on Pantheon

**Cause:**
- The `middleware.ts` file was missing from the project root
- Puck's architecture requires middleware to rewrite `/edit` URLs to the `/puck/[...puckPath]` route
- Without middleware, Next.js cannot find the edit routes

**Solution:** Create `middleware.ts` in project root

```typescript
import { NextRequest, NextResponse } from "next/server";

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Block direct access to /puck routes
  if (pathname.startsWith("/puck")) {
    return NextResponse.rewrite(new URL("/404", request.url));
  }

  // Rewrite /edit URLs to the Puck editor route
  if (pathname.endsWith("/edit")) {
    const puckPath = pathname.replace(/\/edit$/, "");
    return NextResponse.rewrite(new URL(`/puck${puckPath}`, request.url));
  }

  return NextResponse.next();
}
```

**Status:** ✅ Fixed in commit `be92514`

**How It Works:**
- Intercepts all requests ending in `/edit`
- Rewrites them to `/puck/[...puckPath]` which loads the Puck editor
- Blocks direct access to `/puck` routes for security (except `/puck/api`)
- Allows static pages to remain separate from dynamic editor routes

**Important:** The middleware must allow `/puck/api` to pass through, otherwise the Publish button won't work. The correct order is:
1. Check for `/puck/api` first - allow it
2. Then block other `/puck` routes
3. Finally handle `/edit` rewrites

### Related Issue: Publish Button Doesn't Save Changes

**Symptoms:**
- Clicking "Publish" in Puck editor doesn't save changes
- No error messages shown in the UI
- Changes are lost when navigating away
- Browser console shows 404 errors for `/puck/api`

**Cause:**
- Middleware blocking `/puck/api` endpoint
- The initial middleware blocked ALL `/puck` routes without exception
- Publish button POSTs to `/puck/api` which was being rewritten to 404

**Solution:**
Add exception for `/puck/api` before the general `/puck` block (see middleware code above)

**Status:** ✅ Fixed in commit `[pending]`

---

## CSS Build Dependencies

### Issue: Cannot Find Module '@tailwindcss/postcss'

**Symptoms:**
```
Error: Cannot find module '@tailwindcss/postcss'
Require stack:
- /layers/google.nodejs.yarn/yarn_modules/node_modules/next/dist/build/webpack/config/blocks/css/plugins.js
```

**Cause:**
- CSS processing dependencies (Tailwind, PostCSS, Autoprefixer) were in `devDependencies`
- Google Cloud Buildpacks may run `yarn install --production` which skips devDependencies
- These packages are required at build time for CSS compilation

**Solution:** Move CSS build tools to `dependencies`

```json
{
  "dependencies": {
    "@tailwindcss/postcss": "^4.1.18",
    "autoprefixer": "^10.4.23",
    "postcss": "^8.5.6",
    "tailwindcss": "^4.1.18"
  }
}
```

**Status:** ✅ Fixed in commit `[pending]`

**Why This Works:**
- Build-time dependencies must be available in production builds
- TypeScript and type definitions can remain in devDependencies (compile-time only)
- Ensures CSS processing works in all deployment environments

---

## Database Storage

### Issue: File-Based Storage Doesn't Work in Production

**Symptoms:**
- Pages return 404 errors even though they should exist
- Publish button appears to work but changes don't persist after redeployment
- Server logs show "database.json" not found

**Cause:**
- Pantheon (and most cloud platforms) use **ephemeral file systems**
- Files written during runtime are lost when the container restarts
- File systems are often **read-only** in production
- Multi-instance deployments can't share a single file

**Solution:** Use Supabase (PostgreSQL) for persistent database storage

This application uses **Supabase** to store Puck page data. This is **required** for production deployments.

**Setup Steps:**
1. Create free Supabase account at [supabase.com](https://supabase.com)
2. Create a new project
3. Run SQL schema from [STORAGE-OPTIONS.md](./STORAGE-OPTIONS.md)
4. Add Supabase environment variables (see below)
5. Migrate existing data: `npx tsx scripts/migrate-to-supabase.ts`

**Why Supabase:**
- ✅ Free tier: 500MB storage, 2GB bandwidth
- ✅ Works with all cloud platforms (Pantheon, Vercel, Netlify, etc.)
- ✅ Automatic connection pooling
- ✅ Built-in authentication support
- ✅ Real-time subscriptions (future feature)

**Status:** ✅ Implemented in commit `de34e7f`

See [STORAGE-OPTIONS.md](./STORAGE-OPTIONS.md) for detailed setup instructions and alternative database options.

---

## Environment Variables

### Required Variables

Set these in your Pantheon/Google Cloud deployment:

**Pantheon Content Publisher:**
```bash
PCC_SITE_ID=your_pantheon_site_id
PCC_TOKEN=your_pantheon_api_token
PCC_COLLECTION_ID=your_collection_id
```

**Supabase (Database - Required):**
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

⚠️ **IMPORTANT**: Never commit the `SUPABASE_SERVICE_ROLE_KEY` to version control. It should only be set as an environment variable in your deployment platform.

### project.toml Configuration

Current minimal configuration for Pantheon deployments:

```toml
[[build.env]]
name = "GOOGLE_NODEJS_RUN_BUILD"
value = "true"

[[build.env]]
name = "NODE_ENV"
value = "production"
```

**Note:** Additional environment variables for disabling custom modules folder or Turbopack are NOT needed when using Next.js 15.

---

## Best Practices

### 1. Use Next.js 15 for Pantheon Deployments

**Current Recommendation:** Next.js 15.5.9 (or latest 15.x patch)

✅ **Pros:**
- Stable Webpack builds work with all platforms
- No symlink issues
- Security patches still active
- Proven compatibility with Google Cloud Buildpacks

❌ **Avoid:** Next.js 16.x until Turbopack symlink handling improves

### 2. Enable Standalone Output

Configure `next.config.js` for optimized serverless/container deployments:

```js
module.exports = {
  output: 'standalone',
}
```

This creates an optimized build in `.next/standalone` with minimal dependencies.

### 3. Test Locally with Docker

Use the provided Dockerfile to replicate the production environment:

```bash
docker-compose build
docker-compose up
```

This catches build issues before deploying to Pantheon.

### 4. Postinstall Script

Always include a postinstall script for automatic builds:

```json
{
  "scripts": {
    "postinstall": "next build"
  }
}
```

### 5. Security Updates

Monitor Next.js security advisories and update regularly:
- Check: https://nextjs.org/blog
- Subscribe to GitHub security advisories
- Run `yarn outdated` regularly

---

## Troubleshooting Checklist

When deployment fails, check in this order:

1. **Is Next.js version 15.x?**
   - ✅ Yes → Continue
   - ❌ No → Downgrade to 15.5.9

2. **Does package.json have postinstall script?**
   - ✅ Yes → Continue
   - ❌ No → Add `"postinstall": "next build"`

3. **Are environment variables set?**
   - Check `PCC_SITE_ID`, `PCC_TOKEN`, `PCC_COLLECTION_ID`
   - Verify in deployment platform dashboard

4. **Does build work locally?**
   - Run `yarn build` locally
   - If it fails locally, fix code before deploying
   - If it works locally but fails on Pantheon, check environment differences

5. **Try Docker build**
   - `docker-compose build`
   - Replicates production environment
   - Catches platform-specific issues

---

## Common Error Messages

| Error | Cause | Solution |
|-------|-------|----------|
| "Could not find a production build in the '.next' directory" | No build step ran | Add postinstall script |
| "Symlink node_modules is invalid" | Next.js 16 Turbopack + symlinked modules | Downgrade to Next.js 15 |
| "Cannot find module '@tailwindcss/postcss'" | CSS dependencies in devDependencies | Move to dependencies |
| 404 on `/edit` routes | Missing middleware.ts | Create middleware for URL rewrites |
| Publish button doesn't save | Middleware blocking `/puck/api` | Allow `/puck/api` in middleware |
| "Failed to fetch articles" | Missing environment variables | Set PCC credentials |
| "Module not found" during build | Dependency issue | Check package.json, run `yarn install` |
| Build timeout | Build takes too long | Optimize dependencies, check for infinite loops |

---

## Version History

- **Next.js 16.1.4** (Initial attempt) - ❌ Turbopack symlink errors
- **Next.js 15.1.6** (Downgraded) - ⚠️ Security vulnerability
- **Next.js 15.5.9** (Current) - ✅ Stable, patched, working

---

## Future Considerations

When considering Next.js 16 in the future:

1. **Monitor Turbopack improvements**
   - Check release notes for symlink handling fixes
   - Test with Docker build before deploying

2. **Alternative build methods**
   - Consider using `output: 'export'` for static sites
   - Evaluate other deployment platforms if Pantheon still has issues

3. **Google Cloud Buildpack updates**
   - Watch for buildpack updates that might change node_modules handling
   - Test new buildpack versions in staging first

---

## Additional Resources

- [Next.js Deployment Documentation](https://nextjs.org/docs/deployment)
- [Google Cloud Buildpacks](https://github.com/GoogleCloudPlatform/buildpacks)
- [Pantheon Documentation](https://docs.pantheon.io/)
- [Next.js Security Advisories](https://github.com/vercel/next.js/security/advisories)

---

## Getting Help

If you encounter issues not covered here:

1. Check build logs for specific error messages
2. Test with Docker locally first
3. Verify environment variables are set correctly
4. Review recent commits for breaking changes
5. Consult DEPLOYMENT.md for platform-specific guidance

**Last Updated:** 2026-01-23
**Maintained By:** Development Team
