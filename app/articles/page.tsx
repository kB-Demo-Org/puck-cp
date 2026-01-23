import { getPage } from '@/lib/get-page';
import { Client } from '../[[...puckPath]]/client';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPage('/articles');

  return {
    title: data?.root?.props?.title || 'Articles - Content Publisher',
    description: 'Browse all articles from Pantheon Content Publisher',
  };
}

export default async function ArticlesPage() {
  const data = await getPage('/articles');

  if (!data) {
    return notFound();
  }

  return <Client data={data} />;
}

export const revalidate = 60;
