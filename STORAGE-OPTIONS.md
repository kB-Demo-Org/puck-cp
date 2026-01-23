# Puck Storage Options for Production

This document explores database storage solutions for Puck editor in production environments where file-based storage (`database.json`) won't work.

## The Problem

The current implementation uses `database.json` to store page data. This works locally but fails in production because:

- **Ephemeral file systems** - Files get wiped on redeploy (Vercel, Netlify, Pantheon)
- **Read-only file systems** - Many platforms mount apps as read-only
- **Multi-instance** - Multiple server instances can't share a file
- **No versioning** - Can't track change history or rollback

## Storage Requirements

For Puck, we need to store:
- **Page data** - JSON objects for each route (small, ~1-50KB per page)
- **Metadata** - Last updated, author, version
- **Publishing state** - Draft vs published versions

## Recommended Solutions

### Option 1: Supabase (PostgreSQL) ⭐ RECOMMENDED

**Best for:** Most production use cases, includes auth

**Pros:**
- ✅ Free tier: 500MB database, 2GB bandwidth, unlimited API requests
- ✅ Built-in authentication (JWT, Row Level Security)
- ✅ Real-time subscriptions (collaborative editing possible)
- ✅ TypeScript support
- ✅ Automatic API generation
- ✅ Dashboard for viewing/editing data
- ✅ Works with any hosting (Vercel, Netlify, Pantheon)

**Cons:**
- ⚠️ Requires external service dependency
- ⚠️ Cold start latency on free tier (~1-2s)

**Cost:** Free up to 500MB, then $25/month for Pro

**Implementation:**

```bash
# 1. Install Supabase client
npm install @supabase/supabase-js
```

```typescript
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Use service role for API routes
);

// Types
export interface PuckPage {
  id: string; // route path, e.g., "/"
  data: any; // Puck JSON data
  published_at: string;
  updated_at: string;
  created_by?: string;
}
```

```sql
-- Create table in Supabase SQL editor
CREATE TABLE puck_pages (
  id TEXT PRIMARY KEY,           -- Route path like "/" or "/about"
  data JSONB NOT NULL,            -- Puck page data
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id),
  CONSTRAINT valid_path CHECK (id ~ '^/.*$')
);

-- Create index for faster lookups
CREATE INDEX idx_puck_pages_updated ON puck_pages(updated_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE puck_pages ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can read published pages
CREATE POLICY "Public pages are viewable by everyone"
  ON puck_pages FOR SELECT
  USING (true);

-- Policy: Only authenticated users can modify pages
CREATE POLICY "Authenticated users can modify pages"
  ON puck_pages FOR ALL
  USING (auth.role() = 'authenticated');
```

```typescript
// app/puck/api/route.ts
import { supabase } from '@/lib/supabase';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const payload = await request.json();

  // Upsert (insert or update)
  const { error } = await supabase
    .from('puck_pages')
    .upsert({
      id: payload.path,
      data: payload.data,
      updated_at: new Date().toISOString(),
    });

  if (error) {
    console.error('Supabase error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Purge Next.js cache
  revalidatePath(payload.path);

  if (payload.path === '/articles/template') {
    revalidatePath('/articles/[id]', 'page');
  }

  return NextResponse.json({ status: 'ok' });
}
```

```typescript
// lib/get-page.ts (Server-side)
import { supabase } from './supabase';
import type { Data } from '@puckeditor/core';

export async function getPage(path: string): Promise<Data | null> {
  const { data, error } = await supabase
    .from('puck_pages')
    .select('data')
    .eq('id', path)
    .single();

  if (error || !data) {
    return null;
  }

  return data.data;
}
```

**Migration from database.json:**

```typescript
// scripts/migrate-to-supabase.ts
import fs from 'fs';
import { supabase } from '../lib/supabase';

async function migrate() {
  const fileData = JSON.parse(fs.readFileSync('database.json', 'utf-8'));

  for (const [path, data] of Object.entries(fileData)) {
    await supabase.from('puck_pages').upsert({
      id: path,
      data: data,
      updated_at: new Date().toISOString(),
    });
    console.log(`Migrated ${path}`);
  }
}

migrate();
```

---

### Option 2: Turso (libSQL/SQLite)

**Best for:** Edge-first apps, global distribution, SQLite fans

**Pros:**
- ✅ Free tier: 9GB storage, 1B row reads/month
- ✅ Edge database (low latency worldwide)
- ✅ SQLite-based (familiar, reliable)
- ✅ Embedded replicas for fast reads
- ✅ Great for read-heavy workloads

