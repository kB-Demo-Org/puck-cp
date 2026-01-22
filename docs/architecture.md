# Architecture Overview

## System Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser (Client)                      │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────┐    ┌──────────────────┐               │
│  │  /articles       │    │  /articles/[id]  │               │
│  │  (List Page)     │    │  (Detail Page)   │               │
│  └────────┬─────────┘    └────────┬─────────┘               │
│           │                       │                          │
│           │ Renders               │ Renders                  │
│           ▼                       ▼                          │
│  ┌──────────────────┐    ┌──────────────────┐               │
│  │  ArticleCard     │    │ ArticleContent   │               │
│  │  (Client)        │    │  (Client)        │               │
│  └──────────────────┘    └────────┬─────────┘               │
│                                   │ Uses                     │
│                                   ▼                          │
│                          ┌──────────────────┐                │
│                          │ ArticleRenderer  │                │
│                          │ (from SDK)       │                │
│                          └──────────────────┘                │
│                                                               │
│  ┌──────────────────────────────────────────┐                │
│  │        Puck Editor (/edit)               │                │
│  ├──────────────────────────────────────────┤                │
│  │  ContentPublisherBlock                   │                │
│  │    ↓ Fetches via                         │                │
│  │  /api/pantheon/articles?search=...       │                │
│  │    ↓ Renders                             │                │
│  │  ArticleCard | ArticleBody | ...         │                │
│  └──────────────────────────────────────────┘                │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP Requests
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   Next.js Server (SSR/ISR)                   │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  Server Components (async, data fetching):                   │
│  ┌──────────────────┐    ┌──────────────────┐               │
│  │ ArticlesPage     │    │ ArticlePage      │               │
│  │ (app/articles)   │    │ (app/articles/id)│               │
│  └────────┬─────────┘    └────────┬─────────┘               │
│           │ getArticles            │ getArticle              │
│           ▼                        ▼                         │
│  ┌─────────────────────────────────────────┐                 │
│  │      lib/pantheon-client.ts             │                 │
│  │      (PantheonClient instance)          │                 │
│  └──────────────────┬──────────────────────┘                 │
│                     │                                         │
│  API Routes:        │                                         │
│  ┌──────────────────┼──────────────────┐                     │
│  │ /api/pantheon/   │                  │                     │
│  │   articles/      │  article/[id]/   │                     │
│  │   route.ts       │  route.ts        │                     │
│  └────────┬─────────┴────────┬─────────┘                     │
│           │ getArticles      │ getArticle                    │
│           ▼                  ▼                                │
│  ┌─────────────────────────────────────────┐                 │
│  │  @pantheon-systems/pcc-react-sdk/server │                 │
│  │  (getArticles, getArticle)              │                 │
│  └──────────────────┬──────────────────────┘                 │
│                     │                                         │
│  Utilities:         │                                         │
│  ┌─────────────────────────────────┐                         │
│  │ lib/utils/stripMarkdown.ts      │                         │
│  │ (Clean snippets server-side)    │                         │
│  └─────────────────────────────────┘                         │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ GraphQL/REST API
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              Pantheon Content Publisher API                  │
├─────────────────────────────────────────────────────────────┤
│  Collection: Hb5wmJiWkamV52CMeBn2                            │
│  - Articles                                                   │
│  - Metadata                                                   │
│  - Content                                                    │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Articles List Page Flow

```
User visits /articles
    ↓
ArticlesPage (Server Component)
    ↓
getArticles(pantheonClient, { collectionId })
    ↓
Pantheon API returns articles array
    ↓
stripMarkdown() cleans snippets (server-side)
    ↓
Renders ArticleCard for each article
    ↓
Server sends HTML to browser (SSR)
    ↓
Client hydrates with React
    ↓
User sees list of article cards
```

### 2. Article Detail Page Flow

```
User clicks article card
    ↓
Navigate to /articles/[id]
    ↓
ArticlePage (Server Component)
    ↓
getArticle(pantheonClient, id, { collectionId })
    ↓
Pantheon API returns full article
    ↓
Passes article to ArticleContent (Client Component)
    ↓
ArticleRenderer renders article body
    ↓
User sees full article
```

### 3. Puck Editor Flow

