import type { Config } from "@puckeditor/core";

type Props = {
  HeadingBlock: { title: string };
  ContentPublisherBlock: {
    article: {
      id: string;
      title: string;
      body: string;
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

        return (
          <div style={{ padding: 64 }}>
            <h2>{article.title}</h2>
            <div dangerouslySetInnerHTML={{ __html: article.body }} />
          </div>
        );
      },
    },
  },
};

export default config;
