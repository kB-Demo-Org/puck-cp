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
          height: '100%',
          cursor: 'pointer',
          transition: 'transform 0.2s, box-shadow 0.2s',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-4px)';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        {showImage && imageUrl && (
          <div
            style={{
              width: '100%',
              height: 200,
              backgroundImage: `url(${imageUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
        )}
        <div style={{ padding: 24 }}>
          <h2
            style={{
              marginTop: 0,
              marginBottom: 12,
              fontSize: 20,
              fontWeight: 600,
            }}
          >
            {title}
          </h2>
          {displaySnippet && (
            <p
              style={{
                color: '#666',
                fontSize: 14,
                lineHeight: 1.6,
                margin: 0,
              }}
            >
              {displaySnippet.substring(0, 150)}
              {displaySnippet.length > 150 ? '...' : ''}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
