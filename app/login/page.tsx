"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/config";

const copy = {
  ru: {
    back: "← На главную",
    title: "Вход в кабинет",
    notConfigured:
      "Supabase ещё не настроен. Заполни NEXT_PUBLIC_SUPABASE_URL и NEXT_PUBLIC_SUPABASE_ANON_KEY в .env.local.",
    email: "Email",
    password: "Пароль",
    submit: "Войти",
    submitting: "Входим…",
    noAccount: "Нет аккаунта?",
    signup: "Зарегистрироваться",
  },
  en: {
    back: "← Back home",
    title: "Sign in",
    notConfigured:
      "Supabase is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.",
    email: "Email",
    password: "Password",
    submit: "Sign in",
    submitting: "Signing in…",
    noAccount: "No account?",
    signup: "Sign up",
  },
} as const;

type Locale = "ru" | "en";

function readLocale(): Locale {
  if (typeof document === "undefined") return "ru";
  const match = document.cookie.match(/(?:^|;\s*)locale=(ru|en)/);
  return match && match[1] === "en" ? "en" : "ru";
}

export default function Login() {
  const router = useRouter();
  const [locale] = useState<Locale>(readLocale);
  const t = copy[locale];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const configured = isSupabaseConfigured();

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.push("/dashboard");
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

      <form onSubmit={signIn} className="mt-6 space-y-4">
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
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>

      <p className="mt-6 text-sm text-[var(--color-graphite)]/70">
        {t.noAccount}{" "}
        <Link href="/signup" className="text-[var(--color-sage-dark)] underline">
          {t.signup}
        </Link>
      </p>
    </main>
  );
}
