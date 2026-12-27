"use server";

import { redirect } from "next/navigation";
import { createAdminClient, isAdminConfigured } from "@/lib/supabase/admin";

/**
 * Handle a booking request submitted from /book.
 *
 * Reads name / email / preferred_at / note from the form and, when the admin
 * (service-role) client is configured, inserts a `bookings` row with status
 * 'requested'. Everything is wrapped so a misconfiguration or a failed insert
 * never surfaces as an error to the visitor — we always land on the
 * thank-you view. `redirect` throws internally (control-flow), so it is called
 * OUTSIDE the try/catch.
 */
export async function submitBooking(formData: FormData): Promise<void> {
  try {
    if (isAdminConfigured()) {
      const name = String(formData.get("name") ?? "").trim();
      const email = String(formData.get("email") ?? "").trim();
      const preferredRaw = String(formData.get("preferred_at") ?? "").trim();
      const note = String(formData.get("note") ?? "").trim();

      const admin = createAdminClient();
      await admin.from("bookings").insert({
        name: name || null,
        email: email || null,
        preferred_at: preferredRaw ? new Date(preferredRaw).toISOString() : null,
        note: note || null,
        status: "requested",
      });
    }
  } catch {
    // Swallow any failure — the visitor should still see a friendly
    // confirmation rather than a server error.
  }

  redirect("/book?sent=1");
}
