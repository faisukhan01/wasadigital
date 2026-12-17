import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { SignInForm } from "@/components/auth/signin-form";
import { Emblem } from "@/components/brand/emblem";
import { Icon } from "@/components/ui/icon";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage() {
  const session = await getSession();
  if (session) redirect(`/${session.role}`);
  return (
    <div className="auth-page">
      <aside className="auth-side">
        <div>
          <div className="brand">
            <Emblem size={44} />
            <span className="wordmark">WASA Digital<small>Water &amp; Sanitation Agency · Lahore</small></span>
          </div>
        </div>
        <p className="statement">The city&apos;s water — <em>seen, managed, delivered.</em></p>
        <ul className="auth-points">
          <li><Icon name="siren" /> Lodge a complaint and watch the SLA clock until the crew closes it.</li>
          <li><Icon name="receipt" /> Bills generated from your own meter reading — pay in two taps.</li>
          <li><Icon name="truck" /> Tanker booked today, tracked to your street before evening.</li>
        </ul>
        <div className="auth-side-foot">
          <Icon name="phone-call" /> Complaint Helpline <b>13551</b> · Government of Punjab
        </div>
      </aside>
      <main className="auth-main">
        <SignInForm />
      </main>
    </div>
  );
}
