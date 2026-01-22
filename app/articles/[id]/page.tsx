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
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 40 }}>
      <Link
        href="/articles"
        style={{
          display: 'inline-block',
          marginBottom: 24,
          color: '#0070f3',
          textDecoration: 'none',
        }}
      >
        ← Back to Articles
      </Link>

      <ArticleContent article={article} />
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
