import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://gsrrigoqquelvmixntof.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdzcnJpZ29xcXVlbHZtaXhudG9mIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU5MTAxMjgsImV4cCI6MjA3MTQ4NjEyOH0.C2uiP9g6I0HyHn7yJhqPD72HMI14sfzSw9NsNPDx-3I';

export const supabase = createClient(supabaseUrl, supabaseKey);