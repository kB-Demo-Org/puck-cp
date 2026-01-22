import { pantheonClient, COLLECTION_ID } from '@/lib/pantheon-client';
import { getArticle, getArticles } from '@pantheon-systems/pcc-react-sdk/server';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import ArticleContent from '@/components/ArticleContent';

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
      <div className="py-8 px-6">
        <div className="content-container max-w-4xl">
          <article className="prose prose-lg prose-neutral max-w-none">
            <h1 className="mb-4 text-4xl md:text-5xl font-bold text-neutral-900 leading-tight tracking-tight">
              {article.title}
            </h1>

            {article.publishedDate && (
              <div className="mb-8 pb-8 border-b border-neutral-200">
                <time className="text-sm text-neutral-500">
                  {new Date(article.publishedDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </time>
              </div>
            )}

            <div className="
              prose-headings:font-bold
              prose-headings:tracking-tight
              prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-4
              prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-3
              prose-h4:text-xl prose-h4:mt-6 prose-h4:mb-2
              prose-a:text-blue-600 prose-a:no-underline hover:prose-a:text-blue-700 hover:prose-a:underline
              prose-strong:text-neutral-900 prose-strong:font-semibold
              prose-code:text-sm prose-code:bg-neutral-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:font-mono
              prose-pre:bg-neutral-900 prose-pre:text-neutral-100
              prose-ul:my-6 prose-ul:list-disc prose-ul:pl-6
              prose-ol:my-6 prose-ol:list-decimal prose-ol:pl-6
              prose-li:my-2 prose-li:text-neutral-700
              prose-blockquote:border-l-4 prose-blockquote:border-primary-500 prose-blockquote:pl-6 prose-blockquote:italic
              prose-img:rounded-lg prose-img:shadow-md
              [&_p]:!mb-6 [&_p]:!mt-0 [&_p]:text-neutral-700 [&_p]:leading-relaxed
            ">
              <ArticleContent article={article} />
            </div>
          </article>
        </div>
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
