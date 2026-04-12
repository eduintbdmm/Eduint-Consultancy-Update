import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;

// Initialize the Supabase client (null if env vars are not configured)
export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export type Lead = {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  industry?: string;
  services: string[];
  budget?: string;
  timeline?: string;
  preferred_date?: string;
  preferred_time?: string;
  message?: string;
  status?: string;
  created_at?: string;
};
