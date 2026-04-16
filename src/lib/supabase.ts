import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  const missingVars: string[] = [];
  if (!supabaseUrl) missingVars.push("VITE_SUPABASE_URL");
  if (!supabaseAnonKey) missingVars.push("VITE_SUPABASE_ANON_KEY");

  console.error("❌ Missing Supabase environment variables:", missingVars.join(", "));
  console.error("📝 Add them to your .env file in the project root:");
  console.error("   VITE_SUPABASE_URL=https://your-project.supabase.co");
  console.error("   VITE_SUPABASE_ANON_KEY=your-anon-key");
  console.error("🔄 Then restart the dev server (Ctrl+C, then npm run dev)");
  console.error("📖 Credentials: https://app.supabase.com/project/_/settings/api");

  throw new Error(
    `Missing Supabase environment variables: ${missingVars.join(", ")}. ` +
      `Add them to .env and restart the dev server.`,
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
