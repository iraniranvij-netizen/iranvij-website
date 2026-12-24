import { createClient } from '@supabase/supabase-js';
import { createTimeoutFetch } from '../utils/network';

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ||
  'https://lggvvnqbxtiypcueydtp.supabase.co';

const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_EhaWYAbRC_zqowdRqG8nGQ_hRXuGGFi';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
  global: {
    fetch: createTimeoutFetch(10_000),
  },
});
