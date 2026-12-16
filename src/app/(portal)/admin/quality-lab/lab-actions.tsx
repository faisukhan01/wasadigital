"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/overlay";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { recordLabResult } from "../actions";
import { fmtISO } from "@/lib/utils";

export function LabActions({ plants }: { plants: { id: string; locality: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  return (
    <>
      <Button icon="flask-conical" onClick={() => setOpen(true)}>Record Lab Result</Button>
      <Modal
        open={open} onClose={() => setOpen(false)}
        title="Record lab result" sub="Sample intake — central laboratory"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              variant="primary" disabled={pending}
              onClick={(e) => {
                const form = e.currentTarget.closest(".modal")?.querySelector("form") as HTMLFormElement | null;
                if (!form) return;
                start(async () => {
                  const res = await recordLabResult(new FormData(form));
                  setOpen(false);
                  if (res.ecoli) toast("error", "Failing sample — auto-actions fired", res.ecoli);
                  else toast("success", "Result saved", "All parameters within standard — published to the locality.");
                  router.refresh();
                });
              }}
            >
              {pending ? "Saving…" : "Save result"}
            </Button>
          </>
        }
      >
        <form className="form-grid">
          <div className="field">
            <label htmlFor="lqPlant">Source plant</label>
            <select id="lqPlant" name="plantId" className="sel">
              {plants.map((p) => <option key={p.id} value={p.id}>{p.id} — {p.locality}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="lqAt">Sample taken at</label>
            <input id="lqAt" name="at" type="datetime-local" defaultValue={fmtISO(Date.now()) + "T09:30"} />
          </div>
          <div className="field"><label htmlFor="lqTds">TDS (mg/L)</label><input id="lqTds" name="tds" type="number" defaultValue={280} /></div>
          <div className="field"><label htmlFor="lqPh">pH</label><input id="lqPh" name="ph" type="number" step="0.1" defaultValue={7.6} /></div>
          <div className="field"><label htmlFor="lqCl">Residual chlorine (mg/L)</label><input id="lqCl" name="cl" type="number" step="0.01" defaultValue={0.32} /></div>
          <div className="field"><label htmlFor="lqTurb">Turbidity (NTU)</label><input id="lqTurb" name="turb" type="number" step="0.1" defaultValue={2.4} /></div>
          <div className="field full">
            <label style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <input type="checkbox" name="ecoli" style={{ accentColor: "var(--danger)" }} /> E. coli detected
            </label>
          </div>
        </form>
        <div className="sim-note"><Icon name="info" /> Ticking E. coli auto-raises a Critical complaint and publishes a boil-water advisory.</div>
      </Modal>
    </>
  );
}
