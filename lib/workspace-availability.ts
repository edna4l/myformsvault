import { getOptionalSupabaseEnv } from "@/utils/supabase/shared";

// Server-side check only. Do not expose connection strings or configuration values.
export function isWorkspaceConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && getOptionalSupabaseEnv());
}
