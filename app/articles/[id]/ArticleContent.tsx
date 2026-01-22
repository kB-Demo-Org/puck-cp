'use client';

import { ArticleRenderer } from '@pantheon-systems/pcc-react-sdk/components';
import type { Article } from '@pantheon-systems/pcc-react-sdk/server';

interface ArticleContentProps {
  article: Article;
}

export default function ArticleContent({ article }: ArticleContentProps) {
  return (
    <article className="prose prose-neutral max-w-none">
      <h1 className="mb-6 text-4xl font-bold text-neutral-900">
        {article.title}
      </h1>
      <ArticleRenderer article={article} />
    </article>
  );
}
