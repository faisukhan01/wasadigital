import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { RegisterForm } from "@/components/auth/register-form";
import { Emblem } from "@/components/brand/emblem";

export const metadata: Metadata = { title: "Create citizen account" };

export default async function RegisterPage() {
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
      <RegisterForm />
    </div>
  );
}
