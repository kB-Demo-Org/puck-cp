'use client';

import { ArticleRenderer } from '@pantheon-systems/pcc-react-sdk/components';
import type { Article } from '@pantheon-systems/pcc-react-sdk/server';

interface ArticleContentProps {
  article: Article;
}

export default function ArticleContent({ article }: ArticleContentProps) {
  return (
    <article>
      <h1 style={{ marginBottom: 24, fontSize: 36, fontWeight: 700 }}>
        {article.title}
      </h1>
      <ArticleRenderer article={article} />
    </article>
  );
}
