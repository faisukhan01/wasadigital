"use client";

import { Icon } from "@/components/ui/icon";

/** Right-hand demo credentials panel on the sign-in screen.
 *  "Use" fills the sign-in form fields (same document). */
export function DemoPanel() {
  const accounts = [
    { who: "Citizen — Muhammad Imran", id: "35202-1010101-1", pw: "lahore2026", icon: "home", tag: "Gulberg III consumer" },
    { who: "Field Crew — Rashid Mehmood", id: "EMP-1042", pw: "crew2026", icon: "hard-hat", tag: "Line-man · crew CR-03" },
    { who: "Officer — SDO Gulberg", id: "EMP-1001", pw: "wasa2026", icon: "satellite-dish", tag: "Kamran Saeed · command" },
  ];
  const use = (id: string, pw: string) => {
    const ident = document.getElementById("ident") as HTMLInputElement | null;
    const pwEl = document.getElementById("pw") as HTMLInputElement | null;
    if (ident) { ident.value = id; ident.dispatchEvent(new Event("input", { bubbles: true })); }
    if (pwEl) pwEl.value = pw;
    document.querySelector<HTMLElement>("#segEmployee")?.classList.toggle("active", id.startsWith("EMP"));
    document.querySelector<HTMLElement>("#segCitizen")?.classList.toggle("active", !id.startsWith("EMP"));
  };
  return (
    <div className="demo-panel">
      <span className="vh-kicker"><span className="p-dot" /> Investor walkthrough</span>
      <h2>Try the platform with a demo account</h2>
      <p className="dsub">One click fills the sign-in form on the left — walk the citizen, field crew and officer experiences.</p>
      <div className="demo-rows">
        {accounts.map((a) => (
          <div className="demo-card" key={a.id}>
            <span className="ico"><Icon name={a.icon} /></span>
            <span className="who"><b>{a.who}</b><small>{a.id} · {a.pw} — {a.tag}</small></span>
            <button className="copy" type="button" onClick={() => use(a.id, a.pw)}>Use</button>
          </div>
        ))}
      </div>
      <p className="demo-note">
        Demo data runs on the live database — complaints, bills, tankers and lab samples for the city of Lahore.
        Payments are simulated in this evaluation build. Helpline <b style={{ color: "#fff" }}>13551</b>.
      </p>
    </div>
  );
}
