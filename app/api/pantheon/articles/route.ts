import { NextRequest, NextResponse } from 'next/server';
import { pantheonClient, COLLECTION_ID } from '@/lib/pantheon-client';
import { getArticles } from '@pantheon-systems/pcc-react-sdk/server';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search') || '';

    const articles = await getArticles(pantheonClient, {
      collectionId: COLLECTION_ID,
    });

    const filtered = search
      ? articles.filter((article) =>
          article.title.toLowerCase().includes(search.toLowerCase())
        )
      : articles;

    return NextResponse.json(filtered);
  } catch (error) {
    console.error('Error fetching articles:', error);
    return NextResponse.json(
      { error: 'Failed to fetch articles' },
      { status: 500 }
    );
  }
}
