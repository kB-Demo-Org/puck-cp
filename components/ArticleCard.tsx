'use client';

import Link from 'next/link';

interface ArticleCardProps {
  id: string;
  title: string | null;
  snippet?: string | null;
  imageUrl?: string;
  showImage?: boolean;
}

export default function ArticleCard({
  id,
  title,
  snippet,
  imageUrl,
  showImage = true,
}: ArticleCardProps) {
  // snippet is pre-cleaned by the server component
  const displaySnippet = snippet || '';

  return (
    <Link
      href={`/articles/${id}`}
      className="block no-underline text-inherit"
    >
      <div className="border border-neutral-200 rounded-lg overflow-hidden h-full cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
        {showImage && imageUrl && (
          <div
            className="w-full h-48 bg-cover bg-center"
            style={{ backgroundImage: `url(${imageUrl})` }}
          />
        )}
        <div className="p-6">
          <h2 className="mt-0 mb-3 text-xl font-semibold text-neutral-900">
            {title}
          </h2>
          {displaySnippet && (
            <p className="text-neutral-600 text-sm leading-relaxed m-0">
              {displaySnippet.substring(0, 150)}
              {displaySnippet.length > 150 ? '...' : ''}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
