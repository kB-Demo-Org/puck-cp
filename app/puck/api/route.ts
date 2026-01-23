import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";

export async function POST(request: Request) {
  const payload = await request.json();

  try {
    // Upsert (insert or update) the page data
    const { error } = await supabaseServer
      .from('puck_pages')
      .upsert({
        id: payload.path,
        data: payload.data,
        updated_at: new Date().toISOString(),
      });

    if (error) {
      console.error('Supabase error saving page:', error);
      return NextResponse.json(
        { error: 'Failed to save page', details: error.message },
        { status: 500 }
      );
    }

    // Purge Next.js cache
    revalidatePath(payload.path);

    // If updating article template, revalidate all article detail pages
    if (payload.path === '/articles/template') {
      revalidatePath('/articles/[id]', 'page');
    }

    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error('Error saving page to Supabase:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
