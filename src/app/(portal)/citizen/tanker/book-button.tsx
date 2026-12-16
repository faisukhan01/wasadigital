"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { requestTanker } from "./actions";
import { fmtISO, LOCALITIES } from "@/lib/utils";

export function BookTankerButton() {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const toast = useToast();

  return (
    <>
      <Button icon="truck" onClick={() => setOpen(true)}>Book a Tanker</Button>
      <Modal
        open={open} onClose={() => setOpen(false)}
        title="Book a water tanker" sub="Delivery within the operating day in most localities"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              variant="blue"
              disabled={pending}
              onClick={async (e) => {
                const form = e.currentTarget.closest(".modal")?.querySelector("form") as HTMLFormElement | null;
                if (!form) return;
                setPending(true);
                await requestTanker(new FormData(form));
                setPending(false);
                setOpen(false);
                toast("success", "Request submitted", "Queued for control-room approval — track it below.");
              }}
            >
              {pending ? "Submitting…" : "Submit Request"}
            </Button>
          </>
        }
      >
        <form className="form-grid">
          <div className="field">
            <label htmlFor="tLoc">Locality</label>
            <select id="tLoc" name="locality" className="sel" defaultValue={LOCALITIES[0]}>
              {LOCALITIES.map((l) => <option key={l}>{l}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="tCap">Capacity</label>
            <select id="tCap" name="capacity" className="sel">
              <option>1,000 gal</option><option>2,000 gal</option>
            </select>
          </div>
          <div className="field full">
            <label htmlFor="tDate">Delivery date</label>
            <input id="tDate" name="date" type="date" value={fmtISO(Date.now() + 12 * 3600e3)} />
          </div>
        </form>
        <div className="sim-note"><Icon name="info" /> Booking is simulated — the control room sees it instantly in this demo.</div>
      </Modal>
    </>
  );
}
