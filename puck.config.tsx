import type { Config } from "@puckeditor/core";
import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import ArticleBody from "@/components/ArticleBody";
import { stripMarkdown } from "@/lib/utils/stripMarkdown";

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
    renderMode: "card" | "title" | "link" | "preview" | "fullBody";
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
        <div className="py-16 px-6">
          <h1 className="text-4xl md:text-5xl font-bold text-neutral-900 text-center">
            {title}
          </h1>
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
          return (
            <div className="p-16 bg-neutral-100 rounded-lg">
              <p className="text-neutral-600 text-center">No article selected. Select an article in the editor.</p>
            </div>
          );
        }

        const imageUrl = article.metadata?.image as string | undefined;
        const snippet = article.snippet || '';
        const cleanSnippet = snippet ? stripMarkdown(snippet) : '';

        // Render based on mode
        if (renderMode === "title") {
          return (
            <div className="py-16 px-6">
              <h2 className="m-0 text-3xl font-bold text-neutral-900">
                {article.title}
              </h2>
            </div>
          );
        }

        if (renderMode === "link") {
          return (
            <div className="py-16 px-6">
              <Link
                href={`/articles/${article.id}`}
                className="text-2xl font-semibold text-blue-600 hover:text-blue-700 no-underline transition-colors"
              >
                {article.title} →
              </Link>
            </div>
          );
        }

        if (renderMode === "preview") {
          return (
            <div className="py-16 px-6">
              <Link
                href={`/articles/${article.id}`}
                className="no-underline text-inherit"
              >
                <div className="cursor-pointer hover:opacity-80 transition-opacity">
                  <h2 className="mt-0 mb-3 text-3xl font-bold text-neutral-900">
                    {article.title}
                  </h2>
                  {cleanSnippet && (
                    <p className="text-neutral-600 text-base leading-relaxed m-0">
                      {cleanSnippet.substring(0, 200)}
                      {cleanSnippet.length > 200 ? '...' : ''}
                    </p>
                  )}
                </div>
              </Link>
            </div>
          );
        }

        if (renderMode === "fullBody") {
          return <ArticleBody articleId={article.id} />;
        }

        // Default: card mode
        return (
          <div className="py-16 px-6">
            <ArticleCard
              id={article.id}
              title={article.title}
              snippet={cleanSnippet}
              imageUrl={imageUrl}
            />
          </div>
        );
      },
    },
  },
};

export default config;
