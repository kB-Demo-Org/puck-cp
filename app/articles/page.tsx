import { pantheonClient, COLLECTION_ID } from '@/lib/pantheon-client';
import { getArticles } from '@pantheon-systems/pcc-react-sdk/server';
import Link from 'next/link';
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
          <Link
            key={article.id}
            href={`/articles/${article.id}`}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div
              style={{
                border: '1px solid #e0e0e0',
                borderRadius: 8,
                padding: 24,
                height: '100%',
                cursor: 'pointer',
                transition: 'transform 0.2s, box-shadow 0.2s',
              }}
            >
              <h2 style={{ marginBottom: 12, fontSize: 20 }}>
                {article.title}
              </h2>
              <p style={{ color: '#666', fontSize: 14 }}>
                {article.body?.replace(/<[^>]*>/g, '').substring(0, 150)}...
              </p>
            </div>
          </Link>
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
