# Pantheon Content Publisher Integration Guide

This document explains how Pantheon Content Publisher was integrated into this Next.js + Puck Editor application.

## Overview

The integration provides two main features:
1. **Puck Component**: A searchable ContentPublisherBlock that embeds articles into Puck-editable pages
2. **Auto Routes**: Standalone article browsing with list and detail views at `/articles`

## Prerequisites

### Environment Variables

Create a `.env.local` file with your Pantheon credentials:

```env
PCC_SITE_ID=your_site_id
PCC_TOKEN=your_api_token
PCC_COLLECTION_ID=your_collection_id
```

**Security Note**: Never commit `.env.local` to version control.

### Dependencies

Install the Pantheon SDK:

```bash
npm install @pantheon-systems/pcc-react-sdk
```

## Architecture

### Server-First Approach

All Pantheon API calls happen server-side for:
- **Security**: API tokens never exposed to client
- **SEO**: Articles pre-rendered with full content
- **Performance**: Faster initial page loads

### File Structure

```
app/
├── api/
│   └── pantheon/
│       ├── articles/
│       │   └── route.ts          # Search API for Puck component
│       └── article/
│           └── [id]/
│               └── route.ts      # Single article fetch API
├── articles/
│   ├── page.tsx                  # Articles list page (server component)
│   └── [id]/
│       ├── page.tsx              # Article detail page (server component)
│       └── ArticleContent.tsx    # Client wrapper for ArticleRenderer
│
components/
├── ArticleCard.tsx               # Shared card component (client)
└── ArticleBody.tsx               # Full body component for Puck (client)

lib/
├── pantheon-client.ts            # SDK client initialization
├── types/
│   └── pantheon.ts               # TypeScript type re-exports
└── utils/
    └── stripMarkdown.ts          # Markdown cleaning utility

puck.config.tsx                   # Puck configuration with ContentPublisherBlock
```

## Implementation Steps

### Step 1: Initialize Pantheon Client

Create `lib/pantheon-client.ts`:

```typescript
import { PantheonClient } from '@pantheon-systems/pcc-react-sdk/server';

export const pantheonClient = new PantheonClient({
  siteId: process.env.PCC_SITE_ID!,
  token: process.env.PCC_TOKEN!,
});

export const COLLECTION_ID = process.env.PCC_COLLECTION_ID || 'default_id';
```

**Important**: Use `/server` export for server-side code to avoid client component errors.

### Step 2: Create API Routes

#### Article Search API (`app/api/pantheon/articles/route.ts`)

This endpoint powers the Puck external field:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { pantheonClient, COLLECTION_ID } from '@/lib/pantheon-client';
import { getArticles } from '@pantheon-systems/pcc-react-sdk/server';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search') || '';

    const articles = await getArticles(pantheonClient, {
      collectionId: COLLECTION_ID,
    });

    const filtered = search
      ? articles.filter((article) =>
          article.title.toLowerCase().includes(search.toLowerCase())
        )
      : articles;

    return NextResponse.json(filtered);
  } catch (error) {
    console.error('Error fetching articles:', error);
    return NextResponse.json(
      { error: 'Failed to fetch articles' },
      { status: 500 }
    );
  }
}
```

#### Single Article API (`app/api/pantheon/article/[id]/route.ts`)

Used by the ArticleBody component for full body rendering:

```typescript
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  try {
    const article = await getArticle(pantheonClient, id, {
      collectionId: COLLECTION_ID,
    });
    return NextResponse.json(article);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch article' },
      { status: 500 }
    );
  }
}
```

### Step 3: Add Puck Component

Update `puck.config.tsx` to add ContentPublisherBlock:

```typescript
import { stripMarkdown } from "@/lib/utils/stripMarkdown";

