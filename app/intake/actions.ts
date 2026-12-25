"use server";

import { redirect } from "next/navigation";
import { createAdminClient, isAdminConfigured } from "@/lib/supabase/admin";

/**
 * Handles the client intake questionnaire submission.
 *
 * Reads the individual answers from the submitted FormData, stores each one in
 * its own column of `intake_forms` AND a full `payload` jsonb snapshot of every
 * answer, then redirects back to the thank-you state (?sent=1).
 *
 * Writes use the service-role admin client (RLS is intentionally off for this
 * table). The insert is wrapped in try/catch so a transient failure never
 * surfaces a raw error to the visitor — we still redirect to the confirmation.
 */
export async function submitIntake(formData: FormData): Promise<void> {
  const getField = (key: string): string => {
    const value = formData.get(key);
    return typeof value === "string" ? value.trim() : "";
  };

  const name: string = getField("name");
  const email: string = getField("email");
  const goals: string = getField("goals");
  const habits: string = getField("habits");
  const restrictions: string = getField("restrictions");
  const activity: string = getField("activity");
  const notes: string = getField("notes");

  const payload: Record<string, string> = {
    name,
    email,
    goals,
    habits,
    restrictions,
    activity,
    notes,
  };

  if (isAdminConfigured()) {
    try {
      const admin = createAdminClient();
      await admin.from("intake_forms").insert({
        name: name || null,
        email: email || null,
        goals: goals || null,
        habits: habits || null,
        restrictions: restrictions || null,
        activity: activity || null,
        notes: notes || null,
        payload,
      });
    } catch (error: unknown) {
      // Swallow — the visitor should not see infrastructure errors. Logged for ops.
      console.error("submitIntake insert failed", error);
    }
  }

  redirect("/intake?sent=1");
}
