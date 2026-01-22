'use client';

import { useEffect, useState } from 'react';
import { ArticleRenderer } from '@pantheon-systems/pcc-react-sdk/components';
import type { Article } from '@pantheon-systems/pcc-react-sdk/server';

interface ArticleContentProps {
  article: Article;
}

export default function ArticleContent({ article }: ArticleContentProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="min-h-[200px]">Loading article content...</div>;
  }

  return <ArticleRenderer article={article} />;
}
