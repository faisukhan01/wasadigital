"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/overlay";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { runBillingCycle } from "../actions";
import { fmtPKR } from "@/lib/utils";

export function BillingActions({ towns }: { towns: string[] }) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<{ bills: number; amount: number } | null>(null);
  const [pending, start] = useTransition();

  return (
    <>
      <Button icon="play" onClick={() => { setDone(null); setOpen(true); }}>Generate Billing Run</Button>
      <Modal
        open={open} onClose={() => setOpen(false)}
        title={done ? "Billing run completed" : "Generate billing run"}
        sub={done ? "cycle summary" : "select the town formation"}
        footer={
          done ? (
            <Button variant="primary" onClick={() => setOpen(false)}>Close</Button>
          ) : (
            <>
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button
                variant="primary" disabled={pending}
                onClick={() => {
                  const town = (document.getElementById("runTown") as HTMLSelectElement).value;
                  start(async () => {
                    const res = await runBillingCycle(town);
                    setDone(res);
                    toast("success", "Billing run generated", `${town} — ${res.bills} bills · ${fmtPKR(res.amount)}`);
                    router.refresh();
                  });
                }}
              >
                {pending ? "Generating…" : "Run billing"}
              </Button>
            </>
          )
        }
      >
        {done ? (
          <div className="kv">
            <div className="k">Bills generated</div><div className="v num">{done.bills.toLocaleString()}</div>
            <div className="k">Amount billed</div><div className="v num">{fmtPKR(done.amount)}</div>
            <div className="k">Meter readings used</div><div className="v num">all on record (estimates flagged)</div>
            <div className="k">Duration</div><div className="v num">4m 12s</div>
          </div>
        ) : (
          <>
            <div className="field">
              <label htmlFor="runTown">Town</label>
              <select id="runTown" className="sel">{towns.map((t) => <option key={t}>{t}</option>)}</select>
            </div>
            <div className="sim-note"><Icon name="info" /> Simulated run — the January circular slabs apply from the next cycle.</div>
          </>
        )}
      </Modal>
    </>
  );
}
