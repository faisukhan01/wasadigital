"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

const PREFS = [
  "Supply interruptions (SMS + portal)",
  "Bill issued and due reminders",
  "Complaint status updates",
  "Water quality advisories for my locality",
];

export function Prefs() {
  const [checked, setChecked] = useState<boolean[]>([true, true, true, true]);
  const toast = useToast();
  return (
    <div className="card-body">
      {PREFS.map((p, i) => (
        <label key={p} style={{ display: "flex", gap: 11, alignItems: "center", padding: "9px 0", fontSize: 13.5, borderBottom: "1px dashed var(--line)" }}>
          <input
            type="checkbox" checked={checked[i]} style={{ accentColor: "var(--blue)", width: 16, height: 16 }}
            onChange={() => setChecked(checked.map((c, j) => (j === i ? !c : c)))}
          />
          {p}
        </label>
      ))}
      <Button variant="ghost" size="sm" icon="save" style={{ marginTop: 14 }}
        onClick={() => toast("success", "Preferences saved", "Your notification settings are updated.")}>
        Save preferences
      </Button>
    </div>
  );
}
