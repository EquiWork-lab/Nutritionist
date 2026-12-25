import { cookies } from "next/headers";

export type Locale = "ru" | "en";

/**
 * Reads the current locale from the 'locale' cookie.
 * Server-only (uses next/headers). Defaults to 'ru'.
 */
export async function getLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const value = cookieStore.get("locale")?.value;
  return value === "en" ? "en" : "ru";
}
