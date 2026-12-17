import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { fmtRs, fmtDate, rel, fmtDT } from "@/lib/utils";
import { PageHead, Card, CardHead, Empty, Kpi } from "@/components/ui/card";
import { StatusChip, SlaChip } from "@/components/ui/chips";
import { LinkButton } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { T } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function CitizenHome() {
  const session = await requireRole("citizen");
  const cz = await db.citizen.findUnique({ where: { id: session.id } });
  if (!cz) return null;

  const [myComplaints, myBills, myTownNotices, townWell, latestTest, activeTanker] = await Promise.all([
    db.complaint.findMany({ where: { citizenId: cz.id }, orderBy: { createdAt: "desc" } }),
    db.bill.findMany({ where: { citizenId: cz.id }, orderBy: { issued: "desc" } }),
    db.notice.findMany({ orderBy: { when: "desc" }, take: 3 }),
    db.tubeWell.findFirst({ where: { town: cz.town } }),
    db.waterTest.findFirst({ where: { town: cz.town }, orderBy: { sampledAt: "desc" } }),
    db.tankerRequest.findFirst({ where: { citizenId: cz.id, status: { in: ["Requested", "Approved", "Assigned", "In Transit"] } }, orderBy: { requestedAt: "desc" } }),
  ]);

  const active = myComplaints.filter((c) => ["Open", "Assigned", "In-Progress"].includes(c.status));
  const outstanding = myBills.filter((b) => ["Overdue", "Pending"].includes(b.status));
  const dueBill = outstanding.find((b) => b.status === "Overdue") ?? outstanding[0];

  return (
    <>
      <PageHead
        title={<><T k="ci.title" />, {cz.name.split(" ").slice(0, 2).join(" ")}</>}
        ctx={`${cz.consumerNo} · ${cz.locality}, ${cz.town} Town · supply hours ${townWell?.supplyHrs ?? 8}h/day`}
        actions={
          <>
            <LinkButton href="/citizen/complaints/new" icon="file-plus-2"><T k="ci.lodge" /></LinkButton>
            <LinkButton href="/citizen/tanker" variant="ghost" icon="truck"><T k="nav.citizen.tanker" /></LinkButton>
          </>
        }
      />

      <div className="kpi-strip" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
        <Kpi label={<T k="ci.kpi.open" />} icon="inbox" value={active.length} delta={active.some((c) => c.status === "In-Progress") ? "crew on site" : active.length ? "in the queue" : "all clear"} direction={active.length ? "flat" : "up"} accent="var(--brand)" />
        <Kpi label={<T k="ci.kpi.bills" />} icon="receipt" value={outstanding.length} delta={dueBill ? `${fmtRs(dueBill.amount)} due ${fmtDate(dueBill.due)}` : "account clear"} direction={outstanding.length ? "down" : "up"} accent={outstanding.length ? "var(--orange)" : "var(--green)"} />
        <Kpi label={<T k="ci.kpi.tanker" />} icon="truck" value={activeTanker ? 1 : 0} delta={activeTanker ? activeTanker.status.toLowerCase() : "no active booking"} direction="flat" accent="var(--sky)" />
        <Kpi label={<T k="ci.kpi.sla" />} icon="timer" value={`${myComplaints.length ? Math.round(((myComplaints.length - active.length) / myComplaints.length) * 100) : 100}%`} delta={`${myComplaints.length - active.length}/${myComplaints.length} closed in SLA`} direction="up" accent="var(--green)" />
      </div>

      <div className="grid g-23" style={{ marginBottom: 18 }}>
        <Card>
          <CardHead
            title={<T k="ci.kpi.bills" />}
            sub={dueBill ? `Due ${fmtDate(dueBill.due)}` : undefined}
            right={dueBill ? <span className={`chip ${dueBill.status === "Overdue" ? "chip-breach" : "chip-warn"}`}>{dueBill.status === "Overdue" ? "Overdue" : "Pending"}</span> : <span className="chip chip-resolved">Clear</span>}
          />
          <div className="card-body">
            {dueBill ? (
              <>
                <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
                  <span className="num" style={{ fontFamily: "var(--font-display)", fontSize: 36, fontWeight: 700, color: "var(--navy)", letterSpacing: "-.02em" }}>{fmtRs(dueBill.amount)}</span>
                </div>
                <div className="kv" style={{ margin: "12px 0 16px" }}>
                  <div className="k">Bill number</div><div className="v id-mono">{dueBill.id}</div>
                  <div className="k">Billed units</div><div className="v num">{dueBill.units} units · reading {dueBill.reading}</div>
                  <div className="k">Arrears carried</div><div className="v num">{fmtRs(dueBill.arrears)}</div>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <LinkButton href={`/citizen/bills/${dueBill.id}/pay`} variant="green" icon="credit-card">Pay {fmtRs(dueBill.amount)}</LinkButton>
                  <LinkButton href="/citizen/bills" variant="ghost" icon="receipt">All bills</LinkButton>
                </div>
              </>
            ) : (
              <Empty icon="circle-dollar-sign" title="No outstanding bill" body="Your account is clear — the next billing run issues at month start." />
            )}
          </div>
        </Card>

        <Card>
          <CardHead title={<T k="ci.recent" />} right={<span className="chip chip-neutral num">{active.length} open</span>} />
          <div className="card-body" style={{ paddingTop: 6 }}>
            {active.length ? (
              <>
                <ul className="timeline">
                  {active.slice(0, 3).map((c) => (
                    <li key={c.id} className={c.status === "In-Progress" ? "cur" : ""}>
                      <span className="tdot"><Icon name="wrench" className="!w-[9px] !h-[9px]" /></span>
                      <div className="tt">{c.category} · <span className="id-mono">{c.id}</span></div>
                      <div className="ts">{c.desc} <span style={{ whiteSpace: "nowrap" }}>· {rel(c.createdAt)}</span></div>
                      <div style={{ marginTop: 7, display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <StatusChip status={c.status} /><SlaChip complaint={c} />
                      </div>
                    </li>
                  ))}
                </ul>
                <LinkButton href="/citizen/complaints" variant="ghost" size="sm" icon="arrow-right"><T k="nav.citizen.complaints" /></LinkButton>
              </>
            ) : (
              <Empty icon="inbox" title="No active complaints" body="Nothing pending on your connection — lodge one below if a fault appears.">
                <LinkButton href="/citizen/complaints/new" variant="blue" size="sm"><T k="ci.lodge" /></LinkButton>
              </Empty>
            )}
          </div>
        </Card>
      </div>

      <div className="grid g-23">
        <Card>
          <CardHead
            title={<><T k="ci.notices" /> — {cz.town} Town</>}
            sub={<T k="ci.noticesSub" />}
            right={<span className="chip chip-neutral">updated {rel(myTownNotices[0]?.when ?? new Date())}</span>}
          />
          <div className="card-body" style={{ paddingTop: 4 }}>
            {myTownNotices.map((n) => (
              <div className="notice-item" key={n.id}>
                <span className="nico" style={{ background: n.severity === "danger" ? "var(--danger-bg)" : n.severity === "warn" ? "var(--warn-bg)" : "var(--sky-bg)", color: n.severity === "danger" ? "var(--danger)" : n.severity === "warn" ? "#9A6A14" : "var(--blue)" }}>
                  <Icon name={n.severity === "danger" ? "alert-triangle" : n.severity === "warn" ? "clock-8" : "megaphone"} />
                </span>
                <div style={{ flex: 1 }}>
                  <h4>{n.title}</h4>
                  <p>{n.body.slice(0, 130)}…</p>
                </div>
                <span className="when">{rel(n.when)}</span>
              </div>
            ))}
          </div>
        </Card>

        <div>
          <Card>
            <CardHead title={<T k="ci.quality" />} sub={<T k="ci.qualitySub" />} />
            <div className="card-body">
              {latestTest ? (
                <>
                  <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 12 }}>
                    <span className={`chip ${latestTest.ecoli ? "chip-breach" : "chip-resolved"}`}><span className="dot" />{latestTest.ecoli ? "E. coli detected" : "E. coli absent"}</span>
                    <span className="mono" style={{ fontSize: 11, color: "var(--muted)" }}>{fmtDate(latestTest.sampledAt)}</span>
                  </div>
                  {[["TDS", `${latestTest.tds} mg/L`, 58], ["Chlorine", `${latestTest.cl} mg/L`, 52], ["pH", `${latestTest.ph}`, 72]].map(([l, v, w]) => (
                    <div key={l as string} style={{ display: "grid", gridTemplateColumns: "64px 1fr 76px", gap: 10, alignItems: "center", marginBottom: 10 }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: "#42536B" }}>{l as string}</span>
                      <span className="progressbar"><i style={{ width: `${w as number}%` }} /></span>
                      <span className="mono num" style={{ fontSize: 11.5, color: "var(--muted)", textAlign: "right" }}>{v as string}</span>
                    </div>
                  ))}
                  <LinkButton href="/citizen/quality" variant="ghost" size="sm" icon="arrow-right">Full lab results</LinkButton>
                </>
              ) : (
                <p style={{ fontSize: 12.5, color: "var(--muted)" }}>Next sample for your locality is scheduled this week.</p>
              )}
            </div>
          </Card>
          <Card className="!mt-[18px]">
            <CardHead title={<T k="ci.kpi.tanker" />} />
            <div className="card-body" style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.6 }}>
              {activeTanker ? (
                <>
                  <span className="chip chip-progress" style={{ marginBottom: 8 }}><span className="dot" />{activeTanker.status}</span>
                  <div style={{ marginTop: 8 }}>{activeTanker.capacity} · expected <b style={{ color: "var(--navy)" }}>{fmtDT(activeTanker.date)}</b></div>
                </>
              ) : "No active tanker booking — book one when supply falls short."}
              <div style={{ marginTop: 12 }}>
                <LinkButton href="/citizen/tanker" variant="ghost" size="sm" icon="truck"><T k="nav.citizen.tanker" /></LinkButton>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
