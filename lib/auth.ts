/**
 * Owner gate for the CRM dashboard (Этап 1 — безопасность).
 *
 * Владелец определяется ПРЕЖДЕ ВСЕГО по постоянному id пользователя Supabase
 * (ADMIN_USER_IDS), а не по email — чтобы нельзя было зарегистрироваться под
 * адресом владельца и получить доступ. Email разрешён только как запасной
 * вариант и только если он подтверждён (email_confirmed_at).
 *
 *   ADMIN_USER_IDS="<uuid владельца>[,<uuid второго владельца>]"
 *   ADMIN_EMAILS="owner@example.com"   # необязательно, запасной вариант
 *
 * БЕЗОПАСНОСТЬ: пустая настройка (нет ни id, ни email) = ЗАКРЫТО для всех.
 * Забытая переменная окружения не должна открывать базу никому.
 *
 * Где взять uuid владельца: Supabase → Authentication → Users → строка
 * владельца → User UID.
 */
import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type MinimalUser = {
  id: string;
  email?: string | null;
  email_confirmed_at?: string | null;
};

function listFrom(name: string): string[] {
  return (process.env[name] ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function ownerIds(): string[] {
  return listFrom("ADMIN_USER_IDS");
}
function ownerEmails(): string[] {
  return listFrom("ADMIN_EMAILS").map((e) => e.toLowerCase());
}

/** True only for an owner. Empty config → false (fail closed). */
export function isOwnerUser(user: MinimalUser | null | undefined): boolean {
  if (!user) return false;
  const ids = ownerIds();
  const emails = ownerEmails();
  if (ids.length === 0 && emails.length === 0) return false; // закрыто по умолчанию
  if (ids.length > 0 && ids.includes(user.id)) return true;
  if (
    user.email &&
    user.email_confirmed_at && // email должен быть подтверждён
    emails.includes(user.email.toLowerCase())
  ) {
    return true;
  }
  return false;
}

/** True when at least one owner is configured. */
export function isOwnerLockConfigured(): boolean {
  return ownerIds().length > 0 || ownerEmails().length > 0;
}

/** Validated current user (getUser проверяет подпись токена на сервере). */
export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/**
 * Для СТРАНИЦ кабинета. Не вошёл → на /login. Вошёл, но не владелец → на / .
 * Вызывать ДО любого чтения базы служебным ключом.
 */
export async function requireOwnerPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isOwnerUser(user)) redirect("/");
  return user;
}

/**
 * Для СЕРВЕРНЫХ ДЕЙСТВИЙ и API, которые читают/меняют базу клиентов.
 * Не владелец → бросает ошибку (действие не выполнится).
 */
export async function assertOwnerAction() {
  const user = await getCurrentUser();
  if (!isOwnerUser(user)) {
    throw new Error("Доступ только для владельца.");
  }
  return user;
}
