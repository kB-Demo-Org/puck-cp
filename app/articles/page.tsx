import { pantheonClient, COLLECTION_ID } from '@/lib/pantheon-client';
import { getArticles } from '@pantheon-systems/pcc-react-sdk/server';
import ArticlesList from './ArticlesList';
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
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-neutral-50 to-neutral-100 border-b border-neutral-200">
        <div className="content-container py-16 px-6">
          <h1 className="text-4xl md:text-5xl font-bold text-neutral-900 mb-4">
            Articles
          </h1>
          <p className="text-xl text-neutral-600 max-w-3xl">
            Explore our collection of articles powered by Pantheon Content Publisher.
            All content is managed in a headless CMS and rendered with custom layouts.
          </p>
        </div>
      </div>

      {/* Articles List */}
      <div className="content-container py-12 px-6">
        <ArticlesList articles={articles} />
      </div>

      {/* CTA Section */}
      <div className="bg-neutral-900 text-white mt-16">
        <div className="content-container py-16 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-xl text-neutral-300 mb-8 leading-relaxed">
              Discover how Pantheon Content Publisher can power your content strategy.
              Talk to our sales team to learn more about enterprise solutions.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="https://pantheon.io/contact"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-primary-500 hover:bg-primary-600 text-neutral-900 font-semibold px-8 py-4 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg no-underline"
              >
                Contact Sales
              </a>
              <Link
                href="/test-components"
                className="inline-block bg-transparent border-2 border-white hover:bg-white hover:text-neutral-900 text-white font-semibold px-8 py-4 rounded-lg transition-all duration-200 no-underline"
              >
                Explore Components
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const revalidate = 60;
