import { pantheonClient, COLLECTION_ID } from '@/lib/pantheon-client';
import { getArticles } from '@pantheon-systems/pcc-react-sdk/server';
import ArticleCard from '@/components/ArticleCard';
import { stripMarkdown } from '@/lib/utils/stripMarkdown';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Articles - Content Publisher',
  description: 'Browse all articles from Pantheon Content Publisher',
};

export default async function ArticlesPage() {
  const articles = await getArticles(pantheonClient, {
    collectionId: COLLECTION_ID,
  });

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: 40 }}>
      <h1 style={{ marginBottom: 32 }}>Articles</h1>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: 24,
        }}
      >
        {articles.map((article) => (
          <ArticleCard
            key={article.id}
            id={article.id}
            title={article.title}
            snippet={article.snippet ? stripMarkdown(article.snippet) : undefined}
            imageUrl={article.metadata?.image as string | undefined}
          />
        ))}
      </div>

      {articles.length === 0 && (
        <p style={{ textAlign: 'center', color: '#666', marginTop: 40 }}>
          No articles found.
        </p>
      )}
    </div>
  );
}

export const revalidate = 60;
