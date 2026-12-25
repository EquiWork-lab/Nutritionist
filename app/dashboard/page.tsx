import Link from "next/link";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/config";
import { getLocale, type Locale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminConfigured } from "@/lib/supabase/admin";
import { addClient, signOut } from "./actions";

export const dynamic = "force-dynamic";

type ClientRow = {
  id: string;
  name: string | null;
  email: string | null;
  plan: string | null;
  status: string;
};
type SubRow = {
  id: string;
  order_id: string;
  product_id: string | null;
  status: string;
  amount_minor: number | null;
  currency: string | null;
};

type StatusFilter = "all" | "lead" | "active" | "paused" | "churned";
const STATUS_VALUES: readonly StatusFilter[] = ["all", "lead", "active", "paused", "churned"] as const;

function parseStatus(value: string | undefined): StatusFilter {
  return STATUS_VALUES.includes(value as StatusFilter) ? (value as StatusFilter) : "all";
}

const DEMO_CLIENTS: ClientRow[] = [
  { id: "1", name: "Client A", email: "a@example.com", plan: "Месячное сопровождение", status: "active" },
  { id: "2", name: "Client B", email: "b@example.com", plan: "Разовая консультация", status: "lead" },
];

const copy = {
  ru: {
    home: "← На главную",
    title: "Кабинет",
    connected: "Supabase: подключён",
    demo: "Демо-данные",
    signOut: "Выйти",
    totalContacts: "Всего контактов",
    activeClients: "Активные клиенты",
    leads: "Лиды",
    bookings: "Заявки на запись",
    intakes: "Анкеты",
    mrr: "MRR (активные)",
    addContact: "Добавить контакт",
    name: "Имя",
    email: "Email",
    plan: "План",
    status: "Статус",
    add: "Добавить",
    needSupabase: "Форма заработает после настройки Supabase (SUPABASE_SERVICE_ROLE_KEY).",
    clients: "Клиенты",
    filterAll: "Все",
    noClients: "Нет контактов с этим статусом.",
    subs: "Подписки и заказы",
    order: "Order",
    product: "Продукт",
    amount: "Сумма",
    noOrders: "Пока нет заказов.",
  },
  en: {
    home: "← Home",
    title: "Dashboard",
    connected: "Supabase: connected",
    demo: "Demo data",
    signOut: "Sign out",
    totalContacts: "Total contacts",
    activeClients: "Active clients",
    leads: "Leads",
    bookings: "Booking requests",
    intakes: "Intake forms",
    mrr: "MRR (active)",
    addContact: "Add contact",
    name: "Name",
    email: "Email",
    plan: "Plan",
    status: "Status",
    add: "Add",
    needSupabase: "The form works once Supabase is configured (SUPABASE_SERVICE_ROLE_KEY).",
    clients: "Clients",
    filterAll: "All",
    noClients: "No contacts with this status.",
    subs: "Subscriptions & orders",
    order: "Order",
    product: "Product",
    amount: "Amount",
    noOrders: "No orders yet.",
  },
} as const;

function money(minor: number | null, cur: string | null): string {
  if (minor == null) return "—";
  return `${(minor / 100).toFixed(2)} ${cur ?? "BYN"}`;
}

