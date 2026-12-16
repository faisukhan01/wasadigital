import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { SignInForm } from "@/components/auth/signin-form";
import { Emblem } from "@/components/brand/emblem";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage() {
  const session = await getSession();
  if (session) redirect(`/${session.role}`);
  return (
    <div className="auth-page">
      <span className="auth-backdrop-gear"><Emblem size={640} spin={false} /></span>
      <svg className="auth-waterlines" viewBox="0 0 520 300" fill="none" aria-hidden="true">
        {[60, 120, 180, 240].map((y) => (
          <path key={y} d={`M0 ${y} Q65 ${y - 20} 130 ${y} T260 ${y} T390 ${y} T520 ${y}`} stroke="#003366" strokeWidth="1.2" />
        ))}
      </svg>
      <div className="auth-wrap">
        <SignInForm />
      </div>
      <div className="auth-foot">© 2026 WASA · Government of Punjab — Housing, Urban Development &amp; Public Health Engineering Department</div>
    </div>
  );
}
