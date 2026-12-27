-- ==========================================================================
--  Stage 1 lockdown. Run in the Supabase SQL editor AFTER schema.sql.
--  Idempotent: safe to run again.
--
--  Model: the browser roles (anon, authenticated) get no direct access at all.
--  The server reads and writes with the service-role key, which bypasses RLS,
--  and only after requireOwner() (lib/auth.ts). Public forms (lead, booking,
--  intake) also insert through the server, so they keep working.
-- ==========================================================================

begin;

-- --------------------------------------------------------------------------
--  Part A: existing tables with client data.
-- --------------------------------------------------------------------------
alter table public.clients       enable row level security;
alter table public.subscriptions enable row level security;
alter table public.bookings      enable row level security;
alter table public.intake_forms  enable row level security;

-- Drop every policy on these tables, whatever its name: one leftover
-- permissive policy would reopen the table. This includes "clients self read",
-- which would let a client read the owner's private notes about them.
do $$
declare
  p record;
begin
  for p in
    select tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('clients', 'subscriptions', 'bookings', 'intake_forms')
  loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end
$$;

revoke all on public.clients, public.subscriptions, public.bookings, public.intake_forms
  from anon, authenticated;

-- --------------------------------------------------------------------------
--  Part B: client-cabinet tables, prepared in advance.
--  They do not exist yet, so this block currently skips all of them. The
--  names are provisional: match them to the real tables, then run again.
--  Same closed model; add per-client policies when the cabinet is designed.
-- --------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'client_weights',
    'client_measurements',
    'client_photos',
    'client_wellbeing',
    'client_questionnaires'
  ]
  loop
    if to_regclass(format('public.%I', t)) is null then
      raise notice 'Part B: public.% does not exist, skipped', t;
      continue;
    end if;
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;

  -- Private photo bucket, only once the photo table exists. With no policy on
  -- storage.objects for it, files are reachable only via server signed URLs.
  if to_regclass('public.client_photos') is not null then
    insert into storage.buckets (id, name, public)
    values ('client-photos', 'client-photos', false)
    on conflict (id) do update set public = false;
  end if;
end
$$;

commit;
