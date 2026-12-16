"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { resolveJob } from "../../actions";

const MATERIALS = ['PVC pipe 2" x 6ft', "Pipe joint sealant", "Valve washer set", "HTH chlorine 25kg"];

export function ResolveForm({ workOrderId, unlocked }: { workOrderId: string; unlocked: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [photo, setPhoto] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [remarks, setRemarks] = useState("");
  const [pending, start] = useTransition();

  const submit = () => {
    if (!photo) {
      toast("error", "Photo required", "Attach a site photo before marking the job resolved.");
      return;
    }
    const fd = new FormData();
    fd.set("photo", "1");
    fd.set("remarks", remarks);
    picked.forEach((m) => fd.append("materials", m));
    start(async () => {
      await resolveJob(workOrderId, fd);
      toast("success", "Job resolved", `${workOrderId} closed with photo evidence — SDO notified.`);
      router.refresh();
    });
  };

  if (!unlocked) {
    return (
      <div className="card-body" style={{ fontSize: 13, color: "var(--muted)" }}>
        Advance the job to <b>On Site</b> to unlock the resolution form — the citizen is notified at each step.
      </div>
    );
  }

  return (
    <div className="card-body">
      <div className="field">
        <label>Photo evidence</label>
        <button
          type="button" id="photoZone"
          className={photo ? "" : ""}
          style={{
            border: `1.5px dashed ${photo ? "var(--green)" : "var(--line-2)"}`, borderRadius: 9, padding: 18,
            textAlign: "center", cursor: "pointer", width: "100%",
            color: photo ? "var(--green-2)" : "var(--muted)", fontSize: 13, background: "transparent",
          }}
          onClick={() => setPhoto(true)}
        >
          <Icon name={photo ? "image" : "camera"} /> {photo ? `site-photo-${workOrderId.replace("WO-", "wo")}.jpg attached` : "Tap to attach site photo"}
          <div className="hint">Camera or gallery — required before resolving</div>
        </button>
      </div>
      <div className="field">
        <label>Materials used</label>
        <div className="radio-cards" style={{ gridTemplateColumns: "1fr 1fr" }}>
          {MATERIALS.map((m) => (
            <div
              key={m} className={`radio-card ${picked.includes(m) ? "sel" : ""}`}
              onClick={() => setPicked(picked.includes(m) ? picked.filter((x) => x !== m) : [...picked, m])}
              role="button" tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && setPicked(picked.includes(m) ? picked.filter((x) => x !== m) : [...picked, m])}
            >
              <div className="t">{m}</div><div className="d">store stock · store-02</div>
            </div>
          ))}
        </div>
      </div>
      <div className="field">
        <label htmlFor="rem">Remarks</label>
        <textarea id="rem" className="ta" value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Work done, site condition, any follow-up needed…" />
      </div>
      <Button variant="green" className="!w-full" size="lg" icon="check-circle-2" onClick={submit} disabled={pending}>
        {pending ? "Closing job…" : "Mark Resolved"}
      </Button>
    </div>
  );
}
