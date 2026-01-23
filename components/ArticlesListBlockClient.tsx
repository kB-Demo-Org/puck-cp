'use client';

import { useEffect, useState } from 'react';
import ArticlesList from '@/app/articles/ArticlesList';

export function ArticlesListBlockClient() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchArticles() {
      try {
        const response = await fetch('/api/pantheon/articles');
        const data = await response.json();
        setArticles(data);
      } catch (error) {
        console.error('Failed to fetch articles:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchArticles();
  }, []);

  if (loading) {
    return (
      <div className="py-12 px-6">
        <div className="content-container text-center">
          <p className="text-neutral-600">Loading articles...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 px-6">
      <div className="content-container">
        <ArticlesList articles={articles} />
      </div>
    </div>
  );
}