export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  // Protect the route when auth is configured.
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/login");
  }

  const locale: Locale = await getLocale();
  const t = copy[locale];

  const sp = await searchParams;
  const status: StatusFilter = parseStatus(sp.status);

  let clients: ClientRow[] = DEMO_CLIENTS;
  let subs: SubRow[] = [];
  let bookingsCount = 0;
  let intakesCount = 0;
  let live = false;

  if (isAdminConfigured()) {
    try {
      const admin = createAdminClient();
      const [{ data: c }, { data: s }, bk, intk] = await Promise.all([
        admin.from("clients").select("id,name,email,plan,status").order("created_at", { ascending: false }),
        admin.from("subscriptions").select("id,order_id,product_id,status,amount_minor,currency").order("created_at", { ascending: false }),
        admin.from("bookings").select("id", { count: "exact", head: true }),
        admin.from("intake_forms").select("id", { count: "exact", head: true }),
      ]);
      if (c) clients = c as ClientRow[];
      if (s) subs = s as SubRow[];
      bookingsCount = bk.count ?? 0;
      intakesCount = intk.count ?? 0;
      live = true;
    } catch {
      // tables not created yet — keep demo data
    }
  }

  const activeCount = clients.filter((c) => c.status === "active").length;
  const leadCount = clients.filter((c) => c.status === "lead").length;
  const mrrMinor = subs
    .filter((s) => s.status === "active")
    .reduce((sum, s) => sum + (s.amount_minor ?? 0), 0);

  const visibleClients = status === "all" ? clients : clients.filter((c) => c.status === status);

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/" className="text-sm text-[var(--color-sage-dark)]">{t.home}</Link>
          <h1 className="mt-2 text-3xl font-semibold">{t.title}</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-white px-3 py-1 text-xs">
            {live ? t.connected : t.demo}
          </span>
          {isSupabaseConfigured() && (
            <form action={signOut}>
              <button className="rounded-full border border-[var(--color-graphite)]/20 px-3 py-1 text-xs">
                {t.signOut}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Stat tiles */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label={t.totalContacts} value={String(clients.length)} />
        <Stat label={t.activeClients} value={String(activeCount)} />
        <Stat label={t.leads} value={String(leadCount)} />
        <Stat label={t.bookings} value={String(bookingsCount)} />
        <Stat label={t.intakes} value={String(intakesCount)} />
        <Stat label={t.mrr} value={money(mrrMinor, "BYN")} />
      </div>

      {/* Add client */}
      <section className="mt-10">
        <h2 className="text-lg font-semibold">{t.addContact}</h2>
        <form action={addClient} className="mt-3 grid gap-3 rounded-2xl border border-[var(--color-graphite)]/10 bg-white p-4 sm:grid-cols-5">
          <input name="name" placeholder={t.name} className="rounded-lg border border-[var(--color-graphite)]/20 px-3 py-2 text-sm sm:col-span-1" />
          <input name="email" placeholder={t.email} className="rounded-lg border border-[var(--color-graphite)]/20 px-3 py-2 text-sm sm:col-span-1" />
          <input name="plan" placeholder={t.plan} className="rounded-lg border border-[var(--color-graphite)]/20 px-3 py-2 text-sm sm:col-span-1" />
          <select name="status" className="rounded-lg border border-[var(--color-graphite)]/20 px-3 py-2 text-sm sm:col-span-1">
            <option value="lead">lead</option>
            <option value="active">active</option>
            <option value="paused">paused</option>
            <option value="churned">churned</option>
          </select>
          <button className="rounded-lg bg-[var(--color-graphite)] px-4 py-2 text-sm font-medium text-[var(--color-cream)] sm:col-span-1">
            {t.add}
          </button>
        </form>
        {!isAdminConfigured() && (
          <p className="mt-2 text-xs text-[var(--color-graphite)]/60">
            {t.needSupabase}
          </p>
        )}
      </section>

      {/* Clients table */}
      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{t.clients}</h2>
          <div className="flex flex-wrap gap-1.5">
            {STATUS_VALUES.map((value) => {
              const active = value === status;
              const label = value === "all" ? t.filterAll : value;
              return (
                <Link
                  key={value}
                  href={value === "all" ? "/dashboard" : `/dashboard?status=${value}`}
                  className={`rounded-full px-3 py-1 text-xs ${
                    active
                      ? "bg-[var(--color-graphite)] text-[var(--color-cream)]"
                      : "border border-[var(--color-graphite)]/20 text-[var(--color-graphite)]/70"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        </div>
        <div className="mt-3 overflow-hidden rounded-2xl border border-[var(--color-graphite)]/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--color-cream)] text-[var(--color-graphite)]/60">
              <tr>
                <th className="px-4 py-3 font-medium">{t.name}</th>
                <th className="px-4 py-3 font-medium">{t.email}</th>
                <th className="px-4 py-3 font-medium">{t.plan}</th>
                <th className="px-4 py-3 font-medium">{t.status}</th>
              </tr>
            </thead>
            <tbody>
              {visibleClients.length === 0 ? (
                <tr>
                  <td className="px-4 py-4 text-[var(--color-graphite)]/60" colSpan={4}>{t.noClients}</td>
                </tr>
              ) : (
                visibleClients.map((c) => (
                  <tr key={c.id} className="border-t border-[var(--color-graphite)]/10 hover:bg-[var(--color-cream)]/60">
                    <td className="px-4 py-3">
                      <Link href={`/dashboard/clients/${c.id}`} className="font-medium text-[var(--color-sage-dark)] hover:underline">
                        {c.name ?? "—"}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-[var(--color-graphite)]/70">{c.email ?? "—"}</td>
                    <td className="px-4 py-3">{c.plan ?? "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs ${c.status === "active" ? "bg-[var(--color-sage)]/20 text-[var(--color-sage-dark)]" : "bg-[var(--color-graphite)]/10"}`}>
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Subscriptions */}
      {live && (
        <section className="mt-10">
          <h2 className="text-lg font-semibold">{t.subs}</h2>
          <div className="mt-3 overflow-hidden rounded-2xl border border-[var(--color-graphite)]/10 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--color-cream)] text-[var(--color-graphite)]/60">
                <tr>
                  <th className="px-4 py-3 font-medium">{t.order}</th>
                  <th className="px-4 py-3 font-medium">{t.product}</th>
                  <th className="px-4 py-3 font-medium">{t.amount}</th>
                  <th className="px-4 py-3 font-medium">{t.status}</th>
                </tr>
              </thead>
              <tbody>
                {subs.length === 0 ? (
                  <tr><td className="px-4 py-4 text-[var(--color-graphite)]/60" colSpan={4}>{t.noOrders}</td></tr>
                ) : (
                  subs.map((s) => (
                    <tr key={s.id} className="border-t border-[var(--color-graphite)]/10">
                      <td className="px-4 py-3 font-mono text-xs">{s.order_id}</td>
                      <td className="px-4 py-3">{s.product_id ?? "—"}</td>
                      <td className="px-4 py-3">{money(s.amount_minor, s.currency)}</td>
                      <td className="px-4 py-3">{s.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--color-graphite)]/10 bg-white p-4">
      <p className="text-xs uppercase tracking-wide text-[var(--color-graphite)]/50">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}
