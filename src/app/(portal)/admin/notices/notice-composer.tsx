"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/overlay";
import { useToast } from "@/components/ui/toast";
import { createNotice } from "../actions";
import { TOWNS } from "@/lib/utils";

export function NoticeComposer() {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  return (
    <>
      <Button icon="pen-line" onClick={() => setOpen(true)}>Compose Notice</Button>
      <Modal
        open={open} onClose={() => setOpen(false)}
        title="Compose notice" sub="Publishes to the citizen notice board"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              variant="primary" disabled={pending}
              onClick={(e) => {
                const form = e.currentTarget.closest(".modal")?.querySelector("form") as HTMLFormElement | null;
                if (!form) return;
                const fd = new FormData(form);
                if (!String(fd.get("title")).trim() || !String(fd.get("body")).trim()) {
                  toast("error", "Missing fields", "Title and body are required before publishing.");
                  return;
                }
                start(async () => {
                  await createNotice(fd);
                  setOpen(false);
                  toast("success", "Notice published", "Citizens of the selected town(s) now see it on their notice board.");
                  router.refresh();
                });
              }}
            >
              {pending ? "Publishing…" : "Publish notice"}
            </Button>
          </>
        }
      >
        <form className="form-grid">
          <div className="field full">
            <label htmlFor="nT">Title</label>
            <input id="nT" name="title" placeholder="Planned supply interruption — Shadman" />
          </div>
          <div className="field">
            <label htmlFor="nTown">Town(s)</label>
            <select id="nTown" name="town" className="sel">
              <option>All towns</option>
              {TOWNS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="nSev">Severity</label>
            <select id="nSev" name="severity" className="sel">
              <option value="info">Information</option>
              <option value="warn">Caution</option>
              <option value="danger">Emergency</option>
            </select>
          </div>
          <div className="field full">
            <label htmlFor="nB">Body</label>
            <textarea id="nB" name="body" className="ta" placeholder="Clear, factual, in the agency's voice — what happens, when, and what citizens should do." />
          </div>
        </form>
      </Modal>
    </>
  );
}