```
User opens /edit
    ↓
Adds ContentPublisherBlock from left panel
    ↓
Clicks article field to search
    ↓
Puck calls fetchList() with search query
    ↓
Fetch /api/pantheon/articles?search=query
    ↓
API route filters articles by title
    ↓
Returns filtered array to Puck
    ↓
User selects article
    ↓
Puck stores article data in JSON
    ↓
render() function displays based on renderMode
    ↓
User publishes page
    ↓
ContentPublisherBlock rendered on public page
```

### 4. Build Time Flow (ISR)

```
npm run build
    ↓
generateStaticParams() called
    ↓
getArticles() fetches all articles
    ↓
Pre-renders /articles/[id] for each article
    ↓
Static HTML generated
    ↓
After 60 seconds (revalidate: 60)
    ↓
On next request, re-fetch and update
    ↓
Serve fresh content
```

## Component Hierarchy

```
App Router Structure:
app/
├── layout.tsx (Root Layout)
├── articles/
│   ├── page.tsx (Server Component)
│   │   └─ ArticleCard (Client Component) [multiple]
│   │       └─ Link to detail page
│   │
│   └── [id]/
│       ├── page.tsx (Server Component)
│       │   └─ ArticleContent (Client Component)
│       │       └─ ArticleRenderer (SDK Component)
│       │
│       └── ArticleContent.tsx
│
├── api/
│   └── pantheon/
│       ├── articles/route.ts (API Route)
│       └── article/[id]/route.ts (API Route)
│
└── puck/ (Puck Editor Pages)
    └── page.tsx
        └─ Puck (with ContentPublisherBlock)
            └─ ArticleCard | ArticleBody | ...

components/
├── ArticleCard.tsx (Client Component)
└── ArticleBody.tsx (Client Component)
    └─ Fetches /api/pantheon/article/[id]
    └─ ArticleRenderer (SDK Component)
```

## Server vs Client Components

### Server Components (No 'use client')
- Can be async
- Can access backend resources directly
- Cannot use hooks (useState, useEffect, etc.)
- Cannot use browser APIs
- Cannot use event handlers
- **Examples**: ArticlesPage, ArticlePage, API routes

### Client Components ('use client')
- Cannot be async
- Can use React hooks
- Can use browser APIs
- Can have event handlers
- Required for components using Context (ArticleRenderer)
- **Examples**: ArticleCard, ArticleContent, ArticleBody

## Security Model

```
Environment Variables (.env.local)
    ↓ Never sent to client
Server Components & API Routes
    ↓ API calls with credentials
Pantheon API
    ↓ Returns data
Server Component renders
    ↓ Only data sent to client (no credentials)
Browser receives HTML + data
```

**Key Security Points**:
- PCC_TOKEN never exposed to browser
- All API calls originate from server
- Client only receives article data, not credentials
- API routes can add rate limiting

## Caching Strategy

### Build Time
- `generateStaticParams()` pre-renders all article pages
- Static HTML generated for each article

### Runtime
- ISR with `revalidate: 60`
- Stale content served while revalidating
- Fresh content fetched every 60 seconds

### Puck Editor
- Fetches fresh data on each search
- No caching for editor interactions
- Ensures latest articles always available

## TypeScript Types Flow

```
@pantheon-systems/pcc-react-sdk
    ↓ exports
Article type
    ↓ re-exported from
lib/types/pantheon.ts
    ↓ used in
Server Components, API Routes, Client Components
    ↓ provides
Type safety for article data
```

## Error Handling

```
Server Component / API Route
    ↓ try/catch
getArticles() or getArticle()
    ↓ on error
Console.error() + return error response
    ↓ in UI
Show error message or 404 page
```

## Future Architecture Considerations

### Potential Enhancements
1. **GraphQL Integration**: Direct GraphQL queries instead of SDK
2. **Edge Runtime**: Deploy API routes to Edge for lower latency
3. **React Server Components**: Stream article content progressively
4. **Parallel Routes**: Show loading UI during article fetch
5. **Suspense Boundaries**: Better loading states
6. **Middleware**: Add authentication for Puck editor
7. **Image Optimization**: Integrate Next.js Image component
8. **Search**: Add full-text search with Algolia or similar

### Scalability
- Current: Good for <1000 articles
- For more: Add pagination, virtual scrolling, or search index
- Consider: Separate read/write APIs, CDN caching
