import type { Config } from "@puckeditor/core";
import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import ArticleBody from "@/components/ArticleBody";
import { stripMarkdown } from "@/lib/utils/stripMarkdown";

type Props = {
  HeadingBlock: { title: string };
  HeroBlock: {
    title: string;
    description: string;
    buttonText?: string;
    buttonLink?: string;
    alignment: "left" | "center";
  };
  GridBlock: {
    columns: "1" | "2" | "3" | "4";
    gap: "sm" | "md" | "lg";
  };
  TextBlock: {
    content: string;
    size: "sm" | "base" | "lg" | "xl";
    alignment: "left" | "center" | "right";
  };
  ButtonBlock: {
    text: string;
    link: string;
    variant: "primary" | "secondary" | "outline";
    size: "sm" | "md" | "lg";
    alignment: "left" | "center" | "right";
  };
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
    HeroBlock: {
      fields: {
        title: { type: "text" },
        description: { type: "textarea" },
        buttonText: { type: "text" },
        buttonLink: { type: "text" },
        alignment: {
          type: "radio",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
          ],
        },
      },
      defaultProps: {
        title: "Welcome to Your Site",
        description: "Create beautiful pages with powerful content blocks.",
        buttonText: "Get Started",
        buttonLink: "/articles",
        alignment: "center",
      },
      render: ({ title, description, buttonText, buttonLink, alignment }) => {
        const alignmentClasses = {
          left: "text-left items-start",
          center: "text-center items-center",
        };

        return (
          <div className="bg-gradient-to-br from-neutral-50 to-neutral-100 py-20 px-6">
            <div className={`content-container flex flex-col ${alignmentClasses[alignment]} gap-6 max-w-4xl`}>
              <h1 className="text-5xl md:text-6xl font-bold text-neutral-900 leading-tight">
                {title}
              </h1>
              <p className="text-xl md:text-2xl text-neutral-600 leading-relaxed max-w-2xl">
                {description}
              </p>
              {buttonText && buttonLink && (
                <Link
                  href={buttonLink}
                  className="inline-block bg-primary-500 hover:bg-primary-600 text-neutral-900 font-semibold px-8 py-4 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
                >
                  {buttonText}
                </Link>
              )}
            </div>
          </div>
        );
      },
    },
    GridBlock: {
      fields: {
        columns: {
          type: "radio",
          options: [
            { label: "1 Column", value: "1" },
            { label: "2 Columns", value: "2" },
            { label: "3 Columns", value: "3" },
            { label: "4 Columns", value: "4" },
          ],
        },
        gap: {
          type: "radio",
          options: [
            { label: "Small", value: "sm" },
            { label: "Medium", value: "md" },
            { label: "Large", value: "lg" },
          ],
        },
      },
      defaultProps: {
        columns: "2",
        gap: "md",
      },
      render: ({ columns, gap, puck }) => {
        const columnClasses = {
          "1": "grid-cols-1",
          "2": "grid-cols-1 md:grid-cols-2",
          "3": "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
          "4": "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
        };

        const gapClasses = {
          sm: "gap-4",
          md: "gap-6",
          lg: "gap-8",
        };

        return (
          <div className="py-8 px-6">
            <div className={`content-container grid ${columnClasses[columns]} ${gapClasses[gap]}`}>
              {puck.renderDropZone("grid-items")}
            </div>
          </div>
        );
      },
    },
    TextBlock: {
      fields: {
        content: { type: "textarea" },
        size: {
          type: "radio",
          options: [
            { label: "Small", value: "sm" },
            { label: "Base", value: "base" },
            { label: "Large", value: "lg" },
            { label: "Extra Large", value: "xl" },
          ],
        },
        alignment: {
          type: "radio",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
            { label: "Right", value: "right" },
          ],
        },
      },
      defaultProps: {
        content: "Add your text content here. You can write multiple paragraphs and format your content as needed.",
        size: "base",
        alignment: "left",
      },
      render: ({ content, size, alignment }) => {
        const sizeClasses = {
          sm: "text-sm",
          base: "text-base",
          lg: "text-lg",
          xl: "text-xl",
        };

        const alignmentClasses = {
          left: "text-left",
          center: "text-center",
          right: "text-right",
        };

        return (
          <div className="py-8 px-6">
            <div className="content-container max-w-3xl">
              <p className={`${sizeClasses[size]} ${alignmentClasses[alignment]} text-neutral-700 leading-relaxed whitespace-pre-wrap`}>
                {content}
              </p>
            </div>
          </div>
        );
      },
    },
    ButtonBlock: {
      fields: {
        text: { type: "text" },
        link: { type: "text" },
        variant: {
          type: "radio",
          options: [
            { label: "Primary", value: "primary" },
            { label: "Secondary", value: "secondary" },
            { label: "Outline", value: "outline" },
          ],
        },
        size: {
          type: "radio",
          options: [
            { label: "Small", value: "sm" },
            { label: "Medium", value: "md" },
            { label: "Large", value: "lg" },
          ],
        },
        alignment: {
          type: "radio",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
            { label: "Right", value: "right" },
          ],
        },
      },
      defaultProps: {
        text: "Click Me",
        link: "/articles",
        variant: "primary",
        size: "md",
        alignment: "left",
      },
      render: ({ text, link, variant, size, alignment }) => {
        const variantClasses = {
          primary: "bg-primary-500 hover:bg-primary-600 text-neutral-900 shadow-md hover:shadow-lg",
          secondary: "bg-neutral-700 hover:bg-neutral-800 text-white shadow-md hover:shadow-lg",
          outline: "border-2 border-neutral-700 hover:bg-neutral-700 text-neutral-700 hover:text-white",
        };

        const sizeClasses = {
          sm: "px-4 py-2 text-sm",
          md: "px-6 py-3 text-base",
          lg: "px-8 py-4 text-lg",
        };

        const alignmentClasses = {
          left: "justify-start",
          center: "justify-center",
          right: "justify-end",
        };

        return (
          <div className="py-6 px-6">
            <div className={`content-container flex ${alignmentClasses[alignment]}`}>
              <Link
                href={link}
                className={`inline-block font-semibold rounded-lg transition-all duration-200 ${variantClasses[variant]} ${sizeClasses[size]}`}
              >
                {text}
              </Link>
            </div>
          </div>
        );
      },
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
