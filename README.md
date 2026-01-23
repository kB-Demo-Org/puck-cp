# Puck Editor + Pantheon Content Publisher

A powerful integration of [Puck Editor](https://puckeditor.com/) and [Pantheon Content Publisher](https://pantheon.io/content-publisher) showcasing visual page building with headless CMS content management.

## Features

- **Visual Page Editor**: Build pages with 16+ drag-and-drop components using Puck Editor
- **Headless CMS Integration**: Manage articles with Pantheon Content Publisher
- **Template-Based Rendering**: Single article template applies to all article detail pages
- **Incremental Static Regeneration**: Fast page loads with on-demand revalidation
- **Content Publisher Block**: Embed articles directly into any Puck-editable page
- **Article Browsing**: Dedicated articles list and detail pages with search/filter
- **View Page Button**: Quick navigation between editor and published pages

## Demonstrates

- Next.js 15 App Router implementation
- Pantheon Content Publisher SDK integration
- JSON database with HTTP API for page data
- Catch-all routes for editing any page
- Template-based article rendering
- Client-side hydration handling
- ISR with dynamic article content

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**

   Create `.env.local`:
   ```env
   PCC_SITE_ID=your_pantheon_site_id
   PCC_TOKEN=your_pantheon_token
   PCC_COLLECTION_ID=Hb5wmJiWkamV52CMeBn2
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Navigate to pages**
   - Homepage: `http://localhost:3000`
   - Edit homepage: `http://localhost:3000/edit`
   - Articles list: `http://localhost:3000/articles`
   - Edit any page by adding `/edit` to the URL

## Architecture

### Puck Editor Integration

- **Catch-all route**: `/app/puck/[...puckPath]/page.tsx` handles all `/edit` routes
- **Client component**: `/app/puck/[...puckPath]/client.tsx` renders Puck editor
- **API route**: `/app/puck/api/route.ts` saves page data to `database.json`
- **View button**: Floating button to preview published pages while editing

### Content Publisher Integration

- **Client setup**: `/lib/pantheon-client.ts` initializes Pantheon SDK
- **Articles list**: `/app/articles/page.tsx` displays all articles with search
- **Article details**: `/app/articles/[id]/page.tsx` renders template with article content
- **Template system**: `/articles/template` in `database.json` defines layout for all articles
- **Custom renderer**: `/app/articles/[id]/ArticlePageClient.tsx` overrides template blocks

### Component Library

16 Puck blocks available in the editor:
- **Layout**: Section, Container, Columns, Grid
- **Content**: Heading, Text, Quote, List, Callout
- **Media**: Image, Divider, Spacer, Button
- **Special**: Hero, Articles List, Article Detail, Content Publisher Block

## Key Features Explained

### Template-Based Article Pages

Article detail pages use a shared template:
1. Edit any article (e.g., `/articles/[uuid]/edit`)
2. Loads `/articles/template` from database
3. Add blocks around the ArticleDetailBlock placeholder
4. Publish to save changes to the template
5. All article pages instantly reflect template updates

### Content Publisher Block

Embed articles into any Puck page:
1. Add "Content Publisher Block" to any page
2. Search and select an article
3. Choose render mode (card, title, link, preview, full body)
4. Article content is embedded directly in the page

### View Page Button

When editing in Puck:
- Floating button appears in bottom-right corner
- Click to navigate to published page
- Works for all pages including dynamic article routes

## File Structure

```
app/
├── puck/
│   ├── [...puckPath]/
│   │   ├── page.tsx          # Puck editor route
│   │   └── client.tsx         # Puck client component
│   └── api/
│       └── route.ts           # Save/publish API
├── articles/
│   ├── page.tsx               # Articles list page
│   ├── ArticlesList.tsx       # Search/filter component
│   └── [id]/
│       ├── page.tsx           # Article detail page
│       └── ArticlePageClient.tsx  # Custom renderer
├── [[...puckPath]]/
│   └── page.tsx               # Public page renderer
└── styles.css                 # Custom theme

components/
├── ArticleCard.tsx            # Article card component
├── ArticleContent.tsx         # Article renderer wrapper
├── EditButton.tsx             # Floating edit button
└── ViewButton.tsx             # Floating view button

lib/
├── pantheon-client.ts         # Pantheon SDK setup
├── get-page.ts                # Load pages from database.json
└── utils/
    └── stripMarkdown.ts       # Markdown utility

database.json                  # Page data storage
puck.config.tsx                # Puck component definitions
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PCC_SITE_ID` | Pantheon Content Publisher site ID | Yes |
| `PCC_TOKEN` | Pantheon API authentication token | Yes |
| `PCC_COLLECTION_ID` | Collection ID for articles | Yes |

## Development Workflow

### Editing Pages

1. Visit any page in view mode (e.g., `/about`)
2. Click "Edit Page" button (bottom-right)
3. Add/edit/remove blocks in Puck editor
4. Click "Publish" to save changes
5. Click "View Page" to preview published page

### Managing Articles

1. Create articles in Pantheon Content Publisher
2. They automatically appear in `/articles` list
3. Edit the article template at `/articles/template/edit`
4. Template changes apply to all article pages
5. Individual articles render using template + actual content

### Adding New Components

Edit `puck.config.tsx`:
```tsx
export const config: Config<Props> = {
  components: {
    YourBlock: {
      fields: { /* field definitions */ },
      defaultProps: { /* default values */ },
      render: ({ /* props */ }) => {
        return <div>Your component</div>;
      },
    },
  },
};
```

## Production Considerations

### Security

- **IMPORTANT**: Add authentication to `/edit` routes before deploying
- Modify `/app/puck/[...puckPath]/page.tsx` to check user permissions
- Secure `/app/puck/api/route.ts` to prevent unauthorized saves
- Keep `PCC_TOKEN` secret and never commit to git

### Performance

- ISR revalidates article pages every 60 seconds
- Static generation for article list and detail pages
- Template changes trigger revalidation of all article pages
- Consider adding pagination for large article collections

### Database

- Currently uses `database.json` for page storage
- Replace with PostgreSQL, MongoDB, or CMS for production
- Update `/app/puck/api/route.ts` to integrate your database
- Ensure atomic writes to prevent data corruption

## Troubleshooting

**Hydration errors on article pages:**
- Fixed with mounting check in `ArticleContent.tsx`
- Server and client must render same initial content

**Template changes not appearing:**
- Check `database.json` for `/articles/template` entry
- Clear Next.js cache: `rm -rf .next`
- Verify revalidation in `/app/puck/api/route.ts`

**Articles not loading:**
- Verify environment variables are set
- Check Pantheon dashboard for collection ID
- Review server logs for API errors

## License

MIT

Readme change for starting build 1.
