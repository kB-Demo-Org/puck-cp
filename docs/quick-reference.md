# Quick Reference - Pantheon Content Publisher Integration

## File Locations

| File | Purpose | Type |
|------|---------|------|
| `lib/pantheon-client.ts` | SDK client initialization | Server |
| `app/api/pantheon/articles/route.ts` | Search articles API | API Route |
| `app/api/pantheon/article/[id]/route.ts` | Fetch single article | API Route |
| `app/articles/page.tsx` | Articles list page | Server Component |
| `app/articles/[id]/page.tsx` | Article detail page | Server Component |
| `app/articles/[id]/ArticleContent.tsx` | ArticleRenderer wrapper | Client Component |
| `components/ArticleCard.tsx` | Shared card component | Client Component |
| `components/ArticleBody.tsx` | Full body for Puck | Client Component |
| `lib/utils/stripMarkdown.ts` | Markdown cleaner | Utility |
| `puck.config.tsx` | ContentPublisherBlock | Puck Config |

## Import Patterns

```typescript
// Server components & API routes
import { getArticles, getArticle } from '@pantheon-systems/pcc-react-sdk/server';
import { pantheonClient, COLLECTION_ID } from '@/lib/pantheon-client';

// Client components
import { ArticleRenderer } from '@pantheon-systems/pcc-react-sdk/components';

// Utilities
import { stripMarkdown } from '@/lib/utils/stripMarkdown';
```

## Common Tasks

### Fetch All Articles (Server)

```typescript
const articles = await getArticles(pantheonClient, {
  collectionId: COLLECTION_ID,
});
```

### Fetch Single Article (Server)

```typescript
const article = await getArticle(pantheonClient, articleId, {
  collectionId: COLLECTION_ID,
});
```

### Search Articles (API Route)

```typescript
const articles = await getArticles(pantheonClient, { collectionId: COLLECTION_ID });
const filtered = articles.filter((a) =>
  a.title.toLowerCase().includes(searchTerm.toLowerCase())
);
```

### Render Article Content (Client)

```typescript
'use client';
import { ArticleRenderer } from '@pantheon-systems/pcc-react-sdk/components';

<ArticleRenderer article={article} />
```

### Clean Markdown from Snippet

```typescript
import { stripMarkdown } from '@/lib/utils/stripMarkdown';

const cleanText = stripMarkdown(article.snippet);
```

## Puck ContentPublisherBlock Usage

### In Editor

1. Visit any page with `/edit` suffix
2. Click "+" to add component
3. Select "Content Publisher Block"
4. Click article field to search
5. Select render mode:
   - **Card**: Full card with image
   - **Title Only**: Just heading
   - **Link**: Clickable link
   - **Preview**: Title + snippet
   - **Full Body**: Complete article

### In Code

```typescript
// Selected article stored in Puck JSON
{
  "type": "ContentPublisherBlock",
  "props": {
    "article": {
      "id": "article-id",
      "title": "Article Title",
      "snippet": "...",
      "metadata": { "image": "url" }
    },
    "renderMode": "card"
  }
}
```

## Environment Variables

```env
PCC_SITE_ID=your_site_id
PCC_TOKEN=your_api_token
PCC_COLLECTION_ID=your_collection_id
```

## ISR Configuration

```typescript
// Revalidate every 60 seconds
export const revalidate = 60;
```

## URLs

- Articles list: `/articles`
- Article detail: `/articles/[id]`
- Search API: `/api/pantheon/articles?search=query`
- Single article API: `/api/pantheon/article/[id]`

## Article Data Structure

```typescript
{
  id: string;
  title: string;
  snippet: string;
  resolvedContent: string; // Full article content
  metadata: {
    image?: string;
    slug?: string;
    // ... other fields
  };
}
```

## Common Errors & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| createContext only works in Client Components | Using SDK in server component | Import from `/server` path |
| Hydration mismatch | stripMarkdown in client | Strip in server component |
| Module not found: @/* | Missing path alias | Add baseUrl/paths to tsconfig.json |
| Invalid regular expression | Regex syntax error | Escape special characters |

## Performance Tips

1. Always fetch on server when possible
2. Use ISR for frequently updated content
3. Pre-render articles at build time
4. Strip markdown server-side
5. Cache API responses where appropriate

## Testing Checklist

- [ ] Articles list loads without errors
- [ ] Article detail pages render correctly
- [ ] Puck editor can search articles
- [ ] All 5 render modes work
- [ ] Markdown is stripped from snippets
- [ ] No hydration warnings in console
- [ ] Images load correctly
- [ ] Links navigate properly
- [ ] Build succeeds without errors
- [ ] ISR revalidation works
