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
    <div className="content-container py-10">
      <h1 className="text-4xl font-bold text-neutral-900 mb-8">Articles</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
        <p className="text-center text-neutral-600 mt-10">
          No articles found.
        </p>
      )}
    </div>
  );
}

export const revalidate = 60;
