import { NextRequest, NextResponse } from 'next/server';
import { pantheonClient, COLLECTION_ID } from '@/lib/pantheon-client';
import { getArticle } from '@pantheon-systems/pcc-react-sdk/server';

type Params = {
  id: string;
};

export async function GET(
  request: NextRequest,
  context: { params: Promise<Params> }
) {
  try {
    const { id } = await context.params;

    const article = await getArticle(pantheonClient, id, {
      collectionId: COLLECTION_ID,
    });

    return NextResponse.json(article);
  } catch (error) {
    console.error('Error fetching article:', error);
    return NextResponse.json(
      { error: 'Failed to fetch article' },
      { status: 500 }
    );
  }
}
