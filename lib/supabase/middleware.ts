import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { config } from "@/lib/config";

type CookieToSet = { name: string; value: string; options?: CookieOptions };

/**
 * Refreshes the Supabase auth session on every request and forwards cookies.
 * /dashboard/* requires a signed-in user; everyone else goes to /login. The
 * owner check itself lives in requireOwner() (lib/auth.ts).
 * If Supabase isn't configured yet, public pages pass through untouched so the
 * site still runs with no keys, but /dashboard stays closed.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const { pathname } = request.nextUrl;
  const isDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  if (!config.supabase.url || !config.supabase.anonKey) {
    return isDashboard ? NextResponse.redirect(new URL("/login", request.url)) : response;
  }

  const supabase = createServerClient(
    config.supabase.url,
    config.supabase.anonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          cookiesToSet.forEach(({ name, value }: CookieToSet) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }: CookieToSet) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isDashboard && !user) {
    const redirectResponse = NextResponse.redirect(new URL("/login", request.url));
    // Keep any session cookies Supabase just refreshed or cleared.
    response.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));
    return redirectResponse;
  }

  return response;
}
