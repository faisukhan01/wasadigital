import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { RegisterForm } from "@/components/auth/register-form";
import { Icon } from "@/components/ui/icon";
import { Emblem } from "@/components/brand/emblem";

export const metadata: Metadata = { title: "Create citizen account" };

export default async function RegisterPage() {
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
          <RegisterForm />
        </div>
        <div className="auth-footline">© 2026 WASA · GOVERNMENT OF PUNJAB — <b>HELPLINE 13551</b></div>
      </div>
      <aside className="auth-side">
        <div className="demo-panel">
          <span className="vh-kicker"><span className="p-dot" /> Citizen onboarding</span>
          <h2>Everything your connection is entitled to, in one account</h2>
          <p className="dsub">Register with the water connection you already hold — it takes about two minutes.</p>
          <div className="bene-list">
            <div><Icon name="siren" /> Lodge complaints with a guided form and a live SLA countdown on every case</div>
            <div><Icon name="receipt" /> View, pay and download bills — JazzCash, EasyPaisa, card or challan</div>
            <div><Icon name="truck" /> Book water tankers and track delivery to your street</div>
            <div><Icon name="flask-conical" /> Read the latest laboratory results for your locality</div>
            <div><Icon name="bell" /> Notices for your area — supply hours, shutdowns, advisories</div>
          </div>
          <p className="demo-note">
            Already registered? Use the <Link href="/signin" style={{ color: "#fff", fontWeight: 600 }}>sign-in page</Link> —
            demo walkthrough accounts are listed there. Helpline <b style={{ color: "#fff" }}>13551</b>.
          </p>
        </div>
      </aside>
    </div>
  );
}
