import type { Config } from "@puckeditor/core";
import React from "react";
import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import ArticlesList from "@/app/articles/ArticlesList";
import ArticleContent from "@/components/ArticleContent";
import { stripMarkdown } from "@/lib/utils/stripMarkdown";

type Props = {
  HeadingBlock: {
    title: string;
    level: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
    alignment: "left" | "center" | "right";
  };
  HeroBlock: {
    title: string;
    description: string;
    buttonText?: string;
    buttonLink?: string;
    alignment: "left" | "center";
    background: "gradient" | "light" | "dark" | "primary";
  };
  GridBlock: {
    columns: "1" | "2" | "3" | "4";
    gap: "sm" | "md" | "lg";
  };
  TextBlock: {
    content: string;
    size: "sm" | "base" | "lg" | "xl";
    alignment: "left" | "center" | "right";
    color: "default" | "muted" | "primary" | "dark";
  };
  ButtonBlock: {
    text: string;
    link: string;
    variant: "primary" | "secondary" | "outline";
    size: "sm" | "md" | "lg";
    alignment: "left" | "center" | "right";
  };
  ImageBlock: {
    imageUrl: string;
    alt: string;
    caption?: string;
    size: "sm" | "md" | "lg" | "full";
    alignment: "left" | "center" | "right";
  };
  SpacerBlock: {
    height: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
  };
  DividerBlock: {
    style: "solid" | "dashed" | "dotted";
    width: "narrow" | "medium" | "full";
    color: "light" | "dark" | "primary";
  };
  ColumnsBlock: {
    columns: "2" | "3";
    gap: "sm" | "md" | "lg";
    distribution: "equal" | "sidebar-left" | "sidebar-right";
  };
  ContainerBlock: {
    maxWidth: "sm" | "md" | "lg" | "xl" | "full";
    padding: "none" | "sm" | "md" | "lg";
  };
  SectionBlock: {
    background: "none" | "light" | "dark" | "primary";
    paddingY: "sm" | "md" | "lg" | "xl";
  };
  QuoteBlock: {
    quote: string;
    author?: string;
    role?: string;
    alignment: "left" | "center";
  };
  ListBlock: {
    items: string;
    type: "unordered" | "ordered";
    style: "default" | "checkmarks" | "numbers";
  };
  CalloutBlock: {
    title?: string;
    content: string;
    type: "info" | "warning" | "success" | "error";
    icon: boolean;
  };
  ArticlesListBlock: {};
  ArticleDetailBlock: {};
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
        level: {
          type: "radio",
          options: [
            { label: "H1 (Largest)", value: "h1" },
            { label: "H2", value: "h2" },
            { label: "H3", value: "h3" },
            { label: "H4", value: "h4" },
            { label: "H5", value: "h5" },
            { label: "H6 (Smallest)", value: "h6" },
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
        title: "Heading",
        level: "h1",
        alignment: "center",
      },
      render: ({ title, level, alignment }) => {
        const HeadingTag = level as React.ElementType;

        const levelClasses = {
          h1: "text-4xl md:text-5xl",
          h2: "text-3xl md:text-4xl",
          h3: "text-2xl md:text-3xl",
          h4: "text-xl md:text-2xl",
          h5: "text-lg md:text-xl",
          h6: "text-base md:text-lg",
        };

        const alignmentClasses = {
          left: "text-left",
          center: "text-center",
          right: "text-right",
        };

        return (
          <div className="py-16 px-6">
            <HeadingTag className={`${levelClasses[level]} ${alignmentClasses[alignment]} font-bold text-neutral-900`}>
              {title}
            </HeadingTag>
          </div>
        );
      },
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
        background: {
          type: "radio",
          options: [
            { label: "Gradient", value: "gradient" },
            { label: "Light", value: "light" },
            { label: "Dark", value: "dark" },
            { label: "Primary Gold", value: "primary" },
          ],
        },
      },
      defaultProps: {
        title: "Welcome to Your Site",
        description: "Create beautiful pages with powerful content blocks.",
        buttonText: "Get Started",
        buttonLink: "/articles",
        alignment: "center",
        background: "gradient",
      },
      render: ({ title, description, buttonText, buttonLink, alignment, background }) => {
        const alignmentClasses = {
          left: "text-left items-start",
          center: "text-center items-center",
        };

        const backgroundClasses = {
          gradient: "bg-gradient-to-br from-neutral-50 to-neutral-100",
          light: "bg-neutral-50",
          dark: "bg-neutral-900",
          primary: "bg-primary-500",
        };

        const textColorClasses = {
          gradient: "text-neutral-900",
          light: "text-neutral-900",
          dark: "text-white",
          primary: "text-neutral-900",
        };

        const descColorClasses = {
          gradient: "text-neutral-600",
          light: "text-neutral-600",
          dark: "text-neutral-300",
          primary: "text-neutral-800",
        };

        return (
          <div className={`${backgroundClasses[background]} py-20 px-6`}>
            <div className={`content-container flex flex-col ${alignmentClasses[alignment]} gap-6 max-w-6xl`}>
              <h1 className={`text-5xl md:text-6xl font-bold ${textColorClasses[background]} leading-tight`}>
                {title}
              </h1>
              <p className={`text-xl md:text-2xl ${descColorClasses[background]} leading-relaxed max-w-4xl`}>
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
              {puck.renderDropZone({ zone: "grid-items" })}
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
        color: {
          type: "radio",
          options: [
            { label: "Default Gray", value: "default" },
            { label: "Muted", value: "muted" },
            { label: "Primary Gold", value: "primary" },
            { label: "Dark", value: "dark" },
          ],
        },
      },
      defaultProps: {
        content: "Add your text content here. You can write multiple paragraphs and format your content as needed.",
        size: "base",
        alignment: "left",
        color: "default",
      },
      render: ({ content, size, alignment, color }) => {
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

        const colorClasses = {
          default: "text-neutral-700",
          muted: "text-neutral-500",
          primary: "text-primary-500 font-semibold",
          dark: "text-neutral-900",
        };

        return (
          <div className="py-8 px-6">
            <div className="content-container max-w-3xl">
              <p className={`${sizeClasses[size]} ${alignmentClasses[alignment]} ${colorClasses[color]} leading-relaxed whitespace-pre-wrap`}>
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
    ImageBlock: {
      fields: {
        imageUrl: { type: "text" },
        alt: { type: "text" },
        caption: { type: "text" },
        size: {
          type: "radio",
          options: [
            { label: "Small", value: "sm" },
            { label: "Medium", value: "md" },
            { label: "Large", value: "lg" },
            { label: "Full Width", value: "full" },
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
        imageUrl: "https://via.placeholder.com/800x400",
        alt: "Placeholder image",
        caption: "",
        size: "md",
        alignment: "center",
      },
      render: ({ imageUrl, alt, caption, size, alignment }) => {
        const sizeClasses = {
          sm: "max-w-sm",
          md: "max-w-2xl",
          lg: "max-w-4xl",
          full: "max-w-full",
        };

        const alignmentClasses = {
          left: "mr-auto",
          center: "mx-auto",
          right: "ml-auto",
        };

        return (
          <div className="py-8 px-6">
            <div className="content-container">
              <figure className={`${sizeClasses[size]} ${alignmentClasses[alignment]} m-0`}>
                <img
                  src={imageUrl}
                  alt={alt}
                  className="w-full h-auto rounded-lg shadow-md"
                />
                {caption && (
                  <figcaption className="mt-3 text-sm text-neutral-600 text-center italic">
                    {caption}
                  </figcaption>
                )}
              </figure>
            </div>
          </div>
        );
      },
    },
    SpacerBlock: {
      fields: {
        height: {
          type: "radio",
          options: [
            { label: "Extra Small (16px)", value: "xs" },
            { label: "Small (32px)", value: "sm" },
            { label: "Medium (64px)", value: "md" },
            { label: "Large (96px)", value: "lg" },
            { label: "Extra Large (128px)", value: "xl" },
            { label: "2X Large (192px)", value: "2xl" },
          ],
        },
      },
      defaultProps: {
        height: "md",
      },
      render: ({ height }) => {
        const heightClasses = {
          xs: "h-4",
          sm: "h-8",
          md: "h-16",
          lg: "h-24",
          xl: "h-32",
          "2xl": "h-48",
        };

        return <div className={heightClasses[height]} aria-hidden="true" />;
      },
    },
    DividerBlock: {
      fields: {
        style: {
          type: "radio",
          options: [
            { label: "Solid", value: "solid" },
            { label: "Dashed", value: "dashed" },
            { label: "Dotted", value: "dotted" },
          ],
        },
        width: {
          type: "radio",
          options: [
            { label: "Narrow", value: "narrow" },
            { label: "Medium", value: "medium" },
            { label: "Full Width", value: "full" },
          ],
        },
        color: {
          type: "radio",
          options: [
            { label: "Light Gray", value: "light" },
            { label: "Dark Gray", value: "dark" },
            { label: "Primary Gold", value: "primary" },
          ],
        },
      },
      defaultProps: {
        style: "solid",
        width: "full",
        color: "light",
      },
      render: ({ style, width, color }) => {
        const styleClasses = {
          solid: "border-solid",
          dashed: "border-dashed",
          dotted: "border-dotted",
        };

        const widthClasses = {
          narrow: "max-w-xs",
          medium: "max-w-2xl",
          full: "max-w-full",
        };

        const colorClasses = {
          light: "border-neutral-200",
          dark: "border-neutral-700",
          primary: "border-primary-500",
        };

        return (
          <div className="py-8 px-6">
            <div className="content-container">
              <hr
                className={`${widthClasses[width]} mx-auto border-t-2 ${styleClasses[style]} ${colorClasses[color]}`}
              />
            </div>
          </div>
        );
      },
    },
    ColumnsBlock: {
      fields: {
        columns: {
          type: "radio",
          options: [
            { label: "2 Columns", value: "2" },
            { label: "3 Columns", value: "3" },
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
        distribution: {
          type: "radio",
          options: [
            { label: "Equal Width", value: "equal" },
            { label: "Sidebar Left (1/3 - 2/3)", value: "sidebar-left" },
            { label: "Sidebar Right (2/3 - 1/3)", value: "sidebar-right" },
          ],
        },
      },
      defaultProps: {
        columns: "2",
        gap: "md",
        distribution: "equal",
      },
      render: ({ columns, gap, distribution, puck }) => {
        const gapClasses = {
          sm: "gap-4",
          md: "gap-6",
          lg: "gap-8",
        };

        const distributionClasses = {
          equal: columns === "2" ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 md:grid-cols-3",
          "sidebar-left": "grid-cols-1 md:grid-cols-[1fr_2fr]",
          "sidebar-right": "grid-cols-1 md:grid-cols-[2fr_1fr]",
        };

        return (
          <div className="py-8 px-6">
            <div className="content-container">
              <div className={`grid ${distributionClasses[distribution]} ${gapClasses[gap]}`}>
                {columns === "2" ? (
                  <>
                    <div>{puck.renderDropZone({ zone: "column-1" })}</div>
                    <div>{puck.renderDropZone({ zone: "column-2" })}</div>
                  </>
                ) : (
                  <>
                    <div>{puck.renderDropZone({ zone: "column-1" })}</div>
                    <div>{puck.renderDropZone({ zone: "column-2" })}</div>
                    <div>{puck.renderDropZone({ zone: "column-3" })}</div>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      },
    },
    ContainerBlock: {
      fields: {
        maxWidth: {
          type: "radio",
          options: [
            { label: "Small (640px)", value: "sm" },
            { label: "Medium (768px)", value: "md" },
            { label: "Large (1024px)", value: "lg" },
            { label: "Extra Large (1280px)", value: "xl" },
            { label: "Full Width", value: "full" },
          ],
        },
        padding: {
          type: "radio",
          options: [
            { label: "None", value: "none" },
            { label: "Small", value: "sm" },
            { label: "Medium", value: "md" },
            { label: "Large", value: "lg" },
          ],
        },
      },
      defaultProps: {
        maxWidth: "lg",
        padding: "md",
      },
      render: ({ maxWidth, padding, puck }) => {
        const maxWidthClasses = {
          sm: "max-w-sm",
          md: "max-w-md",
          lg: "max-w-4xl",
          xl: "max-w-6xl",
          full: "max-w-full",
        };

        const paddingClasses = {
          none: "p-0",
          sm: "p-4",
          md: "p-6",
          lg: "p-8",
        };

        return (
          <div className="py-8 px-6">
            <div className={`${maxWidthClasses[maxWidth]} ${paddingClasses[padding]} mx-auto`}>
              {puck.renderDropZone({ zone: "container-content" })}
            </div>
          </div>
        );
      },
    },
    SectionBlock: {
      fields: {
        background: {
          type: "radio",
          options: [
            { label: "None (Transparent)", value: "none" },
            { label: "Light Gray", value: "light" },
            { label: "Dark", value: "dark" },
            { label: "Primary Gold", value: "primary" },
          ],
        },
        paddingY: {
          type: "radio",
          options: [
            { label: "Small", value: "sm" },
            { label: "Medium", value: "md" },
            { label: "Large", value: "lg" },
            { label: "Extra Large", value: "xl" },
          ],
        },
      },
      defaultProps: {
        background: "none",
        paddingY: "md",
      },
      render: ({ background, paddingY, puck }) => {
        const backgroundClasses = {
          none: "",
          light: "bg-neutral-50",
          dark: "bg-neutral-900",
          primary: "bg-primary-500",
        };

        const paddingYClasses = {
          sm: "py-8",
          md: "py-16",
          lg: "py-24",
          xl: "py-32",
        };

        const textColorClass = background === "dark" ? "text-white" : "";

        return (
          <div className={`${backgroundClasses[background]} ${paddingYClasses[paddingY]} ${textColorClass}`}>
            <div className="content-container px-6">
              {puck.renderDropZone({ zone: "section-content" })}
            </div>
          </div>
        );
      },
    },
    QuoteBlock: {
      fields: {
        quote: { type: "textarea" },
        author: { type: "text" },
        role: { type: "text" },
        alignment: {
          type: "radio",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
          ],
        },
      },
      defaultProps: {
        quote: "This is a quote that highlights an important message or testimonial.",
        author: "",
        role: "",
        alignment: "left",
      },
      render: ({ quote, author, role, alignment }) => {
        const alignmentClasses = {
          left: "text-left",
          center: "text-center mx-auto",
        };

        return (
          <div className="py-8 px-6">
            <div className="content-container">
              <blockquote className={`max-w-5xl border-l-4 border-primary-500 pl-6 ${alignmentClasses[alignment]}`}>
                <p className="text-xl md:text-2xl text-neutral-700 leading-relaxed italic mb-4">
                  "{quote}"
                </p>
                {(author || role) && (
                  <footer className="text-neutral-600">
                    {author && <cite className="not-italic font-semibold">{author}</cite>}
                    {role && <span className="text-sm"> — {role}</span>}
                  </footer>
                )}
              </blockquote>
            </div>
          </div>
        );
      },
    },
    ListBlock: {
      fields: {
        items: { type: "textarea" },
        type: {
          type: "radio",
          options: [
            { label: "Unordered (Bullets)", value: "unordered" },
            { label: "Ordered (Numbers)", value: "ordered" },
          ],
        },
        style: {
          type: "radio",
          options: [
            { label: "Default", value: "default" },
            { label: "Checkmarks", value: "checkmarks" },
            { label: "Large Numbers", value: "numbers" },
          ],
        },
      },
      defaultProps: {
        items: "First item\nSecond item\nThird item",
        type: "unordered",
        style: "default",
      },
      render: ({ items, type, style }) => {
        const itemArray = items.split("\n").filter(item => item.trim());
        const ListTag = type === "ordered" ? "ol" : "ul";

        const getListClasses = () => {
          if (style === "checkmarks") {
            return "space-y-3";
          }
          if (style === "numbers") {
            return "space-y-4";
          }
          return type === "ordered" ? "list-decimal list-inside space-y-2" : "list-disc list-inside space-y-2";
        };

        return (
          <div className="py-8 px-6">
            <div className="content-container max-w-3xl">
              <ListTag className={getListClasses()}>
                {itemArray.map((item, index) => {
                  if (style === "checkmarks") {
                    return (
                      <li key={index} className="flex items-start gap-3">
                        <span className="text-primary-500 font-bold text-lg mt-0.5">✓</span>
                        <span className="text-neutral-700 leading-relaxed">{item}</span>
                      </li>
                    );
                  }
                  if (style === "numbers") {
                    return (
                      <li key={index} className="flex items-start gap-4">
                        <span className="flex-shrink-0 w-8 h-8 bg-primary-500 text-neutral-900 font-bold rounded-full flex items-center justify-center text-sm">
                          {index + 1}
                        </span>
                        <span className="text-neutral-700 leading-relaxed pt-1">{item}</span>
                      </li>
                    );
                  }
                  return (
                    <li key={index} className="text-neutral-700 leading-relaxed">
                      {item}
                    </li>
                  );
                })}
              </ListTag>
            </div>
          </div>
        );
      },
    },
    CalloutBlock: {
      fields: {
        title: { type: "text" },
        content: { type: "textarea" },
        type: {
          type: "radio",
          options: [
            { label: "Info", value: "info" },
            { label: "Warning", value: "warning" },
            { label: "Success", value: "success" },
            { label: "Error", value: "error" },
          ],
        },
        icon: {
          type: "radio",
          options: [
            { label: "Show Icon", value: true },
            { label: "Hide Icon", value: false },
          ],
        },
      },
      defaultProps: {
        title: "",
        content: "This is an important message that you want to highlight to your readers.",
        type: "info",
        icon: true,
      },
      render: ({ title, content, type, icon }) => {
        const typeStyles = {
          info: {
            bg: "bg-blue-50",
            border: "border-blue-200",
            text: "text-blue-900",
            iconBg: "bg-blue-100",
            icon: "ℹ",
          },
          warning: {
            bg: "bg-yellow-50",
            border: "border-yellow-200",
            text: "text-yellow-900",
            iconBg: "bg-yellow-100",
            icon: "⚠",
          },
          success: {
            bg: "bg-green-50",
            border: "border-green-200",
            text: "text-green-900",
            iconBg: "bg-green-100",
            icon: "✓",
          },
          error: {
            bg: "bg-red-50",
            border: "border-red-200",
            text: "text-red-900",
            iconBg: "bg-red-100",
            icon: "✕",
          },
        };

        const style = typeStyles[type];

        return (
          <div className="py-8 px-6">
            <div className="content-container max-w-3xl">
              <div className={`${style.bg} ${style.border} border-l-4 rounded-lg p-6 flex gap-4`}>
                {icon && (
                  <div className={`${style.iconBg} ${style.text} w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0`}>
                    {style.icon}
                  </div>
                )}
                <div className="flex-1">
                  {title && (
                    <h4 className={`${style.text} font-bold text-lg mb-2 m-0`}>
                      {title}
                    </h4>
                  )}
                  <p className={`${style.text} m-0 leading-relaxed whitespace-pre-wrap`}>
                    {content}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      },
    },
    ArticlesListBlock: {
      fields: {},
      defaultProps: {},
      render: () => {
        return (
          <div className="py-8 px-6 bg-blue-50 border-2 border-blue-200 rounded-lg">
            <div className="content-container">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">📰 Articles List</h3>
                <p className="text-sm text-blue-700 mb-4">
                  The articles list is managed at the <strong>/articles</strong> route.
                </p>
                <p className="text-xs text-blue-600">
                  This is a placeholder block. Articles are displayed on the dedicated /articles page.
                </p>
              </div>
            </div>
          </div>
        );
      },
    },
    ArticleDetailBlock: {
      fields: {},
      defaultProps: {},
      render: () => {
        return (
          <div className="py-8 px-6 bg-green-50 border-2 border-green-200 rounded-lg">
            <div className="content-container max-w-4xl">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-green-900 mb-2">📄 Article Detail</h3>
                <p className="text-sm text-green-700 mb-4">
                  Article details are managed at <strong>/articles/[id]</strong> routes.
                </p>
                <p className="text-xs text-green-600">
                  This is a placeholder block. Individual articles are displayed on their dedicated pages.
                </p>
              </div>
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
          return (
            <div className="py-8 px-6">
              <div className="content-container max-w-4xl">
                <article className="prose prose-lg prose-neutral max-w-none">
                  <h1 className="mb-4 text-4xl md:text-5xl font-bold text-neutral-900 leading-tight tracking-tight">
                    {article.title}
                  </h1>
                  <div className="[&_p]:!mb-6 [&_p]:!mt-0 [&_p]:text-neutral-700 [&_p]:leading-relaxed">
                    <p>{cleanSnippet}</p>
                    <Link
                      href={`/articles/${article.id}`}
                      className="inline-block mt-6 text-primary-600 hover:text-primary-700 font-semibold"
                    >
                      Read full article →
                    </Link>
                  </div>
                </article>
              </div>
            </div>
          );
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