**Cons:**
- ⚠️ No built-in auth (need separate solution)
- ⚠️ SQL-based (more complex than REST)

**Cost:** Free up to 9GB, then $29/month

**Implementation:**

```bash
npm install @libsql/client
```

```typescript
// lib/turso.ts
import { createClient } from '@libsql/client';

export const turso = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!,
});

// Initialize table
export async function initDB() {
  await turso.execute(`
    CREATE TABLE IF NOT EXISTS puck_pages (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `);
}
```

```typescript
// app/puck/api/route.ts
import { turso } from '@/lib/turso';

export async function POST(request: Request) {
  const payload = await request.json();

  await turso.execute({
    sql: 'INSERT OR REPLACE INTO puck_pages (id, data, updated_at) VALUES (?, ?, ?)',
    args: [payload.path, JSON.stringify(payload.data), Date.now()],
  });

  revalidatePath(payload.path);
  return NextResponse.json({ status: 'ok' });
}
```

```typescript
// lib/get-page.ts
export async function getPage(path: string): Promise<Data | null> {
  const result = await turso.execute({
    sql: 'SELECT data FROM puck_pages WHERE id = ?',
    args: [path],
  });

  if (result.rows.length === 0) return null;
  return JSON.parse(result.rows[0].data as string);
}
```

---

### Option 3: Git-Based Storage (GitHub API)

**Best for:** Low-traffic sites, want version control built-in

**Pros:**
- ✅ Completely free
- ✅ Built-in versioning and history
- ✅ No external database needed
- ✅ Can review changes via PRs
- ✅ Audit trail of all edits

**Cons:**
- ⚠️ Slow (GitHub API rate limits)
- ⚠️ Not suitable for high-traffic sites
- ⚠️ Requires rebuild/redeploy for changes to take effect
- ⚠️ Complex implementation

**Cost:** Free forever

**Implementation:**

```bash
npm install @octokit/rest
```

```typescript
// lib/github-storage.ts
import { Octokit } from '@octokit/rest';

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

const owner = 'your-org';
const repo = 'your-repo';
const filePath = 'database.json';

export async function savePage(path: string, data: any) {
  // Get current file
  const { data: currentFile } = await octokit.repos.getContent({
    owner,
    repo,
    path: filePath,
  });

  const currentContent = JSON.parse(
    Buffer.from(currentFile.content, 'base64').toString()
  );

  // Update with new page
  currentContent[path] = data;

  // Commit changes
  await octokit.repos.createOrUpdateFileContents({
    owner,
    repo,
    path: filePath,
    message: `Update ${path} via Puck editor`,
    content: Buffer.from(JSON.stringify(currentContent, null, 2)).toString('base64'),
    sha: currentFile.sha,
  });

  // Trigger Vercel/Netlify rebuild webhook
  await fetch(process.env.DEPLOY_HOOK_URL!, { method: 'POST' });
}
```

---

### Option 4: Vercel KV / Vercel Postgres

**Best for:** Apps already deployed to Vercel

**Pros:**
- ✅ Integrated with Vercel deployments
- ✅ Zero-config setup
- ✅ Edge-optimized
- ✅ KV has generous free tier

**Cons:**
- ⚠️ Vercel-specific (vendor lock-in)
- ⚠️ Postgres has limited free tier

**Cost:**
- KV: Free tier with 256MB storage
- Postgres: $0.20/hour (~$144/month for always-on)

**Implementation:**

```bash
npm install @vercel/kv
```

```typescript
// app/puck/api/route.ts
import { kv } from '@vercel/kv';

export async function POST(request: Request) {
  const payload = await request.json();

  await kv.set(`puck:${payload.path}`, payload.data);

  revalidatePath(payload.path);
  return NextResponse.json({ status: 'ok' });
}
```

```typescript
// lib/get-page.ts
import { kv } from '@vercel/kv';

export async function getPage(path: string) {
  return await kv.get(`puck:${path}`);
}
```

---

### Option 5: Upstash Redis

**Best for:** Simple key-value needs, edge performance

**Pros:**
- ✅ Free tier: 10K commands/day
- ✅ Edge-compatible
- ✅ REST API (works anywhere)
- ✅ Very fast

**Cons:**
- ⚠️ Limited free tier for high-traffic sites
- ⚠️ Redis pricing can scale quickly

**Cost:** Free up to 10K commands/day, then $0.20 per 100K

---

## Comparison Table

| Solution | Free Tier | Auth Included | Complexity | Best For |
|----------|-----------|---------------|------------|----------|
| **Supabase** | 500MB | ✅ Yes | Low | Most use cases |
| **Turso** | 9GB | ❌ No | Medium | Edge apps |
| **Git-based** | Unlimited | ❌ No | High | Low traffic |
| **Vercel KV** | 256MB | ❌ No | Low | Vercel users |
| **Upstash Redis** | 10K/day | ❌ No | Low | Simple KV needs |

---

## Authentication Solutions

Since Puck editor is public by default, you need auth regardless of storage choice.

### Option 1: Supabase Auth (if using Supabase)

**Included with Supabase**, supports:
- Email/password
- Magic links
- OAuth (Google, GitHub, etc.)
- Row Level Security

```typescript
// middleware.ts
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });

  // Protect /edit routes
  if (req.nextUrl.pathname.endsWith('/edit')) {
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.redirect(new URL('/login', req.url));
    }
  }

  return res;
}
```

### Option 2: NextAuth.js (Platform agnostic)

**Works with any database**, supports many providers

```bash
npm install next-auth
```

```typescript
// app/api/auth/[...nextauth]/route.ts
import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async session({ session }) {
      // Add custom logic
      return session;
    },
  },
};

export const GET = NextAuth(authOptions);
export const POST = NextAuth(authOptions);
```

```typescript
// middleware.ts
import { withAuth } from 'next-auth/middleware';

export default withAuth({
  callbacks: {
    authorized: ({ token }) => !!token,
  },
});

export const config = {
  matcher: ['*/edit', '/puck/:path*'],
};
```

### Option 3: Simple Token Auth (Quick & dirty)

**For internal tools only**, not production-ready

```typescript
// middleware.ts
export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.endsWith('/edit')) {
    const token = request.cookies.get('auth_token');

    if (token?.value !== process.env.ADMIN_TOKEN) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }
}
```

---

## Recommendation for Pantheon Deployment

For deploying to Pantheon (Google Cloud Platform):

### Best Choice: **Supabase + Supabase Auth**

**Why:**
1. ✅ Free tier is generous (500MB)
2. ✅ Auth included (no separate service)
3. ✅ Works from any hosting platform
4. ✅ Easy migration from database.json
5. ✅ Row Level Security for fine-grained access control
6. ✅ REST API works great with Next.js API routes

**Setup steps:**
1. Create Supabase project (free)
2. Run SQL to create `puck_pages` table
3. Replace file-based `getPage()` with Supabase query
4. Replace `/puck/api/route.ts` to save to Supabase
5. Add Supabase Auth for `/edit` routes
6. Migrate `database.json` data to Supabase

**Environment variables for Pantheon:**
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=xxx
SUPABASE_ANON_KEY=xxx
```

### Alternative: **Turso** (if edge performance matters)

Use Turso if:
- You need global low-latency reads
- You have high read traffic
- You want SQLite familiarity

---

## Migration Path

To migrate from `database.json` to production storage:

1. **Set up chosen database** (Supabase recommended)
2. **Run migration script** to copy existing data
3. **Update `lib/get-page.ts`** to query database
4. **Update `app/puck/api/route.ts`** to save to database
5. **Add authentication** to protect `/edit` routes
6. **Test locally** with new storage
7. **Deploy to Pantheon** with environment variables
8. **Remove `database.json`** from repository

---

## Cost Estimates (Monthly)

### Low Traffic Site (<10K page views/month)
- **Supabase**: Free
- **Turso**: Free
- **Git-based**: Free
- **Vercel KV**: Free
- **Upstash**: Free

### Medium Traffic (100K page views/month)
- **Supabase**: Free (under 500MB)
- **Turso**: Free (under 1B reads)
- **Git-based**: Not suitable
- **Vercel KV**: ~$10
- **Upstash**: ~$20

### High Traffic (1M+ page views/month)
- **Supabase**: $25/month (Pro plan)
- **Turso**: Free (still under limits)
- **Vercel KV**: ~$50
- **Upstash**: ~$100

---

## Next Steps

1. Choose storage solution (Supabase recommended)
2. Set up database and schema
3. Implement database queries
4. Add authentication
5. Test migration locally
6. Deploy to Pantheon
7. Document in DEPLOYMENT.md

---

**Last Updated**: 2026-01-23
**Related Docs**: PANTHEON-DEPLOYMENT-FAQ.md, TEMPLATES.md
