import type { Config } from "@puckeditor/core";
import Link from "next/link";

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
      },
      defaultProps: {
        article: null,
      },
      render: ({ article }) => {
        if (!article) {
          return (
            <div style={{ padding: 64, background: '#f5f5f5', borderRadius: 8 }}>
              <p>No article selected. Select an article in the editor.</p>
            </div>
          );
        }

        const imageUrl = article.metadata?.image;
        const snippet = article.snippet || '';

        return (
          <div style={{ padding: 64 }}>
            <Link
              href={`/articles/${article.id}`}
              style={{
                textDecoration: 'none',
                color: 'inherit',
                display: 'block',
              }}
            >
              <div
                style={{
                  border: '1px solid #e0e0e0',
                  borderRadius: 8,
                  overflow: 'hidden',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  cursor: 'pointer',
                }}
              >
                {imageUrl && (
                  <div
                    style={{
                      width: '100%',
                      height: 300,
                      backgroundImage: `url(${imageUrl})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  />
                )}
                <div style={{ padding: 24 }}>
                  <h2 style={{ marginTop: 0, marginBottom: 12, fontSize: 24 }}>
                    {article.title}
                  </h2>
                  <p style={{ color: '#666', fontSize: 16, lineHeight: 1.6, margin: 0 }}>
                    {snippet.substring(0, 200)}
                    {snippet.length > 200 ? '...' : ''}
                  </p>
                </div>
              </div>
            </Link>
          </div>
        );
      },
    },
  },
};

export default config;
