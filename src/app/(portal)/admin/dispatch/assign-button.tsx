"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { assignComplaints } from "../actions";

export function AssignButton({ id, crews }: { id: string; crews: { id: string; zone: string; van: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [crew, setCrew] = useState(crews[0]?.id ?? "CR-01");
  const [pending, start] = useTransition();

  return (
    <>
      <button className="btn btn-blue btn-sm" onClick={(e) => { e.stopPropagation(); setOpen(true); }}>Assign</button>
      <Modal
        open={open} onClose={() => setOpen(false)}
        title="Assign complaint" sub={id}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              variant="primary" disabled={pending}
              onClick={() => start(async () => {
                await assignComplaints([id], crew);
                toast("success", "Dispatch confirmed", `${id} assigned to ${crew}.`);
                setOpen(false);
                router.refresh();
              })}
            >
              {pending ? "Dispatching…" : "Confirm dispatch"}
            </Button>
          </>
        }
      >
        <div className="field">
          <label>Crew</label>
          <select className="sel" value={crew} onChange={(e) => setCrew(e.target.value)}>
            {crews.map((c) => <option key={c.id} value={c.id}>{c.id} — {c.zone} · van {c.van}</option>)}
          </select>
        </div>
      </Modal>
    </>
  );
}
