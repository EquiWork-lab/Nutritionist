"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth";
import { createAdminClient, isAdminConfigured } from "@/lib/supabase/admin";

const ALLOWED_STATUS = ["lead", "active", "paused", "churned"] as const;
type ClientStatus = (typeof ALLOWED_STATUS)[number];

function normalizeStatus(value: string): ClientStatus {
  return (ALLOWED_STATUS as readonly string[]).includes(value) ? (value as ClientStatus) : "lead";
}

/** Update a client's status and notes. Safe: no-op unless admin configured. */
export async function updateClient(id: string, formData: FormData): Promise<void> {
  await requireOwner();
  if (!isAdminConfigured()) return;
  if (!id) return;

  const status = normalizeStatus(String(formData.get("status") ?? "lead").trim());
  const notesRaw = String(formData.get("notes") ?? "").trim();

  try {
    const admin = createAdminClient();
    await admin
      .from("clients")
      .update({ status, notes: notesRaw || null })
      .eq("id", id);
    revalidatePath(`/dashboard/clients/${id}`);
    revalidatePath("/dashboard");
  } catch {
    // table missing or transient failure — swallow to keep the action safe
  }
}
