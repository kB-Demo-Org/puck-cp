import type { Config } from "@puckeditor/core";
import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";

type Props = {
  HeadingBlock: { title: string };
  ContentPublisherBlock: {
    article: {
      id: string;
      title: string | null;
      snippet?: string | null;
      metadata: {
        image?: string;
        slug?: string;
      } | null;
    } | null;
    renderMode: "card" | "title" | "link" | "preview";
  };
};

export const config: Config<Props> = {
  components: {
    HeadingBlock: {
      fields: {
        title: { type: "text" },
      },
      defaultProps: {
        title: "Heading",
      },
      render: ({ title }) => (
        <div style={{ padding: 64 }}>
          <h1>{title}</h1>
        </div>
      ),
    },
    ContentPublisherBlock: {
      fields: {
        article: {
          type: "external",
          fetchList: async ({ query }) => {
            const response = await fetch(
              `/api/pantheon/articles?search=${encodeURIComponent(query || '')}`
            );
            const articles = await response.json();
            return articles;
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
          ],
        },
      },
      defaultProps: {
        article: null,
        renderMode: "card",
      },
      render: ({ article, renderMode }) => {
        if (!article) {
          return (
            <div style={{ padding: 64, background: '#f5f5f5', borderRadius: 8 }}>
              <p>No article selected. Select an article in the editor.</p>
            </div>
          );
        }

        const imageUrl = article.metadata?.image as string | undefined;
        const snippet = article.snippet || '';

        // Helper to strip markdown
        const stripMarkdown = (text: string) => {
          return text
            .replace(/<[^>]*>/g, '')
            .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
            .replace(/\*\*([^*]+)\*\*/g, '$1')
            .replace(/__([^_]+)__/g, '$1')
            .replace(/\*([^*]+)\*/g, '$1')
            .replace(/_([^_]+)_/g, '$1')
            .replace(/`([^`]+)`/g, '$1')
            .replace(/\n/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        };

        // Render based on mode
        if (renderMode === "title") {
          return (
            <div style={{ padding: 64 }}>
              <h2 style={{ margin: 0, fontSize: 32, fontWeight: 700 }}>
                {article.title}
              </h2>
            </div>
          );
        }

        if (renderMode === "link") {
          return (
            <div style={{ padding: 64 }}>
              <Link
                href={`/articles/${article.id}`}
                style={{
                  fontSize: 24,
                  fontWeight: 600,
                  color: '#0070f3',
                  textDecoration: 'none',
                }}
              >
                {article.title} →
              </Link>
            </div>
          );
        }

        if (renderMode === "preview") {
          const cleanSnippet = stripMarkdown(snippet);
          return (
            <div style={{ padding: 64 }}>
              <Link
                href={`/articles/${article.id}`}
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <div style={{ cursor: 'pointer' }}>
                  <h2 style={{ marginTop: 0, marginBottom: 12, fontSize: 28, fontWeight: 700 }}>
                    {article.title}
                  </h2>
                  <p style={{ color: '#666', fontSize: 16, lineHeight: 1.6, margin: 0 }}>
                    {cleanSnippet.substring(0, 200)}
                    {cleanSnippet.length > 200 ? '...' : ''}
                  </p>
                </div>
              </Link>
            </div>
          );
        }

        // Default: card mode
        return (
          <div style={{ padding: 64 }}>
            <ArticleCard
              id={article.id}
              title={article.title}
              snippet={snippet}
              imageUrl={imageUrl}
            />
          </div>
        );
      },
    },
  },
};

export default config;
