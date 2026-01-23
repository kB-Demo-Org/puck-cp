import { createClient } from '@supabase/supabase-js';

// Server-side client with service role key (for API routes)
export const supabaseServer = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

// Client-side client with anon key (for browser code)
export const supabaseClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// TypeScript types for our Puck pages table
export interface PuckPage {
  id: string;              // Route path like "/" or "/articles"
  data: any;               // Puck JSON data
  published_at: string;
  updated_at: string;
  created_by?: string;
}
