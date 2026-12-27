import { redirect } from "next/navigation";

/**
 * Public sign-up is closed: the dashboard belongs to the owner only.
 * This hides the form; new accounts must also be switched off in Supabase
 * (Authentication -> Sign In / Providers -> "Allow new users to sign up"),
 * because the public anon key can call the sign-up API directly.
 */
export default function Signup() {
  redirect("/login");
}
