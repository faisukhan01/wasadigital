import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { RegisterForm } from "@/components/auth/register-form";
import { Emblem } from "@/components/brand/emblem";
import { Icon } from "@/components/ui/icon";

export const metadata: Metadata = { title: "Create citizen account" };

export default async function RegisterPage() {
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
        <p className="statement">One account for <em>every service</em> your connection is entitled to.</p>
        <ul className="auth-points">
          <li><Icon name="badge-check" /> Register with the consumer number you already hold.</li>
          <li><Icon name="shield-check" /> Your record is verified by the zonal SDO before activation.</li>
          <li><Icon name="bell" /> Alerts for contamination and supply changes in your locality.</li>
        </ul>
        <div className="auth-side-foot">
          <Icon name="phone-call" /> Complaint Helpline <b>13551</b> · Government of Punjab
        </div>
      </aside>
      <main className="auth-main">
        <RegisterForm />
      </main>
    </div>
  );
}
