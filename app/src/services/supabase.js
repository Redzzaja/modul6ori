// app/src/services/supabase.js
import { createClient } from "@supabase/supabase-js";

// GANTI DENGAN URL DAN ANON KEY PROYEK SUPABASE ANDA
const SUPABASE_URL = "https://sjzfacnvhxygnxaschar.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNqemZhY252aHh5Z254YXNjaGFyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM1MTcxMTYsImV4cCI6MjA3OTA5MzExNn0.xzXBdNTExk8TsH5k2_KpSX1QL1QVBQeyXYQaMzdVhKA";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
