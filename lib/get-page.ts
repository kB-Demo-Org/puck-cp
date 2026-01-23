import { Data } from "@puckeditor/core";
import { supabaseServer } from "./supabase";

/**
 * Fetch a Puck page from Supabase by its route path.
 * This is used server-side to render pages.
 *
 * @param path - The route path (e.g., "/", "/articles", "/about")
 * @returns Puck page data or null if not found
 */
export async function getPage(path: string): Promise<Data | null> {
  try {
    const { data, error } = await supabaseServer
      .from('puck_pages')
      .select('data')
      .eq('id', path)
      .single();

    if (error) {
      // Not found is expected for new pages
      if (error.code === 'PGRST116') {
        return null;
      }
      console.error('Supabase error fetching page:', error);
      return null;
    }

    return data?.data || null;
  } catch (error) {
    console.error('Error fetching page from Supabase:', error);
    return null;
  }
}
