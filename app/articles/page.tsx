import { pantheonClient, COLLECTION_ID } from '@/lib/pantheon-client';
import { getArticles } from '@pantheon-systems/pcc-react-sdk/server';
import ArticlesList from './ArticlesList';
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
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary-500 via-yellow-400 to-primary-600 text-neutral-900">
        <div className="content-container py-20 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Articles from Content Publisher</h1>
            <p className="text-xl md:text-2xl mb-8 opacity-90">
              Browse our collection of articles powered by Pantheon's headless CMS. Search, filter, and explore content seamlessly.
            </p>
          </div>
        </div>
      </div>

      {/* Articles List */}
      <div className="py-12 px-6">
        <div className="content-container">
          <ArticlesList articles={articles} />
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-neutral-100 py-16 px-6">
        <div className="content-container max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-lg text-neutral-600 mb-8">
            Learn how Pantheon Content Publisher can power your next project with flexible, headless content management.
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <a
              href="/contact"
              className="inline-block px-8 py-4 bg-primary-500 text-neutral-900 font-semibold rounded-lg hover:bg-primary-600 transition-colors no-underline"
            >
              Contact Sales
            </a>
            <a
              href="/test-components"
              className="inline-block px-8 py-4 border-2 border-neutral-300 text-neutral-900 font-semibold rounded-lg hover:border-neutral-400 transition-colors no-underline"
            >
              Explore Components
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export const revalidate = 60;