ContentPublisherBlock: {
  fields: {
    article: {
      type: "external",
      fetchList: async ({ query }) => {
        const response = await fetch(
          `/api/pantheon/articles?search=${encodeURIComponent(query || '')}`
        );
        return await response.json();
      },
      getItemSummary: (item) => item.title,
      placeholder: "Select an article from Content Publisher",
      showSearch: true,
    },
    renderMode: {
      type: "radio",
      options: [
        { label: "Card", value: "card" },
        { label: "Title Only", value: "title" },
        { label: "Link", value: "link" },
        { label: "Preview", value: "preview" },
        { label: "Full Body", value: "fullBody" },
      ],
    },
  },
  defaultProps: {
    article: null,
    renderMode: "card",
  },
  render: ({ article, renderMode }) => {
    if (!article) {
      return <div>No article selected</div>;
    }

    const cleanSnippet = article.snippet ? stripMarkdown(article.snippet) : '';

    // Render based on selected mode
    if (renderMode === "fullBody") {
      return <ArticleBody articleId={article.id} />;
    }

    // Default: card mode
    return (
      <ArticleCard
        id={article.id}
        title={article.title}
        snippet={cleanSnippet}
        imageUrl={article.metadata?.image}
      />
    );
  },
}
```

### Step 4: Create Article Routes

#### Articles List Page (`app/articles/page.tsx`)

Server component that fetches and displays all articles:

```typescript
import { pantheonClient, COLLECTION_ID } from '@/lib/pantheon-client';
import { getArticles } from '@pantheon-systems/pcc-react-sdk/server';
import ArticleCard from '@/components/ArticleCard';
import { stripMarkdown } from '@/lib/utils/stripMarkdown';

export default async function ArticlesPage() {
  const articles = await getArticles(pantheonClient, {
    collectionId: COLLECTION_ID,
  });

  return (
    <div>
      {articles.map((article) => (
        <ArticleCard
          key={article.id}
          id={article.id}
          title={article.title}
          snippet={article.snippet ? stripMarkdown(article.snippet) : undefined}
          imageUrl={article.metadata?.image}
        />
      ))}
    </div>
  );
}

export const revalidate = 60; // ISR: revalidate every 60 seconds
```

#### Article Detail Page (`app/articles/[id]/page.tsx`)

Server component for individual articles:

```typescript
import { pantheonClient, COLLECTION_ID } from '@/lib/pantheon-client';
import { getArticle, getArticles } from '@pantheon-systems/pcc-react-sdk/server';
import ArticleContent from './ArticleContent';

export default async function ArticlePage({ params }: Props) {
  const { id } = await params;

  const article = await getArticle(pantheonClient, id, {
    collectionId: COLLECTION_ID,
  });

  return (
    <div>
      <Link href="/articles">← Back to Articles</Link>
      <ArticleContent article={article} />
    </div>
  );
}

// Pre-render all articles at build time
export async function generateStaticParams() {
  const articles = await getArticles(pantheonClient, {
    collectionId: COLLECTION_ID,
  });
  return articles.map((article) => ({ id: article.id }));
}

export const revalidate = 60;
```

### Step 5: Create Client Components

#### ArticleContent Wrapper (`app/articles/[id]/ArticleContent.tsx`)

Client component that uses ArticleRenderer:

```typescript
'use client';
import { ArticleRenderer } from '@pantheon-systems/pcc-react-sdk/components';

export default function ArticleContent({ article }) {
  return (
    <article>
      <h1>{article.title}</h1>
      <ArticleRenderer article={article} />
    </article>
  );
}
```

**Why needed**: `ArticleRenderer` uses React Context, which requires a client component.

#### ArticleCard Component (`components/ArticleCard.tsx`)

```typescript
'use client';
import Link from 'next/link';

