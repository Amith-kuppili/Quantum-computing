import { createClient } from "@supabase/supabase-js";

// With Vite, env vars must be prefixed VITE_
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_KEY
);
