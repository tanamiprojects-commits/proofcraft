import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

// שימוש ב-SDK הרגיל לדפדפן כדי לעקוף את באג המפתחות החדשים ב-ssr
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
export const ADMIN_EMAIL = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "tanami.projects@gmail.com").toLowerCase();