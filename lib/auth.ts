import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { config, isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";

/** Comma-separated env value -> normalized, non-empty entries. */
function parseList(value: string): string[] {
  return value
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Is this user the owner? Decided by the permanent Supabase user id.
 *
 * Fails closed: an empty ADMIN_USER_IDS means nobody is the owner, even when
 * ADMIN_EMAILS is set. ADMIN_EMAILS is an optional fallback and only counts
 * for a confirmed address. Confirmation is read from `email_confirmed_at`,
 * which only Supabase Auth can write; `user_metadata.email_verified` must not
 * be used here because users can edit their own metadata.
 */
function isOwner(user: User): boolean {
  const ids = parseList(config.admin.userIds);
  if (ids.length === 0) return false;
  if (ids.includes(user.id.toLowerCase())) return true;

  return Boolean(
    user.email &&
      user.email_confirmed_at &&
      parseList(config.admin.emails).includes(user.email.toLowerCase())
  );
}

/**
 * Server-side owner gate. Must be the FIRST statement of every page and server
 * action that uses the service-role client, because that client bypasses RLS.
 * Call it outside try/catch: `redirect` works by throwing.
 */
export async function requireOwner(): Promise<User> {
  if (!isSupabaseConfigured()) redirect("/login");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isOwner(user)) redirect("/login");
  return user;
}
