"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Emblem } from "@/components/brand/emblem";
import { signIn, type AuthState } from "@/app/(auth)/actions";

export function SignInForm() {
  const [state, action, pending] = useFormState<AuthState, FormData>(signIn, {});
  const [seg, setSeg] = useState<"citizen" | "employee">("citizen");
  const [showPw, setShowPw] = useState(false);

  const identPlaceholder = seg === "citizen" ? "35202-1234567-1" : "EMP-1001";
  const identLabel = seg === "citizen" ? "CNIC or Consumer No." : "Employee ID";

  return (
    <div className="auth-card">
      <div className="auth-card-topbar" aria-hidden="true" />
      <div className="emblem-wrap"><Emblem size={76} /></div>
      <h1>Sign in to WASA Digital</h1>
      <p className="sub">One account for the agency&apos;s services in Lahore.</p>

      <div className="seg" role="tablist" aria-label="Account type">
        <button type="button" id="segCitizen" className={seg === "citizen" ? "active" : ""} onClick={() => setSeg("citizen")} role="tab" aria-selected={seg === "citizen"}>Citizen</button>
        <button type="button" id="segEmployee" className={seg === "employee" ? "active" : ""} onClick={() => setSeg("employee")} role="tab" aria-selected={seg === "employee"}>Employee</button>
      </div>

      {state.error ? (
        <div className="auth-error show" role="alert">
          <Icon name="alert-circle" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <form action={action} noValidate>
        <input type="hidden" name="seg" value={seg} />
        <div className="field">
          <label htmlFor="ident">{identLabel}</label>
          <div className="input-wrap">
            <i className="lead"><Icon name="badge-check" /></i>
            <input id="ident" name="ident" className="lead-pad" autoComplete="username" placeholder={identPlaceholder} spellCheck={false} key={seg} />
          </div>
          <div className="hint">{seg === "citizen" ? "CNIC as 35202-1234567-1" : "Employee ID as EMP-1001"}</div>
        </div>
        <div className="field">
          <label htmlFor="pw">Password</label>
          <div className="input-wrap">
            <i className="lead"><Icon name="key-round" /></i>
            <input id="pw" name="pw" type={showPw ? "text" : "password"} className="lead-pad" autoComplete="current-password" placeholder="••••••••" />
            <button type="button" className="pw-toggle" onClick={() => setShowPw(!showPw)} aria-label="Show password">
              <Icon name={showPw ? "eye-off" : "eye"} />
            </button>
          </div>
        </div>
        <button className="btn btn-primary btn-block btn-lg" id="signinBtn" type="submit" disabled={pending} style={{ marginTop: 6 }}>
          {pending ? "Verifying…" : "Sign In"}
        </button>
      </form>

      <div className="demo-box">
        <button type="button" onClick={(e) => (e.currentTarget.parentElement as HTMLElement).classList.toggle("open")}>
          <span>Demo access — investor walkthrough accounts</span>
          <Icon name="chevron-down" />
        </button>
        <div className="demo-list">
          {[
            ["Citizen — Muhammad Imran", "35202-1010101-1", "lahore2026"],
            ["Field Crew — Rashid Mehmood", "EMP-1042", "crew2026"],
            ["Officer — SDO Gulberg", "EMP-1001", "wasa2026"],
          ].map(([who, u, p]) => (
            <div className="demo-row" key={u}>
              <div className="who">{who}<small>{u} · {p}</small></div>
              <button
                className="copy" type="button"
                onClick={(e) => {
                  const card = e.currentTarget.closest(".auth-card");
                  const ident = card?.querySelector<HTMLInputElement>("#ident");
                  const pw = card?.querySelector<HTMLInputElement>("#pw");
                  if (ident) ident.value = u;
                  if (pw) pw.value = p;
                }}
              >Use</button>
            </div>
          ))}
        </div>
      </div>

      <p style={{ fontSize: 12.5, color: "var(--muted)", textAlign: "center", marginTop: 20 }}>
        New household in Lahore? <Link href="/register" style={{ fontWeight: 600 }}>Register a connection</Link>
      </p>
    </div>
  );
}
