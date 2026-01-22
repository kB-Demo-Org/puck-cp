# Documentation

This directory contains documentation for the Pantheon Content Publisher integration with this Next.js + Puck Editor application.

## Documents

### [Pantheon Integration Guide](./pantheon-integration.md)
Complete step-by-step guide for integrating Pantheon Content Publisher into an existing Next.js application. Includes:
- Prerequisites and setup
- Architecture overview
- Implementation steps
- Code examples
- Troubleshooting tips

**Start here** if you want to understand how the integration was implemented.

### [Quick Reference](./quick-reference.md)
Handy reference for common tasks, import patterns, and configurations. Includes:
- File locations
- Import patterns
- Common code snippets
- Environment variables
- Error fixes

**Use this** for quick lookups while developing.

### [Architecture Overview](./architecture.md)
Visual diagrams and explanations of the system architecture. Includes:
- System diagram
- Data flow diagrams
- Component hierarchy
- Server vs client component split
- Security model
- Caching strategy

**Read this** to understand how everything fits together.

## Quick Start

1. Set up environment variables in `.env.local`
2. Install dependencies: `npm install`
3. Run dev server: `npm run dev`
4. Visit `/articles` to see article list
5. Visit `/edit` to use ContentPublisherBlock in Puck

## Project Structure

```
puck-cp/
├── app/
│   ├── api/pantheon/         # API routes for Pantheon
│   └── articles/             # Article list and detail pages
├── components/               # Reusable components
├── lib/
│   ├── pantheon-client.ts    # SDK initialization
│   ├── types/                # TypeScript types
│   └── utils/                # Utilities (stripMarkdown, etc.)
├── docs/                     # 📄 You are here
└── puck.config.tsx           # Puck configuration
```

## Integration Features

### 1. Puck Component
- Searchable ContentPublisherBlock in Puck editor
- 5 render modes: Card, Title, Link, Preview, Full Body
- Live article search and selection

### 2. Auto Routes
- `/articles` - List all articles with cards
- `/articles/[id]` - Individual article detail page
- Server-side rendering with ISR (revalidate every 60s)

## Key Technologies

- **Next.js 16**: App Router, Server Components, ISR
- **Puck Editor**: Visual page builder
- **Pantheon Content Publisher**: Headless CMS
- **React 19**: Server and client components
- **TypeScript**: Type-safe development

## Development Workflow

1. Make changes to code
2. Test in browser at `localhost:3000`
3. Verify Puck editor at `localhost:3000/edit`
4. Build: `npm run build`
5. Commit changes to git

## Support

For issues or questions:
1. Check [Troubleshooting](./pantheon-integration.md#troubleshooting) section
2. Review [Quick Reference](./quick-reference.md) for common errors
3. Consult [Architecture](./architecture.md) for system design

## Additional Resources

- [Pantheon Content Publisher Docs](https://docs.pantheon.io/guides/decoupled/overview/content-publisher)
- [Puck Documentation](https://puckeditor.com/docs)
- [Next.js App Router](https://nextjs.org/docs/app)
- [React Server Components](https://react.dev/reference/rsc/server-components)
