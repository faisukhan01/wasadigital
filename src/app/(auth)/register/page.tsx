import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { RegisterForm } from "@/components/auth/register-form";
import { Emblem } from "@/components/brand/emblem";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage() {
  const session = await getSession();
  if (session) redirect(`/${session.role}`);
  return (
    <div className="auth-page">
      <span className="auth-backdrop-gear"><Emblem size={640} spin={false} /></span>
      <div className="auth-wrap"><RegisterForm /></div>
      <div className="auth-foot">© 2026 WASA · Government of Punjab — Housing, Urban Development &amp; Public Health Engineering Department</div>
    </div>
  );
}
