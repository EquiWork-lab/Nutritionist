"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/config";

const copy = {
  ru: {
    back: "← На главную",
    title: "Регистрация",
    notConfigured:
      "Supabase ещё не настроен. Заполни NEXT_PUBLIC_SUPABASE_URL и NEXT_PUBLIC_SUPABASE_ANON_KEY в .env.local.",
    email: "Email",
    password: "Пароль",
    submit: "Создать аккаунт",
    submitting: "Создаём…",
    haveAccount: "Уже есть аккаунт?",
    login: "Войти",
    check: "Проверьте почту для подтверждения аккаунта.",
  },
  en: {
    back: "← Back home",
    title: "Sign up",
    notConfigured:
      "Supabase is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.",
    email: "Email",
    password: "Password",
    submit: "Create account",
    submitting: "Creating…",
    haveAccount: "Already have an account?",
    login: "Sign in",
    check: "Check your email to confirm your account.",
  },
} as const;

type Locale = "ru" | "en";

function readLocale(): Locale {
  if (typeof document === "undefined") return "ru";
  const match = document.cookie.match(/(?:^|;\s*)locale=(ru|en)/);
  return match && match[1] === "en" ? "en" : "ru";
}

export default function Signup() {
  const router = useRouter();
  const [locale] = useState<Locale>(readLocale);
  const t = copy[locale];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const configured = isSupabaseConfigured();

  async function signUp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      if (data.session) {
        router.push("/dashboard");
      } else {
        setNotice(t.check);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <Link href="/" className="text-sm text-[var(--color-sage-dark)]">
        {t.back}
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">{t.title}</h1>

      {!configured && (
        <p className="mt-4 rounded-lg bg-white p-3 text-sm text-[var(--color-graphite)]/70">
          {t.notConfigured}
        </p>
      )}

      <form onSubmit={signUp} className="mt-6 space-y-4">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t.email}
          className="w-full rounded-lg border border-[var(--color-graphite)]/20 bg-white px-4 py-3"
        />
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t.password}
          className="w-full rounded-lg border border-[var(--color-graphite)]/20 bg-white px-4 py-3"
        />
        <button
          type="submit"
          disabled={!configured || loading}
          className="w-full rounded-full bg-[var(--color-sage)] px-5 py-3 font-medium text-white disabled:opacity-50"
        >
          {loading ? t.submitting : t.submit}
        </button>
        {notice && <p className="text-sm text-[var(--color-sage-dark)]">{notice}</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>

      <p className="mt-6 text-sm text-[var(--color-graphite)]/70">
        {t.haveAccount}{" "}
        <Link href="/login" className="text-[var(--color-sage-dark)] underline">
          {t.login}
        </Link>
      </p>
    </main>
  );
}
