import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { SignInForm } from "@/components/auth/signin-form";
import { DemoPanel } from "@/components/auth/demo-panel";
import { Emblem } from "@/components/brand/emblem";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage() {
  const session = await getSession();
  if (session) redirect(`/${session.role}`);
  return (
    <div className="auth-split">
      <div className="auth-main">
        <div className="auth-brandbar">
          <Link className="brand" href="/">
            <Emblem size={56} />
            <span className="wordmark">WASA Digital</span>
          </Link>
        </div>
        <div className="auth-center">
          <SignInForm />
        </div>
        <div className="auth-footline">© 2026 WASA · GOVERNMENT OF PUNJAB — <b>HELPLINE 13551</b></div>
      </div>
      <aside className="auth-side">
        <DemoPanel />
      </aside>
    </div>
  );
}
