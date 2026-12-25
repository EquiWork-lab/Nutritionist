import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

/**
 * ТОЛЬКО ДЛЯ ПРОБНОЙ ВЕРСИИ. Закрывает весь сайт паролем (HTTP Basic),
 * чтобы пробную версию не открыли посторонние. На рабочем сайте НЕ
 * использовать (там обычный proxy.ts без этого блока).
 *
 * Как включить на пробной версии:
 *   1) переименовать этот файл в proxy.ts (заменив обычный на пробной),
 *   2) задать в окружении пробной версии TRIAL_PASSWORD=<любой пароль>
 *      (по желанию TRIAL_USER, по умолчанию "trial").
 * Если TRIAL_PASSWORD не задан — пароль не спрашивается (удобно локально).
 */
export async function proxy(request: NextRequest) {
  const pass = process.env.TRIAL_PASSWORD;
  if (pass) {
    const user = process.env.TRIAL_USER || "trial";
    const header = request.headers.get("authorization") || "";
    const expected = "Basic " + btoa(`${user}:${pass}`);
    if (header !== expected) {
      return new NextResponse("Требуется пароль", {
        status: 401,
        headers: { "WWW-Authenticate": 'Basic realm="Nutritionist trial"' },
      });
    }
  }
  return await updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
