"use client";

import { useState, useTransition } from "react";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { submitReading } from "../actions";

export type ConsumerHit = {
  id: string; name: string; consumerNo: string; cnic: string; locality: string;
  meterNo: string; lastReading: number | null;
};

export function ReadingsFinder({ consumers }: { consumers: ConsumerHit[] }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<ConsumerHit | null>(null);
  const [reading, setReading] = useState("");
  const [photo, setPhoto] = useState(false);
  const [anomaly, setAnomaly] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const toast = useToast();

  const hits = q.length >= 3
    ? consumers.filter((c) => (c.name + c.consumerNo + c.cnic).toLowerCase().includes(q.toLowerCase())).slice(0, 4)
    : [];
  const last = sel?.lastReading;

  const submit = () => {
    if (!sel) { toast("error", "Missing consumer", "Select a consumer from the search results first."); return; }
    const v = parseInt(reading, 10);
    if (!Number.isFinite(v) || v <= 0) { toast("error", "Missing reading", "Enter the numeric meter reading."); return; }
    start(async () => {
      const res = await submitReading(sel.id, v);
      if (!res.ok) { toast("error", "Could not record", "The reading was rejected — verify the value."); return; }
      if (res.anomaly) {
        setAnomaly(res.anomaly);
        toast("info", "Reading recorded — anomaly flagged", `${sel.consumerNo} · ${v} units — SDO review queued before the billing run.`);
      } else {
        toast("success", "Reading recorded", `${sel.consumerNo} — ${v} units recorded for this cycle.`);
      }
      setSel(null); setReading(""); setQ("");
    });
  };

  return (
    <Card>
      <div className="card-body">
        <div className="field">
          <label>Consumer search</label>
          <div className="input-wrap">
            <input id="cs" className="lead-pad" placeholder="Consumer no, CNIC or name — e.g. CN-3101-0042" value={q} onChange={(e) => setQ(e.target.value)} />
            <i className="lead" style={{ left: 12 }}><Icon name="search" /></i>
          </div>
          <div style={{ marginTop: 10 }}>
            {hits.map((c) => (
              <div key={c.id} className="demo-row" style={{ cursor: "pointer" }}
                onClick={() => { setSel(c); setQ(""); }}>
                <div className="who">{c.name}<small>{c.consumerNo} · {c.locality} · last {c.lastReading ?? "—"}</small></div>
                <span className="chip chip-navy">Select</span>
              </div>
            ))}
            {q.length >= 3 && !hits.length ? <div style={{ fontSize: 12.5, color: "var(--muted)", padding: 6 }}>No consumer matches this search.</div> : null}
          </div>
        </div>

        {sel ? (
          <div>
            <div className="kv" style={{ marginBottom: 14 }}>
              <div className="k">Consumer</div><div className="v">{sel.name} · <span className="id-mono">{sel.consumerNo}</span></div>
              <div className="k">Meter</div><div className="v id-mono">{sel.meterNo}</div>
              <div className="k">Last reading</div><div className="v num">{last ?? "—"}</div>
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="mReading">Current reading (units)</label>
                <input id="mReading" inputMode="numeric" placeholder="e.g. 672" value={reading} onChange={(e) => setReading(e.target.value)} />
              </div>
              <div className="field">
                <label>Photo of meter</label>
                <button type="button" onClick={() => setPhoto(true)}
                  style={{
                    border: `1.5px dashed ${photo ? "var(--green)" : "var(--line-2)"}`, borderRadius: 9, padding: 13,
                    textAlign: "center", width: "100%", cursor: "pointer",
                    color: photo ? "var(--green-2)" : "var(--muted)", fontSize: 12.5, background: "transparent",
                  }}>
                  <Icon name={photo ? "image" : "camera"} /> {photo ? "meter-photo.jpg attached" : "Attach meter photo"}
                </button>
              </div>
            </div>
            {anomaly ? (
              <div className="sim-note" style={{ background: "var(--danger-bg)", color: "#A93333" }}>
                <Icon name="alert-triangle" /> <b>Anomaly flagged:</b> this reading is a sudden spike against the household&apos;s 6-month history — the SDO will review before the billing run.
              </div>
            ) : null}
            <Button variant="primary" className="!mt-4 !w-full" icon="save" onClick={submit} disabled={pending}>
              {pending ? "Recording…" : "Submit Reading"}
            </Button>
          </div>
        ) : null}
      </div>
    </Card>
  );
}
