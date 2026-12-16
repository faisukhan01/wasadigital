"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { PageHead, Card } from "@/components/ui/card";
import { lodgeComplaint, type LodgeState } from "./actions";
import { LOCALITIES, LOCALITY_TOWN, CATEGORIES, CATEGORY_ICO, CATEGORY_SLA } from "@/lib/utils";

const STEPS = ["Category", "Location", "Description", "Confirm"];

export function LodgeForm({ defaultLocality, defaultTown }: { defaultLocality: string; defaultTown: string }) {
  const router = useRouter();
  const [state, action, pending] = useFormState<LodgeState, FormData>(lodgeComplaint, {});
  const [step, setStep] = useState(1);
  const [cat, setCat] = useState<string | null>(null);
  const [locality, setLocality] = useState(defaultLocality);
  const [addr, setAddr] = useState("");
  const [landmark, setLandmark] = useState("");
  const [desc, setDesc] = useState("");
  const [catErr, setCatErr] = useState(false);

  if (state.ok) {
    setTimeout(() => router.push("/citizen/complaints"), 900);
    return (
      <>
        <PageHead title="Complaint lodged" ctx="" />
        <Card>
          <div className="empty">
            <div className="eico" style={{ background: "var(--green-bg)", color: "var(--green-2)" }}><Icon name="check-circle-2" /></div>
            <h3>{state.id} registered</h3>
            <p>{state.ok}</p>
            <Button variant="blue" onClick={() => router.push("/citizen/complaints")} style={{ marginTop: 14 }}>Track my complaint</Button>
          </div>
        </Card>
      </>
    );
  }

  const next = () => {
    if (step === 1 && !cat) { setCatErr(true); return; }
    if (step === 2 && addr.trim().length < 6) return;
    if (step === 3 && desc.trim().length < 6) return;
    setStep(step + 1);
  };

  return (
    <>
      <PageHead title="Lodge a Complaint" ctx="Guided in four steps — the control room triages within minutes and your SLA clock starts at submission." />
      <form id="lodgeForm" action={action}>
        <Card>
          <div className="card-body">
          <div className="stepper">
            {STEPS.map((s, i) => (
              <div key={s} className={`step ${step === i + 1 ? "cur" : step > i + 1 ? "done" : ""}`}>
                <span className="sn">{step > i + 1 ? "✓" : i + 1}</span>{s}
              </div>
            ))}
          </div>

          {step === 1 && (
            <div className="field">
              <label>What is the problem?</label>
              <div className="radio-cards" style={{ gridTemplateColumns: "repeat(2,1fr)" }}>
                {CATEGORIES.map((c) => (
                  <div key={c} className={`radio-card ${cat === c ? "sel" : ""}`} onClick={() => { setCat(c); setCatErr(false); }} role="button" tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && setCat(c)}>
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <Icon name={CATEGORY_ICO[c]} />
                      <div><div className="t">{c}</div><div className="d">SLA {CATEGORY_SLA[c]}h · routed to {LOCALITY_TOWN[locality] ?? defaultTown} formation</div></div>
                    </div>
                  </div>
                ))}
              </div>
              {catErr ? <div className="err" style={{ display: "block", marginTop: 8 }}>Select a category to continue.</div> : null}
            </div>
          )}

          {step === 2 && (
            <div className="form-grid">
              <div className="field">
                <label htmlFor="fLoc">Locality</label>
                <select id="fLoc" className="sel" value={locality} onChange={(e) => setLocality(e.target.value)}>
                  {LOCALITIES.map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="fAddr">House / street</label>
                <input id="fAddr" value={addr} onChange={(e) => setAddr(e.target.value)} placeholder="House 24, Block C2" />
              </div>
              <div className="field full">
                <label htmlFor="fLm">Nearest landmark (optional)</label>
                <input id="fLm" value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="Near Bank Square / mosque / school" />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="field">
              <label htmlFor="fDesc">Describe the problem</label>
              <textarea id="fDesc" className="ta" value={desc} onChange={(e) => setDesc(e.target.value)}
                placeholder="e.g. No water since yesterday evening in the whole street." />
              <div className="hint">Plain words are fine — the SDO reads this before dispatch.</div>
            </div>
          )}

          {step === 4 && (
            <div className="kv">
              <div className="k">Category</div><div className="v">{cat} · SLA {cat ? CATEGORY_SLA[cat] : ""}h</div>
              <div className="k">Location</div><div className="v">{addr}, {locality}</div>
              {landmark ? (<><div className="k">Landmark</div><div className="v">{landmark}</div></>) : null}
              <div className="k">Description</div><div className="v">{desc}</div>
            </div>
          )}

          {state.error ? <div className="auth-error show" role="alert" style={{ marginTop: 16 }}><Icon name="alert-circle" /><span>{state.error}</span></div> : null}

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 22, gap: 10 }}>
            <Button variant="ghost" icon="arrow-left" disabled={step === 1} onClick={() => setStep(step - 1)}>Back</Button>
            {step < 4
              ? <Button variant="blue" onClick={next}>Continue <Icon name="arrow-right" /></Button>
              : <Button variant="primary" size="lg" type="submit" disabled={pending}>
                  {pending ? "Submitting…" : "Submit Complaint"}
                </Button>}
          </div>
          </div>
        </Card>
        {/* state carried into the server action from the controlled fields */}
        <input type="hidden" name="category" value={cat ?? ""} />
        <input type="hidden" name="locality" value={locality} />
        <input type="hidden" name="addr" value={addr} />
        <input type="hidden" name="landmark" value={landmark} />
        <input type="hidden" name="desc" value={desc} />
      </form>
    </>
  );
}
