'use client';

import { useEffect, useState } from 'react';
import { ArticleRenderer } from '@pantheon-systems/pcc-react-sdk/components';
import type { Article } from '@pantheon-systems/pcc-react-sdk/server';

interface ArticleBodyProps {
  articleId: string;
}

export default function ArticleBody({ articleId }: ArticleBodyProps) {
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchArticle() {
      try {
        setLoading(true);
        const response = await fetch(`/api/pantheon/article/${articleId}`);

        if (!response.ok) {
          throw new Error('Failed to fetch article');
        }

        const data = await response.json();
        setArticle(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    fetchArticle();
  }, [articleId]);

  if (loading) {
    return (
      <div style={{ padding: 64, textAlign: 'center' }}>
        <p style={{ color: '#666' }}>Loading article...</p>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div style={{ padding: 64, textAlign: 'center' }}>
        <p style={{ color: '#d32f2f' }}>Error loading article: {error}</p>
      </div>
    );
  }

  return (
    <div style={{ padding: 64 }}>
      <h1 style={{ marginBottom: 24, fontSize: 36, fontWeight: 700 }}>
        {article.title}
      </h1>
      <ArticleRenderer article={article} />
    </div>
  );
}