export default function ArticleCard({
  id,
  title,
  snippet,
  imageUrl,
}) {
  return (
    <Link href={`/articles/${id}`}>
      <div>
        {imageUrl && <img src={imageUrl} alt={title} />}
        <h2>{title}</h2>
        <p>{snippet?.substring(0, 150)}...</p>
      </div>
    </Link>
  );
}
```

**Note**: Marked as client component for hover effects and interactivity.

### Step 6: Markdown Stripping Utility

Create `lib/utils/stripMarkdown.ts` to clean snippets:

```typescript
export function stripMarkdown(text: string): string {
  let result = text;

  // Handle consecutive markdown links
  for (let i = 0; i < 3; i++) {
    result = result.replace(/\[([^\]]*)\]\([^)]+\)/g, '$1');
  }

  return result
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/\[([^\]]+)\]/g, '$1') // Remove brackets
    .replace(/\*\*([^*]+)\*\*/g, '$1') // Remove bold
    .replace(/__([^_]+)__/g, '$1') // Remove bold
    .replace(/\*([^*]+)\*/g, '$1') // Remove italic
    .replace(/_([^_]+)_/g, '$1') // Remove italic
    .replace(/`([^`]+)`/g, '$1') // Remove code
    .replace(/#{1,6}\s/g, '') // Remove headings
    .replace(/\[([^\]]*)\]\([^)]*$/g, '$1') // Remove incomplete links
    .replace(/\[([^\]]*)\([^)]*$/g, '$1')
    .replace(/\[([^\]]*)$/g, '')
    .replace(/\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
```

**Important**: Run this in server components to avoid hydration mismatches.

## Key Concepts

### Server/Client Component Split

```
Server Components (async, no hooks):
- app/articles/page.tsx
- app/articles/[id]/page.tsx
- API routes

Client Components ('use client', can use hooks):
- app/articles/[id]/ArticleContent.tsx
- components/ArticleCard.tsx
- components/ArticleBody.tsx
```

### SDK Import Paths

```typescript
// Server-side (API routes, server components)
import { getArticles } from '@pantheon-systems/pcc-react-sdk/server';

// Client-side (client components)
import { ArticleRenderer } from '@pantheon-systems/pcc-react-sdk/components';
```

### Incremental Static Regeneration (ISR)

```typescript
export const revalidate = 60; // Revalidate every 60 seconds
```

Articles are pre-rendered at build time and revalidated on-demand.

### TypeScript Path Mapping

Update `tsconfig.json`:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

## Render Modes

The ContentPublisherBlock supports 5 render modes:

1. **Card**: Full card with image, title, and snippet
2. **Title Only**: Just the article title as heading
3. **Link**: Article title as clickable link
4. **Preview**: Title + short snippet preview (no image)
5. **Full Body**: Complete article content rendered inline

## Troubleshooting

### "createContext only works in Client Components"

**Cause**: Using main SDK export in server components
**Fix**: Import from `/server` path:

```typescript
import { getArticles } from '@pantheon-systems/pcc-react-sdk/server';
```

### Hydration Mismatch with Markdown

**Cause**: Running stripMarkdown in client component
**Fix**: Strip markdown in server component before passing to client:

```typescript
// Server component
<ArticleCard snippet={stripMarkdown(article.snippet)} />
```

### Module Resolution Errors

**Cause**: Missing path alias configuration
**Fix**: Add baseUrl and paths to `tsconfig.json`

## Testing

1. **Dev server**: `npm run dev`
2. **Articles list**: Visit `http://localhost:3000/articles`
3. **Article detail**: Click any article card
4. **Puck editor**: Visit any page with `/edit` suffix
5. **Add ContentPublisherBlock**: Drag from left panel, search for articles

## Production Build

```bash
npm run build
npm start
```

Verify:
- Articles pre-render successfully
- No build errors
- ISR revalidation works after 60 seconds

## Security Considerations

- API tokens stored in `.env.local` (never committed)
- All Pantheon API calls server-side only
- No sensitive data exposed to client
- Consider rate limiting `/api/pantheon/*` endpoints in production

## Performance Optimizations

- Server-side rendering for SEO
- ISR for fresh content without full rebuilds
- Pre-rendering all articles at build time
- Image optimization with Next.js Image component (future enhancement)

## Future Enhancements

- Add pagination for large article collections
- Implement client-side search/filtering
- Use Next.js `<Image>` for optimized images
- Add article categories/tags filtering
- Implement related articles feature
- Add article metadata (author, date, reading time)
