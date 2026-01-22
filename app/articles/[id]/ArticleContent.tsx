'use client';

import { ArticleRenderer } from '@pantheon-systems/pcc-react-sdk/components';
import type { Article } from '@pantheon-systems/pcc-react-sdk/server';

interface ArticleContentProps {
  article: Article;
}

export default function ArticleContent({ article }: ArticleContentProps) {
  return <ArticleRenderer article={article} />;
}
