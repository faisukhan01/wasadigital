"use client";

import { useMemo, useState } from "react";
import { Drawer } from "@/components/ui/overlay";
import { Empty } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/overlay";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";

function chipEl(ok: boolean, label: string, warn = false) {
  return <span className={`chip ${ok ? "chip-resolved" : warn ? "chip-warn" : "chip-breach"}`}><span className="dot" />{label}</span>;
}
import { rel, fmtDT } from "@/lib/utils";

type Well = { id: string; town: string; locality: string; status: string; pumpHours: number; flowRate: number; lastMaintISO: string; motorKw: number; energy: number; supplyHrs: number };
type Plant = { id: string; town: string; locality: string; capacity: string; status: string; lastTestISO: string };
type Pipe = { id: string; from: string; to: string; town: string; material: string; dia: string; year: number; condition: string; risk: number; lengthKm: number };
type Valve = { id: string; town: string; street: string; type: string; size: string; status: string; lastOperatedISO: string };
type Test = { id: string; plantId: string; result: string; tds: number; ph: number; cl: number; sampledAtISO: string };

const TABS = [
  ["tw", "Tube Wells", "gauge"],
  ["fp", "Filtration Plants", "flask-conical"],
  ["pl", "Pipelines", "git-branch"],
  ["vl", "Valves", "circle-dot"],
] as const;
type Tab = (typeof TABS)[number][0];

