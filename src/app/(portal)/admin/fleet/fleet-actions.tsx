"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { dispatchTanker } from "../actions";

export function FleetActions({
  available, localities,
}: {
  available: { id: string; reg: string; capacity: string; driver: string }[];
  localities: string[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  return (
    <>
      <Button icon="truck" onClick={() => setOpen(true)}>Dispatch Tanker</Button>
      <Modal
        open={open} onClose={() => setOpen(false)}
        title="Dispatch tanker" sub={`${available.length} vehicles at the depot`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              variant="primary" disabled={pending || !available.length}
              onClick={(e) => {
                const form = e.currentTarget.closest(".modal")?.querySelector("form") as HTMLFormElement | null;
                if (!form) return;
                const fd = new FormData(form);
                start(async () => {
                  await dispatchTanker(String(fd.get("tanker")), String(fd.get("dest")));
                  toast("success", "Tanker dispatched", "Vehicle rolling — the citizen's tracking panel updates.");
                  setOpen(false);
                  router.refresh();
                });
              }}
            >
              {pending ? "Dispatching…" : "Confirm dispatch"}
            </Button>
          </>
        }
      >
        <form className="form-grid">
          <div className="field">
            <label htmlFor="dTk">Vehicle</label>
            <select id="dTk" name="tanker" className="sel">
              {available.map((t) => <option key={t.id} value={t.id}>{t.reg} · {t.capacity} · {t.driver}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="dLoc">Destination locality</label>
            <select id="dLoc" name="dest" className="sel">
              {localities.map((l) => <option key={l}>{l}</option>)}
            </select>
          </div>
        </form>
      </Modal>
    </>
  );
}
