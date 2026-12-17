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
    <div className="auth-scene grain">
      <div className="auth-corner">
        <Link className="brand" href="/">
          <Emblem size={44} />
          <span className="wordmark">WASA Digital<small>Water &amp; Sanitation Agency · Lahore</small></span>
        </Link>
        <div className="foot-note">Complaint helpline <b>13551</b> · Government of Punjab</div>
      </div>
      <SignInForm />
    </div>
  );
}
