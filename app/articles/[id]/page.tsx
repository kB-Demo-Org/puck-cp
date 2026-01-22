import { pantheonClient, COLLECTION_ID } from '@/lib/pantheon-client';
import { getArticle, getArticles } from '@pantheon-systems/pcc-react-sdk/server';
import ArticleContent from './ArticleContent';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Metadata } from 'next';

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;

  try {
    const article = await getArticle(pantheonClient, id, {
      collectionId: COLLECTION_ID,
    });

    return {
      title: article.title || 'Article',
      description: article.snippet?.substring(0, 160) || '',
    };
  } catch {
    return { title: 'Article Not Found' };
  }
}

export default async function ArticlePage({ params }: Props) {
  const { id } = await params;

  let article;
  try {
    article = await getArticle(pantheonClient, id, {
      collectionId: COLLECTION_ID,
    });
  } catch (error) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header Navigation */}
      <div className="border-b border-neutral-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <Link
            href="/articles"
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-900 no-underline transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Articles
          </Link>
        </div>
      </div>

      {/* Article Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <ArticleContent article={article} />
      </div>
    </div>
  );
}

export async function generateStaticParams() {
  try {
    const articles = await getArticles(pantheonClient, {
      collectionId: COLLECTION_ID,
    });
    return articles.map((article) => ({ id: article.id }));
  } catch {
    return [];
  }
}

export const revalidate = 60;
