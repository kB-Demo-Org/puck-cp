# Template Pages in Puck + Pantheon

This document explains how template pages work in this project and how to create/manage them.

## What Are Template Pages?

Template pages allow you to create a single editable layout that applies to multiple dynamic routes. Instead of editing each individual page, you edit one template that affects all pages using it.

## Built-in Templates

### Article Detail Template (`/articles/template`)

**Purpose**: Provides a consistent layout for all article detail pages (`/articles/[id]`)

**How It Works**:
1. Edit the template at: `http://localhost:3000/articles/template/edit`
2. Add components around the `ArticleDetailBlock` placeholder
3. When you visit any article like `/articles/xyz`, it uses this template
4. The `ArticleDetailBlock` automatically displays the actual article content

**Use Cases**:
- Add a consistent header/hero section to all articles
- Include call-to-action sections after articles
- Add related content sections
- Maintain consistent styling across all article pages

**Technical Details**:
```typescript
// app/articles/[id]/page.tsx
const templateData = getPage('/articles/template');
return <ArticlePageClient data={templateData} article={article} />;
```

The template is stored in `database.json` at the `/articles/template` path and reused for every article.

## Puck Blocks vs. Hardcoded Pages

### Puck-Managed Pages ✅

These routes are controlled by Puck and can be edited at `/edit`:

- `/` (homepage)
- `/test-components`
- `/articles` (article list page)
- `/articles/template` (template for article details)
- Any other route without a specific `page.tsx` file

**To edit**: Visit the route with `/edit` suffix (e.g., `/edit`, `/articles/edit`)

**How they work**: The `app/[[...puckPath]]/page.tsx` catch-all route loads data from `database.json` and renders it with Puck components.

### Hardcoded Pages ❌

These routes have specific `page.tsx` files that override Puck:

- `/articles/[id]` - Article detail pages (uses template)
- `/puck/[...puckPath]` - Puck editor itself

**Important**: If you create a specific `app/foo/page.tsx` file, that route will NOT be editable with Puck, even if data exists in `database.json`.

## Special Puck Blocks

### ArticlesListBlock

**Purpose**: Displays all articles from Content Publisher

**Usage**: Add this block to any Puck page to show the articles grid

**Features**:
- Fetches articles client-side from `/api/pantheon/articles`
- Includes search and filtering (if ArticlesList component supports it)
- Automatically updates when new articles are published

**Best Practice**: Use on the `/articles` page as the main content area

### ArticleDetailBlock

**Purpose**: Placeholder for article content in the template

**Usage**: Add this to `/articles/template/edit` to mark where article content should appear

**How it works**:
- In the editor, shows a placeholder message
- When rendered on `/articles/[id]`, replaced with actual article content
- Content is injected server-side for SEO and performance

### ContentPublisherBlock

**Purpose**: Embed specific articles into any page

**Usage**:
1. Add ContentPublisherBlock to any page
2. Search for and select a specific article
3. Choose render mode (card, title, link, preview, fullBody)

**Use Cases**:
- Feature specific articles on the homepage
- Create curated content sections
- Highlight important announcements

## Creating New Templates

To create a template for a new dynamic route:

### 1. Create the Template Route

Edit the template page with Puck:
```
http://localhost:3000/my-template/edit
```

Add your layout components and include any dynamic blocks as needed.

### 2. Create the Dynamic Route

Create `app/[param]/page.tsx`:

```typescript
import { getPage } from '@/lib/get-page';
import { ClientRenderer } from './client';
import { fetchDynamicData } from '@/lib/api';

export default async function DynamicPage({ params }: { params: Promise<{ param: string }> }) {
  const { param } = await params;

  // Load template
  const templateData = getPage('/my-template');

  // Fetch dynamic data
  const dynamicData = await fetchDynamicData(param);

  // Render template with dynamic data
  return <ClientRenderer template={templateData} data={dynamicData} />;
}
```

### 3. Create Client Renderer

Create `app/[param]/client.tsx`:

```typescript
'use client';

import { Render } from "@puckeditor/core";
import config from "@/puck.config";

export function ClientRenderer({ template, data }: { template: any; data: any }) {
  // Inject dynamic data into template as needed
  return <Render config={config} data={template} />;
}
```

## Template Best Practices

### 1. Use Sections for Layout Structure

Wrap template content in `SectionBlock` components to manage spacing and backgrounds:

```
┌─ SectionBlock (Header) ─────────────┐
│  HeroBlock with dynamic title       │
└─────────────────────────────────────┘

┌─ SectionBlock (Main Content) ───────┐
│  ArticleDetailBlock or similar      │
└─────────────────────────────────────┘

┌─ SectionBlock (CTA) ────────────────┐
│  ButtonBlock to related content     │
└─────────────────────────────────────┘
```

### 2. Keep Templates Flexible

Avoid hardcoding specific content. Use placeholders and dynamic blocks:

- ✅ Good: "Related Articles" header with ContentPublisherBlock
- ❌ Bad: Hardcoded specific article titles

### 3. Test with Multiple Data Points

When creating templates, test with:
- Short and long titles
- Articles with and without images
- Different content lengths
- Edge cases (missing data, errors)

### 4. Document Template Purpose

Add a TextBlock at the top of templates in edit mode explaining what the template is for and how it's used. This helps future editors.

## Troubleshooting Templates

### Template changes not appearing

**Problem**: Edited `/articles/template/edit` but changes don't show on `/articles/xyz`

**Solution**:
- Click "Publish" in the Puck editor to save changes
- Refresh the article page (may need to clear cache)
- Check browser console for errors

### Route showing 404 instead of template

**Problem**: Dynamic route returns 404

**Causes**:
1. Template doesn't exist in `database.json`
2. Hardcoded `page.tsx` file exists and has an error
3. `getPage()` returns null

**Solution**:
```typescript
const templateData = getPage('/my-template');

if (!templateData) {
  // Create default template or return notFound()
  return notFound();
}
```

### Template exists but wrong data shows

**Problem**: Template renders but shows old/incorrect data

**Cause**: Caching issue with Next.js ISR

**Solution**:
- Force revalidation by updating the template (re-publish in Puck)
- Or add `revalidate: 0` during development
- Check `revalidatePath()` calls in `app/puck/api/route.ts`

## Template Data Flow

```
User visits /articles/123
         ↓
app/articles/[id]/page.tsx loads
         ↓
Fetches article #123 from Pantheon API
         ↓
Loads template from database.json at "/articles/template"
         ↓
ArticlePageClient renders template with article data
         ↓
ArticleDetailBlock placeholder → replaced with article content
         ↓
Page renders with template layout + specific article
```

## Advanced: Dynamic Block Content

If you need blocks to change based on the route data, create custom client components:

```typescript
// components/DynamicTitleBlock.tsx
'use client';

import { useContext } from 'react';
import { PageDataContext } from '@/contexts/PageData';

export function DynamicTitleBlock() {
  const pageData = useContext(PageDataContext);

  return <h1>{pageData.title || 'Default Title'}</h1>;
}
```

Then provide context in your page renderer.

## Summary

- **Templates** = Reusable page layouts for dynamic routes
- **Edit templates** with `/edit` suffix just like regular pages
- **Template blocks** (ArticleDetailBlock) are placeholders replaced with real content
- **Avoid hardcoded pages** - let Puck handle routing when possible
- **Test thoroughly** with different data to ensure templates work in all cases

---

**Last Updated**: 2026-01-23
**See Also**: `PANTHEON-DEPLOYMENT-FAQ.md` for deployment issues
