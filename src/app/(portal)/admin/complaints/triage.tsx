"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { StatusChip, SevChip, SlaChip } from "@/components/ui/chips";
import { Drawer, Modal } from "@/components/ui/overlay";
import { Empty } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { assignComplaints, updateComplaintStatus, saveComplaintNote, escalateComplaint } from "../actions";
import { TOWNS, CATEGORIES, fmtDT, rel } from "@/lib/utils";

export type TriageRow = {
  id: string; category: string; desc: string; status: string; severity: string;
  town: string; locality: string; address: string; consumerNo: string; citizenName: string;
  createdAtISO: string; slaDueISO: string; resolvedAtISO: string | null;
  crew: string | null; assignedTo: string | null; notes: string | null; autoRaised: boolean;
  breach: boolean; slaHours: number;
};

export function TriageBoard({
  rows, crews, employees, initialTown, initialQ, openCount,
}: {
  rows: TriageRow[];
  crews: { id: string; zone: string; van: string }[];
  employees: Record<string, string>;
  initialTown: string;
  initialQ: string;
  openCount: number;
}) {
  const router = useRouter();
  const toast = useToast();
  const [town, setTown] = useState(initialTown);
  const [cat, setCat] = useState("all");
  const [sla, setSla] = useState("all");
  const [q, setQ] = useState(initialQ);
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [detail, setDetail] = useState<TriageRow | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [assignOpen, setAssignOpen] = useState(false);
  const [crewChoice, setCrewChoice] = useState(crews[0]?.id ?? "CR-01");
  const [pending, start] = useTransition();
  const per = 12;

  const filtered = useMemo(() => {
    const now = Date.now();
    return rows.filter((c) => {
      if (town !== "all" && c.town !== town) return false;
      if (cat !== "all" && c.category !== cat) return false;
      if (sla !== "all") {
        const leftH = (new Date(c.slaDueISO).getTime() - now) / 3600e3;
        if (sla === "breach" && (!c.breach)) return false;
        if (sla === "soon" && (c.breach || leftH >= 6)) return false;
      }
      if (q && !(c.id + c.desc + c.locality).toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [rows, town, cat, sla, q]);

  const paged = filtered.slice((page - 1) * per, page * per);
  const pages = Math.max(1, Math.ceil(filtered.length / per));

  const toggle = (id: string) => {
    const next = new Set(sel);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSel(next);
  };
  const toggleAll = () => {
    if (sel.size === paged.length) setSel(new Set());
    else setSel(new Set(paged.map((r) => r.id)));
  };
  const bulkAssign = () => {
    start(async () => {
      const res = await assignComplaints([...sel], crewChoice);
      toast("success", "Crew assigned", `${res.count} complaint${res.count > 1 ? "s" : ""} assigned to ${crewChoice}.`);
      setSel(new Set());
      setAssignOpen(false);
      setDetail(null);
      router.refresh();
    });
  };

  return (
    <>
      <div className="card">
        <div className="filters">
          <input type="search" placeholder="Search ID, locality, text…" value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }} />
          <select value={town} onChange={(e) => { setTown(e.target.value); setPage(1); }}>
            <option value="all">All towns</option>
            {TOWNS.map((t) => <option key={t}>{t}</option>)}
          </select>
          <select value={cat} onChange={(e) => { setCat(e.target.value); setPage(1); }}>
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={sla} onChange={(e) => { setSla(e.target.value); setPage(1); }}>
            <option value="all">Any SLA</option>
            <option value="soon">Expiring &lt; 6h</option>
            <option value="breach">Breached</option>
          </select>
          <span className="fcount"><b className="num">{filtered.length}</b> open of {openCount}</span>
        </div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th style={{ width: 34 }}>
                  <input type="checkbox" checked={paged.length > 0 && sel.size === paged.length} onChange={toggleAll} style={{ accentColor: "var(--blue)" }} aria-label="Select page" />
                </th>
                <th>Complaint</th><th>Issue</th><th>Town</th><th>Severity</th><th>Status</th><th>SLA</th><th>Age</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((c) => (
                <tr key={c.id} onClick={() => { setDetail(c); setNoteDraft(c.notes ?? ""); }} style={{ cursor: "pointer" }}>
                  <td onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" checked={sel.has(c.id)} onChange={() => toggle(c.id)} style={{ accentColor: "var(--blue)" }} aria-label={`Select ${c.id}`} />
                  </td>
                  <td>
                    <div className="cell-main id-mono">{c.id}</div>
                    <div className="cell-sub">{c.locality}</div>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}><Icon name="wrench" /> {c.category}</div>
                    <div className="cell-sub" style={{ marginLeft: 24, whiteSpace: "normal", maxWidth: 260 }}>{c.desc.slice(0, 60)}…</div>
                  </td>
                  <td>{c.town}</td>
                  <td><SevChip severity={c.severity} /></td>
                  <td><StatusChip status={c.status} /></td>
                  <td><SlaChip complaint={c} /></td>
                  <td className="num" style={{ textAlign: "left" }}>{rel(c.createdAtISO)}</td>
                </tr>
              ))}
              {!paged.length && (
                <tr><td colSpan={8}><Empty icon="inbox" title="Queue is clear" body="No open complaints match these filters — triage is up to date." /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <span className="num">{filtered.length} records · page {page} of {pages}</span>
          <div className="pages">
            <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>Prev</button>
            {Array.from({ length: pages }, (_, i) => (
              <button key={i} className={page === i + 1 ? "cur" : ""} onClick={() => setPage(i + 1)}>{i + 1}</button>
            ))}
            <button onClick={() => setPage(Math.min(pages, page + 1))} disabled={page === pages}>Next</button>
          </div>
        </div>
      </div>

      {/* bulk bar */}
      <div className="filters" style={{ borderRadius: 10, marginTop: 14, justifyContent: "flex-end" }}>
        <span className="fcount" style={{ marginLeft: 0 }}>{sel.size} selected</span>
        <Button variant="primary" icon="user-check" disabled={!sel.size || pending} onClick={() => setAssignOpen(true)}>
          Assign crew ({sel.size})
        </Button>
        <Button
          variant="ghost" icon="flag" disabled={!sel.size || pending}
          onClick={() => start(async () => {
            for (const id of sel) await escalateComplaint(id);
            toast("info", "Escalated", `${sel.size} complaint${sel.size > 1 ? "s" : ""} escalated to the XEN.`);
            setSel(new Set());
            router.refresh();
          })}
        >
          Escalate ({sel.size})
        </Button>
      </div>

      {/* detail drawer */}
      <Drawer
        open={!!detail} onClose={() => setDetail(null)}
        title={detail?.category}
        sub={<span className="id-mono">{detail?.id} · {detail?.town} · {detail?.locality}</span>}
        footer={
          <>
            {detail?.status === "Open" ? (
              <Button variant="primary" icon="user-check" onClick={() => setAssignOpen(true)}>Assign crew</Button>
            ) : null}
            {detail?.status === "Assigned" ? (
              <Button variant="blue" icon="play" disabled={pending} onClick={() => start(async () => { await updateComplaintStatus(detail.id, "In-Progress"); toast("success", "In progress", `${detail.id} marked in-progress by the crew.`); setDetail(null); router.refresh(); })}>
                Mark in progress
              </Button>
            ) : null}
            {detail?.status === "In-Progress" ? (
              <Button variant="green" icon="check-circle-2" disabled={pending} onClick={() => start(async () => { await updateComplaintStatus(detail.id, "Resolved"); toast("success", "Resolved", `${detail.id} closed — citizen sees the resolution photo.`); setDetail(null); router.refresh(); })}>
                Mark resolved
              </Button>
            ) : null}
            <Button variant="ghost" icon="flag" onClick={() => { if (detail) escalateComplaint(detail.id).then(() => { toast("info", "Escalated", `${detail.id} escalated to the XEN of ${detail.town} Town.`); }); }}>Escalate</Button>
            <Button variant="ghost" icon="save" disabled={pending} onClick={() => start(async () => { if (detail) { await saveComplaintNote(detail.id, noteDraft); toast("success", "Note saved", `Internal note attached to ${detail.id}.`); } })}>
              Save note
            </Button>
          </>
        }
      >
        {detail ? (
          <>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
              <StatusChip status={detail.status} /><SevChip severity={detail.severity} /><SlaChip complaint={detail} />
              {detail.autoRaised ? <span className="chip chip-breach">auto-raised · lab</span> : null}
            </div>
            <div className="card" style={{ marginBottom: 14 }}><div className="card-body" style={{ fontSize: 13.5, color: "#2C3E57" }}>{detail.desc}</div></div>
            <div className="kv" style={{ marginBottom: 16 }}>
              <div className="k">Citizen</div><div className="v">{detail.citizenName} · <span className="id-mono">{detail.consumerNo}</span></div>
              <div className="k">Address</div><div className="v">{detail.address}</div>
              <div className="k">Lodged</div><div className="v">{fmtDT(detail.createdAtISO)} · {rel(detail.createdAtISO)}</div>
              <div className="k">SLA due</div><div className="v num">{fmtDT(detail.slaDueISO)} ({detail.slaHours}h target)</div>
              {detail.crew ? (<><div className="k">Crew</div><div className="v"><span className="id-mono">{detail.crew}</span> · {employees[detail.assignedTo ?? ""] ?? ""}</div></>) : null}
            </div>
            <div className="field">
              <label>Internal note</label>
              <textarea className="ta" value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} placeholder="Visible to control room and assigned crew only…" />
            </div>
          </>
        ) : null}
      </Drawer>

      {/* bulk assign modal */}
      <Modal
        open={assignOpen} onClose={() => setAssignOpen(false)}
        title={`Assign ${sel.size} complaint${sel.size > 1 ? "s" : ""}`} sub="Bulk assignment to field crews"
        footer={
          <>
            <Button variant="ghost" onClick={() => setAssignOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={bulkAssign} disabled={pending}>{pending ? "Assigning…" : "Assign crew"}</Button>
          </>
        }
      >
        <div className="field">
          <label>Crew</label>
          <select className="sel" value={crewChoice} onChange={(e) => setCrewChoice(e.target.value)}>
            {crews.map((c) => <option key={c.id} value={c.id}>{c.id} — {c.zone} · van {c.van}</option>)}
          </select>
        </div>
        <div className="card" style={{ background: "#FAFBFD" }}>
          <div className="card-body" style={{ fontSize: 12.5, color: "var(--muted)" }}>
            Assignment notifies the foreman and starts the on-site clock. Selections: {[...sel].slice(0, 3).join(", ")}{sel.size > 3 ? ` +${sel.size - 3} more` : ""}
          </div>
        </div>
      </Modal>
    </>
  );
}
