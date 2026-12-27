"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import type { Locale } from "@/lib/i18n";

/**
 * Persists the chosen locale in a cookie (1 year) and revalidates the home page
 * so server components re-render with the new language.
 */
export async function setLocale(locale: Locale): Promise<void> {
  const value: Locale = locale === "en" ? "en" : "ru";
  const cookieStore = await cookies();
  cookieStore.set("locale", value, {
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });
  revalidatePath("/");
}
