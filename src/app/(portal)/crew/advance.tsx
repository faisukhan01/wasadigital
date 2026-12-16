"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { advanceJob } from "./actions";

const NEXT: Record<string, { label: string; icon: string }> = {
  assigned: { label: "Start — en route", icon: "navigation" },
  "en-route": { label: "Arrived — on site", icon: "map-pin" },
};

/** Quick status advance for a work order (assigned → en-route → on-site). */
export function AdvanceJobButton({ workOrderId, status }: { workOrderId: string; status: string }) {
  const next = NEXT[status];
  const [pending, start] = useTransition();
  const toast = useToast();
  if (!next) return null;
  return (
    <div style={{ marginTop: 16 }}>
      <Button
        variant="blue"
        icon={next.icon}
        disabled={pending}
        onClick={() =>
          start(async () => {
            await advanceJob(workOrderId);
            toast("info", next.label, `${workOrderId} — status updated, citizen notified.`);
          })
        }
      >
        {pending ? "Updating…" : next.label}
      </Button>
    </div>
  );
}
