"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Emblem } from "@/components/brand/emblem";
import { registerCitizen, type RegisterState } from "@/app/(auth)/actions";
import { LOCALITIES } from "@/lib/utils";

export function RegisterForm() {
  const [state, action, pending] = useFormState<RegisterState, FormData>(registerCitizen, {});
  const [cnic, setCnic] = useState("");
  const [mobile, setMobile] = useState("+92 ");

  const formatCnic = (v: string) => {
    const d = v.replace(/[^\d]/g, "").slice(0, 13);
    let out = d.slice(0, 5);
    if (d.length > 5) out += "-" + d.slice(5, 12);
    if (d.length > 12) out += "-" + d.slice(12, 13);
    return out;
  };
  const formatMobile = (v: string) => {
    const rest = v.replace(/[^\d]/g, "").replace(/^92/, "").slice(0, 10);
    let out = "+92";
    if (rest.length > 0) out += " " + rest.slice(0, 3);
    if (rest.length > 3) out += "-" + rest.slice(3, 10);
    return out;
  };

  return (
    <div className="auth-card">
      <div className="auth-card-topbar" aria-hidden="true" />
      <div className="emblem-wrap"><Emblem size={76} /></div>
      <h1>Register your connection</h1>
      <p className="sub">Create your citizen account with the connection you already hold.</p>

      {state.error ? (
        <div className="auth-error show" role="alert">
          <Icon name="alert-circle" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <form action={action} noValidate style={{ marginTop: 18 }}>
        <div className="field">
          <label htmlFor="rCnic">CNIC</label>
          <div className="input-wrap">
            <i className="lead"><Icon name="badge-check" /></i>
            <input id="rCnic" name="cnic" className="lead-pad" placeholder="35202-1234567-1" inputMode="numeric" spellCheck={false}
              value={cnic} onChange={(e) => setCnic(formatCnic(e.target.value))} />
          </div>
          <div className="hint">Auto-formats as 35202-1234567-1</div>
        </div>
        <div className="field">
          <label htmlFor="rName">Full name</label>
          <div className="input-wrap"><i className="lead"><Icon name="user" /></i>
            <input id="rName" name="name" className="lead-pad" placeholder="Muhammad Usman" />
          </div>
        </div>
        <div className="field">
          <label htmlFor="rMobile">Mobile number</label>
          <div className="input-wrap"><i className="lead"><Icon name="smartphone" /></i>
            <input id="rMobile" name="mobile" className="lead-pad" placeholder="+92 321-4567890" inputMode="tel"
              value={mobile} onChange={(e) => setMobile(formatMobile(e.target.value))} />
          </div>
          <div className="hint">Format +92 3XX-XXXXXXX</div>
        </div>
        <div className="field">
          <label htmlFor="rLocality">Locality</label>
          <select id="rLocality" name="locality" className="sel">
            {LOCALITIES.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="rAddr">House / street address</label>
          <div className="input-wrap"><i className="lead"><Icon name="map-pin" /></i>
            <input id="rAddr" name="addr" className="lead-pad" placeholder="House 24, Block C2, Johar Town" />
          </div>
        </div>
        <div className="field">
          <label htmlFor="rPw">Password</label>
          <div className="input-wrap"><i className="lead"><Icon name="key-round" /></i>
            <input id="rPw" name="pw" type="password" className="lead-pad" placeholder="At least 8 characters" />
          </div>
        </div>
        <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={pending} style={{ marginTop: 4 }}>
          {pending ? "Creating account…" : "Create Citizen Account"}
        </button>
      </form>
      <p style={{ fontSize: 12.5, color: "var(--muted)", textAlign: "center", marginTop: 16 }}>
        Already registered? <Link href="/signin" style={{ fontWeight: 600 }}>Sign in</Link>
      </p>
    </div>
  );
}
