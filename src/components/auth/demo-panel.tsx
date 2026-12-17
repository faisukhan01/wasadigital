"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";

/** Right-hand demo credentials card on the sign-in screen.
 *  Clicking a credential fills the sign-in form directly. */
export function DemoPanel() {
  const [filled, setFilled] = useState<string | null>(null);
  const accounts = [
    { who: "Citizen — Muhammad Imran", id: "35202-1010101-1", pw: "lahore2026", icon: "home", tag: "Gulberg III consumer" },
    { who: "Field Crew — Rashid Mehmood", id: "EMP-1042", pw: "crew2026", icon: "hard-hat", tag: "Line-man · crew CR-03" },
    { who: "Officer — SDO Gulberg", id: "EMP-1001", pw: "wasa2026", icon: "satellite-dish", tag: "Kamran Saeed · command" },
  ];
  const fill = (a: { id: string; pw: string }) => {
    const ident = document.getElementById("ident") as HTMLInputElement | null;
    const pwEl = document.getElementById("pw") as HTMLInputElement | null;
    if (ident) { ident.value = a.id; ident.dispatchEvent(new Event("input", { bubbles: true })); }
    if (pwEl) { pwEl.value = a.pw; pwEl.dispatchEvent(new Event("input", { bubbles: true })); }
    const emp = a.id.startsWith("EMP");
    document.querySelector<HTMLElement>("#segEmployee")?.classList.toggle("active", emp);
    document.querySelector<HTMLElement>("#segCitizen")?.classList.toggle("active", !emp);
    setFilled(a.id);
  };
  return (
    <div className="demo-panel">
      <span className="vh-kicker"><span className="p-dot" /> Investor walkthrough</span>
      <h2>Try the platform with a demo account</h2>
      <p className="dsub">Tap an account below — its ID and password fill the sign-in form on the left automatically.</p>
      <div className="demo-rows">
        {accounts.map((a) => (
          <button className={`demo-card ${filled === a.id ? "filled" : ""}`} key={a.id} type="button" onClick={() => fill(a)}>
            <span className="ico"><Icon name={a.icon} /></span>
            <span className="who"><b>{a.who}</b><small>{a.id} · {a.pw} — {a.tag}</small></span>
            <Icon name="arrow-left" className="fill-ico" />
          </button>
        ))}
      </div>
      <p className="demo-note">
        Demo data runs on the live database — complaints, bills, tankers and lab samples for the city of Lahore.
        Payments are simulated in this evaluation build. Helpline <b>13551</b>.
      </p>
    </div>
  );
}
