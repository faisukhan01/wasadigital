"use client";

import { useMemo, useState } from "react";
import { StatusChip, SevChip, SlaChip } from "@/components/ui/chips";
import { Drawer } from "@/components/ui/overlay";
import { Empty } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { fmtDT, rel } from "@/lib/utils";

export type ComplaintRow = {
  id: string; category: string; desc: string; status: string; severity: string;
  locality: string; town: string; address: string; consumerNo: string; citizenName: string;
  createdAtISO: string; slaDueISO: string; resolvedAtISO: string | null;
  crew: string | null; assignedTo: string | null; notes: string | null; photo: boolean;
  slaHours: number; workOrderId: string | null;
};

const STATUS_ORDER = ["Open", "Assigned", "In-Progress", "Resolved", "Closed"];

export function ComplaintsTable({ rows }: { rows: ComplaintRow[] }) {
  const toast = useToast();
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<ComplaintRow | null>(null);
  const per = 10;

  const filtered = useMemo(
    () => rows.filter((c) =>
      (status === "all" || c.status === status) &&
      (!q || (c.id + c.desc + c.category).toLowerCase().includes(q.toLowerCase())),
    ),
    [rows, status, q],
  );
  const paged = filtered.slice((page - 1) * per, page * per);
  const pages = Math.max(1, Math.ceil(filtered.length / per));

  return (
    <>
      <div className="filters">
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="all">All statuses</option>
          {STATUS_ORDER.map((s) => <option key={s}>{s}</option>)}
        </select>
        <input type="search" placeholder="Search complaint or description…" value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <span className="fcount"><b className="num">{filtered.length}</b> complaints</span>
      </div>
      <div className="tbl-wrap">
        <table className="tbl">
          <thead>
            <tr><th>Complaint</th><th>Category</th><th>Lodged</th><th>Status</th><th>SLA</th></tr>
          </thead>
          <tbody>
            {paged.map((c) => (
              <tr key={c.id} onClick={() => setDetail(c)} style={{ cursor: "pointer" }}>
                <td>
                  <div className="cell-main id-mono">{c.id}</div>
                  <div className="cell-sub">{c.category}</div>
                </td>
                <td style={{ maxWidth: 280, whiteSpace: "normal" }}>
                  <span style={{ fontSize: 13 }}>{c.desc.slice(0, 72)}{c.desc.length > 72 ? "…" : ""}</span>
                </td>
                <td className="num" style={{ textAlign: "left" }}>{rel(c.createdAtISO)}</td>
                <td><StatusChip status={c.status} /></td>
                <td><SlaChip complaint={c} /></td>
              </tr>
            ))}
            {!paged.length && (
              <tr><td colSpan={5}><Empty icon="inbox" title="No complaints here" body="Nothing matches this filter — lodge a new complaint if the fault persists." /></td></tr>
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

      <Drawer
        open={!!detail} onClose={() => setDetail(null)}
        title={detail?.category}
        sub={<span className="id-mono">{detail?.id} · lodged {detail ? fmtDT(detail.createdAtISO) : ""}</span>}
        footer={
          <>
            {detail && ["Open", "Assigned"].includes(detail.status) ? (
              <Button variant="ghost" icon="flag" onClick={() => { toast("info", "Escalated", `The SDO of ${detail.town} Town has been notified about ${detail.id}.`); }}>
                Escalate to SDO
              </Button>
            ) : null}
            <Button variant="blue" onClick={() => setDetail(null)}>Done</Button>
          </>
        }
      >
        {detail ? <ComplaintDetail c={detail} /> : null}
      </Drawer>
    </>
  );
}

function ComplaintDetail({ c }: { c: ComplaintRow }) {
  const toast = useToast();
  const steps = ["Lodged", "Assigned", "In-Progress", "Resolved", "Closed"].slice(
    0,
    c.status === "Closed" ? 5 : c.status === "Resolved" ? 4 : c.status === "In-Progress" ? 3 : c.status === "Assigned" ? 2 : 1,
  );
  return (
    <>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <StatusChip status={c.status} /><SevChip severity={c.severity} /><SlaChip complaint={c} />
      </div>
      <Cardish>{c.desc}</Cardish>
      <div className="kv" style={{ marginBottom: 18 }}>
        <div className="k">Consumer</div><div className="v">{c.citizenName} · <span className="id-mono">{c.consumerNo}</span></div>
        <div className="k">Address</div><div className="v">{c.address}</div>
        <div className="k">Town / locality</div><div className="v">{c.town} — {c.locality}</div>
        <div className="k">SLA target</div><div className="v num">{fmtDT(c.slaDueISO)} ({c.slaHours}h for {c.category.toLowerCase()})</div>
        {c.crew ? (<><div className="k">Assigned crew</div><div className="v">Crew <span className="id-mono">{c.crew}</span> · {c.assignedTo}</div></>) : null}
        {c.workOrderId ? (<><div className="k">Work order</div><div className="v id-mono">{c.workOrderId}</div></>) : null}
        {c.notes ? (<><div className="k">Crew note</div><div className="v">{c.notes}</div></>) : null}
      </div>
      <h3 style={{ fontSize: 14, marginBottom: 10 }}>Progress</h3>
      <ul className="timeline">
        <li className="done"><span className="tdot"><Icon name="check" className="!w-[9px] !h-[9px]" /></span><div className="tt">Complaint lodged</div><div className="ts">{fmtDT(c.createdAtISO)} · auto ID issued</div></li>
        {c.crew ? (
          <li className={steps.length > 2 ? "done" : "cur"}>
            <span className="tdot"><Icon name="user-check" className="!w-[9px] !h-[9px]" /></span>
            <div className="tt">Assigned to crew {c.crew}</div><div className="ts">{c.assignedTo}</div>
          </li>
        ) : null}
        {["In-Progress", "Resolved", "Closed"].includes(c.status) ? (
          <li className={["Resolved", "Closed"].includes(c.status) ? "done" : "cur"}>
            <span className="tdot"><Icon name="wrench" className="!w-[9px] !h-[9px]" /></span>
            <div className="tt">Work in progress</div><div className="ts">{c.notes ?? "Crew working at the site"}</div>
          </li>
        ) : null}
        {["Resolved", "Closed"].includes(c.status) ? (
          <li className="done">
            <span className="tdot"><Icon name="check-circle-2" className="!w-[9px] !h-[9px]" /></span>
            <div className="tt">Resolved{c.photo ? " — photo evidence attached" : ""}</div>
            <div className="ts">{c.resolvedAtISO ? fmtDT(c.resolvedAtISO) : ""}</div>
          </li>
        ) : null}
        {c.status === "Closed" ? (
          <li className="done"><span className="tdot"><Icon name="archive" className="!w-[9px] !h-[9px]" /></span><div className="tt">Closed by office</div><div className="ts">Verified and archived by the SDO</div></li>
        ) : null}
      </ul>
      {c.photo ? (
        <>
          <h3 style={{ fontSize: 14, margin: "18px 0 10px" }}>Resolution evidence</h3>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/worker-pipe.jpg" alt="Resolution photo" style={{ borderRadius: 10, border: "1px solid var(--line)" }} />
        </>
      ) : null}
    </>
  );
}

function Cardish({ children }: { children: React.ReactNode }) {
  return <div className="card" style={{ marginBottom: 16 }}><div className="card-body" style={{ fontSize: 13.5, color: "#2C3E57" }}>{children}</div></div>;
}