export function AssetBoard({
  wells, plants, pipelines, valves, tests,
}: {
  wells: Well[]; plants: Plant[]; pipelines: Pipe[]; valves: Valve[]; tests: Test[];
}) {
  const [tab, setTab] = useState<Tab>("tw");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const toast = useToast();
  const per = 10;

  const rows = useMemo(() => {
    const s = q.toLowerCase();
    if (tab === "tw") return wells.filter((w) => !s || (w.id + w.town + w.locality).toLowerCase().includes(s));
    if (tab === "fp") return plants.filter((p) => !s || (p.id + p.town + p.locality).toLowerCase().includes(s));
    if (tab === "pl") return pipelines.filter((p) => !s || (p.id + p.town + p.from).toLowerCase().includes(s));
    return valves.filter((v) => !s || (v.id + v.town + v.street).toLowerCase().includes(s));
  }, [tab, q, wells, plants, pipelines, valves]);
  const paged = rows.slice((page - 1) * per, page * per);
  const pages = Math.max(1, Math.ceil(rows.length / per));

  const chip = (ok: boolean, label: string, warn = false) =>
    <span className={`chip ${ok ? "chip-resolved" : warn ? "chip-warn" : "chip-breach"}`}><span className="dot" />{label}</span>;

  const detailWell = wells.find((w) => w.id === detail);
  const detailPlant = plants.find((p) => p.id === detail);
  const detailPipe = pipelines.find((p) => p.id === detail);
  const detailValve = valves.find((v) => v.id === detail);

  return (
    <div className="card">
      <div className="tabbar">
        {TABS.map(([k, t, ic]) => (
          <button key={k} className={tab === k ? "active" : ""} onClick={() => { setTab(k); setQ(""); setPage(1); }}>
            <Icon name={ic} /> {t}
          </button>
        ))}
      </div>
      <div className="filters">
        <input type="search" placeholder="Search ID, town, street…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <span className="fcount"><b className="num">{rows.length}</b> records</span>
        <Button icon="plus" onClick={() => setAddOpen(true)}>Register asset</Button>
      </div>
      <div className="tbl-wrap">
        <table className="tbl">
          <thead>
            {tab === "tw" ? <tr><th>ID</th><th>Town / locality</th><th>Status</th><th className="num">Pump hours</th><th className="num">Flow (l/s)</th><th className="num">kWh/m³</th><th>Last maint.</th></tr>
            : tab === "fp" ? <tr><th>ID</th><th>Town / locality</th><th>Capacity</th><th>Status</th><th>Last test</th><th>Latest result</th></tr>
            : tab === "pl" ? <tr><th>ID</th><th>Segment</th><th>Town</th><th>Material</th><th className="num">Dia</th><th className="num">Year</th><th>Condition</th><th className="num">Risk</th></tr>
            : <tr><th>ID</th><th>Town</th><th>Street</th><th>Type</th><th className="num">Size</th><th>Status</th><th>Last operated</th></tr>}
          </thead>
          <tbody>
            {paged.map((r: Record<string, unknown>) => (
              <tr key={r.id as string} onClick={() => setDetail(r.id as string)} style={{ cursor: "pointer" }}>
                <td><span className="id-mono">{r.id as string}</span></td>
                {tab === "tw" ? (
                  <>
                    <td>{r.town as string}<div className="cell-sub">{r.locality as string}</div></td>
                    <td>{chip(r.status === "Online", r.status as string, r.status === "Maintenance")}</td>
                    <td className="num">{(r.pumpHours as number).toLocaleString()}</td>
                    <td className="num">{r.flowRate as number}</td>
                    <td className="num">{r.energy as number}</td>
                    <td>{rel(r.lastMaintISO as string)}</td>
                  </>
                ) : tab === "fp" ? (
                  <>
                    <td>{r.town as string}<div className="cell-sub">{r.locality as string}</div></td>
                    <td>{r.capacity as string}</td>
                    <td>{chipEl(r.status === "Operational", r.status as string, true)}</td>
                    <td>{rel(r.lastTestISO as string)}</td>
                    <td>{(() => {
                      const last = tests.find((t) => t.plantId === r.id);
                      return last ? chip(last.result === "Pass", last.result) : <span className="chip chip-neutral">scheduled</span>;
                    })()}</td>
                  </>
                ) : tab === "pl" ? (
                  <>
                    <td>{r.from as string} → {r.to as string}<div className="cell-sub">{r.lengthKm as number} km</div></td>
                    <td>{r.town as string}</td>
                    <td>{r.material as string}</td>
                    <td className="num">{r.dia as string}</td>
                    <td className="num">{r.year as number}</td>
                    <td>{chip(r.condition === "Good", r.condition as string, r.condition === "Fair")}</td>
                    <td className="num"><b style={{ color: (r.risk as number) > 60 ? "var(--danger)" : (r.risk as number) > 30 ? "#9A6A14" : "var(--green-2)" }}>{r.risk as number}</b></td>
                  </>
                ) : (
                  <>
                    <td>{r.town as string}</td>
                    <td>{r.street as string}</td>
                    <td>{r.type as string}</td>
                    <td className="num">{r.size as string}</td>
                    <td>{chip(r.status === "Operational", r.status as string)}</td>
                    <td>{rel(r.lastOperatedISO as string)}</td>
                  </>
                )}
              </tr>
            ))}
            {!paged.length && (
              <tr><td colSpan={8}><Empty icon="search-x" title="No assets match" body="Adjust the search to find the asset." /></td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="pagination">
        <span className="num">{rows.length} records · page {page} of {pages}</span>
        <div className="pages">
          <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>Prev</button>
          {Array.from({ length: pages }, (_, i) => <button key={i} className={page === i + 1 ? "cur" : ""} onClick={() => setPage(i + 1)}>{i + 1}</button>)}
          <button onClick={() => setPage(Math.min(pages, page + 1))} disabled={page === pages}>Next</button>
        </div>
      </div>

      <Drawer
        open={!!detail} onClose={() => setDetail(null)}
        title={detail ?? ""} sub={{ tw: "Tube well", fp: "Filtration plant", pl: "Pipeline segment", vl: "Valve" }[tab] + " · maintenance record"}
        footer={
          <>
            <Button variant="ghost" icon="pencil" onClick={() => toast("info", "Edit mode", "Fields unlocked for the SDO — changes are logged in the audit trail.")}>Edit</Button>
            <Button variant="ghost" icon="trash-2" className="!text-[#A93333]" onClick={() => toast("error", "Decommission requires XEN approval", (detail ?? "") + " flagged; the request was sent to the XEN.")}>Decommission</Button>
            <Button variant="blue" onClick={() => setDetail(null)}>Done</Button>
          </>
        }
      >
        {tab === "tw" && detailWell ? (
          <div className="kv">
            <div className="k">Tube well</div><div className="v id-mono">{detailWell.id}</div>
            <div className="k">Town / locality</div><div className="v">{detailWell.town} · {detailWell.locality}</div>
            <div className="k">Status</div><div className="v">{detailWell.status}</div>
            <div className="k">Pump hours</div><div className="v num">{detailWell.pumpHours.toLocaleString()} h</div>
            <div className="k">Flow rate</div><div className="v num">{detailWell.flowRate} l/s</div>
            <div className="k">Motor</div><div className="v">{detailWell.motorKw} kW</div>
            <div className="k">Energy</div><div className="v">{detailWell.energy} kWh/m³</div>
            <div className="k">Supply hours</div><div className="v">{detailWell.supplyHrs} h/day</div>
            <div className="k">Last maintenance</div><div className="v">{fmtDT(detailWell.lastMaintISO)}</div>
          </div>
        ) : tab === "fp" && detailPlant ? (
          <>
            <div className="kv" style={{ marginBottom: 18 }}>
              <div className="k">Filtration plant</div><div className="v id-mono">{detailPlant.id}</div>
              <div className="k">Town / locality</div><div className="v">{detailPlant.town} · {detailPlant.locality}</div>
              <div className="k">Capacity</div><div className="v">{detailPlant.capacity}</div>
              <div className="k">Status</div><div className="v">{detailPlant.status}</div>
              <div className="k">Last test</div><div className="v">{rel(detailPlant.lastTestISO)}</div>
            </div>
            <h3 style={{ fontSize: 14, marginBottom: 10 }}>Recent lab history</h3>
            <table className="tbl">
              <thead><tr><th>Sample</th><th>Result</th><th className="num">TDS</th><th className="num">pH</th><th className="num">Cl</th><th>When</th></tr></thead>
              <tbody>
                {tests.filter((t) => t.plantId === detailPlant.id).slice(0, 5).map((t) => (
                  <tr key={t.id}>
                    <td><span className="id-mono">{t.id}</span></td>
                    <td>{chip(t.result === "Pass", t.result)}</td>
                    <td className="num">{t.tds}</td>
                    <td className="num">{t.ph}</td>
                    <td className="num">{t.cl}</td>
                    <td>{rel(t.sampledAtISO)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : tab === "pl" && detailPipe ? (
          <div className="kv">
            <div className="k">Pipeline</div><div className="v id-mono">{detailPipe.id}</div>
            <div className="k">Segment</div><div className="v">{detailPipe.from} → {detailPipe.to}</div>
            <div className="k">Town</div><div className="v">{detailPipe.town}</div>
            <div className="k">Material / dia</div><div className="v">{detailPipe.material} · {detailPipe.dia}</div>
            <div className="k">Installed</div><div className="v">{detailPipe.year}</div>
            <div className="k">Length</div><div className="v">{detailPipe.lengthKm} km</div>
            <div className="k">Condition</div><div className="v">{detailPipe.condition}</div>
            <div className="k">Risk score</div><div className="v">{detailPipe.risk} / 100</div>
          </div>
        ) : detailValve ? (
          <div className="kv">
            <div className="k">Valve</div><div className="v id-mono">{detailValve.id}</div>
            <div className="k">Town</div><div className="v">{detailValve.town}</div>
            <div className="k">Street</div><div className="v">{detailValve.street}</div>
            <div className="k">Type / size</div><div className="v">{detailValve.type} · {detailValve.size}</div>
            <div className="k">Status</div><div className="v">{detailValve.status}</div>
            <div className="k">Last operated</div><div className="v">{rel(detailValve.lastOperatedISO)}</div>
          </div>
        ) : null}
      </Drawer>

      <Modal
        open={addOpen} onClose={() => setAddOpen(false)}
        title="Register asset" sub={`New record in the ${TABS.find((t) => t[0] === tab)?.[1]} registry`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={() => { setAddOpen(false); toast("success", "Asset registered", "A new record was added to the registry with auto ID."); }}>Register</Button>
          </>
        }
      >
        <div className="form-grid">
          <div className="field">
            <label>Asset ID</label>
            <input value="AUTO-ASSIGNED" disabled style={{ background: "var(--gray-bg)" }} />
          </div>
          <div className="field">
            <label>Town</label>
            <select className="sel">{["Data Ganj Bakhsh","Ravi","Shalimar","Wagha","Aziz Bhatti","Gulberg","Allama Iqbal","Samanabad","Cantonment","Model Town","Nishtar"].map((t) => <option key={t}>{t}</option>)}</select>
          </div>
          <div className="field full">
            <label>Location / street</label>
            <input placeholder="Main Boulevard, Gulberg III" />
          </div>
          <div className="field full">
            <label>Remarks</label>
            <input placeholder="commissioned 2024, 8&quot; line" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
