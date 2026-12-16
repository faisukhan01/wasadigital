"use client";

import { useState, useTransition } from "react";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { requestMaterial } from "../actions";
import { fmtISO } from "@/lib/utils";

export function MaterialRequestForm({ stock }: { stock: string[] }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const toast = useToast();

  return (
    <>
      <Button variant="blue" size="sm" icon="package-plus" onClick={() => setOpen(true)}>Request item</Button>
      <Modal
        open={open} onClose={() => setOpen(false)}
        title="Request material" sub="Issued against crew CR-01 at store-02"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              variant="blue" disabled={pending}
              onClick={(e) => {
                const form = e.currentTarget.closest(".modal")?.querySelector("form") as HTMLFormElement | null;
                if (!form) return;
                start(async () => {
                  await requestMaterial(new FormData(form));
                  setOpen(false);
                  toast("success", "Request submitted", "Store keeper will confirm issue within the hour.");
                });
              }}
            >
              {pending ? "Submitting…" : "Submit Request"}
            </Button>
          </>
        }
      >
        <form className="form-grid">
          <div className="field full">
            <label htmlFor="mi">Item</label>
            <select id="mi" name="item" className="sel">
              {stock.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="mq">Quantity</label>
            <input id="mq" name="qty" type="number" defaultValue={1} min={1} />
          </div>
          <div className="field">
            <label htmlFor="md">Needed by</label>
            <input id="md" name="needBy" type="date" defaultValue={fmtISO(Date.now() + 86400e3)} />
          </div>
          <div className="field full">
            <label htmlFor="mp">Purpose</label>
            <input id="mp" name="purpose" placeholder="e.g. WO-2560 — Broken Pipeline, Gulberg II" />
          </div>
        </form>
      </Modal>
    </>
  );
}
