import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { fmtRs, fmtDate, rel, fmtDT } from "@/lib/utils";
import { PageHead, Card, CardHead, Empty } from "@/components/ui/card";
import { StatusChip, SlaChip } from "@/components/ui/chips";
import { LinkButton } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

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
        title={`Assalam-o-Alaikum, ${cz.name.split(" ").slice(0, 2).join(" ")}`}
        ctx={`${cz.consumerNo} · ${cz.locality}, ${cz.town} Town · supply hours ${townWell?.supplyHrs ?? 8}h/day`}
        actions={
          <>
            <LinkButton href="/citizen/complaints/new" icon="file-plus-2">Lodge Complaint</LinkButton>
            <LinkButton href="/citizen/tanker" variant="ghost" icon="truck">Book Tanker</LinkButton>
          </>
        }
      />

      <div className="grid g-32" style={{ marginBottom: 18 }}>
        <Card>
          <CardHead
            title="Outstanding bill"
            sub={dueBill ? `Due ${fmtDate(dueBill.due)}` : undefined}
            right={dueBill ? <StatusChip status={dueBill.status === "Overdue" ? "Open" : "Assigned"} /> : null}
          />
          <div className="card-body">
            {dueBill ? (
              <>
                <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
                  <span className="num" style={{ fontFamily: "var(--font-display)", fontSize: 34, fontWeight: 800, color: "var(--navy)" }}>{fmtRs(dueBill.amount)}</span>
                  <span className={`chip ${dueBill.status === "Overdue" ? "chip-breach" : "chip-warn"}`}>{dueBill.status === "Overdue" ? "Overdue" : "Pending"}</span>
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

        <div>
          <Card>
            <CardHead title="Active complaints" right={<span className="chip chip-neutral num">{active.length} open</span>} />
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
                  <LinkButton href="/citizen/complaints" variant="ghost" size="sm" icon="arrow-right">View all complaints</LinkButton>
                </>
              ) : (
                <Empty icon="inbox" title="No active complaints" body="Nothing pending on your connection — lodge one below if a fault appears.">
                  <LinkButton href="/citizen/complaints/new" variant="blue" size="sm">Lodge Complaint</LinkButton>
                </Empty>
              )}
            </div>
          </Card>
          <Card className="!mt-[18px]">
            <CardHead title={`Notice board — ${cz.town} Town`} right={<span className="chip chip-neutral">updated {rel(myTownNotices[0]?.when ?? new Date())}</span>} />
            <div className="card-body" style={{ paddingTop: 4 }}>
              {myTownNotices.map((n) => (
                <div className="notice-item" key={n.id}>
                  <span className="nico" style={{ background: n.severity === "danger" ? "var(--danger-bg)" : n.severity === "warn" ? "var(--warn-bg)" : "var(--sky-bg)", color: n.severity === "danger" ? "var(--danger)" : n.severity === "warn" ? "#9A6A14" : "var(--blue)" }}>
                    <Icon name={n.severity === "danger" ? "alert-triangle" : n.severity === "warn" ? "clock-8" : "megaphone"} />
                  </span>
                  <div style={{ flex: 1 }}>
                    <h4>{n.title}</h4>
                    <p>{n.body.slice(0, 110)}…</p>
                  </div>
                  <span className="when">{rel(n.when)}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <div className="grid g3">
        <Card>
          <div className="card-body" style={{ textAlign: "center", padding: 20 }}>
            <div className="service-icon" style={{ margin: "0 auto 12px", background: "var(--blue-bg)" }}><Icon name="droplets" /></div>
            <h3 style={{ fontSize: 14.5 }}>Latest water quality — {cz.locality}</h3>
            <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 6 }}>
              {latestTest
                ? `TDS ${latestTest.tds} mg/L · residual chlorine ${latestTest.cl} mg/L · pH ${latestTest.ph} · E. coli ${latestTest.ecoli ? "detected" : "absent"} · ${fmtDate(latestTest.sampledAt)}`
                : "Next sample for your locality is scheduled this week."}
            </p>
            <LinkButton href="/citizen/quality" variant="ghost" size="sm">Full lab results</LinkButton>
          </div>
        </Card>
        <Card>
          <div className="card-body" style={{ textAlign: "center", padding: 20 }}>
            <div className="service-icon" style={{ margin: "0 auto 12px", background: "var(--green-bg)", color: "var(--green-2)" }}><Icon name="truck" /></div>
            <h3 style={{ fontSize: 14.5 }}>Tanker on the way</h3>
            <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 6 }}>
              {activeTanker
                ? `${activeTanker.capacity} · ${activeTanker.status.toLowerCase()} · expected ${fmtDT(activeTanker.date)}`
                : "No active tanker booking — book one when supply falls short."}
            </p>
            <LinkButton href="/citizen/tanker" variant="ghost" size="sm">Tanker service</LinkButton>
          </div>
        </Card>
        <Card>
          <div className="card-body" style={{ textAlign: "center", padding: 20 }}>
            <div className="service-icon" style={{ margin: "0 auto 12px", background: "var(--warn-bg)", color: "#9A6A14" }}><Icon name="download" /></div>
            <h3 style={{ fontSize: 14.5 }}>Documents</h3>
            <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 6 }}>Download your current bill or payment challan in the agency&apos;s format.</p>
            <LinkButton href="/citizen/bills" variant="ghost" size="sm">Bills &amp; receipts</LinkButton>
          </div>
        </Card>
      </div>
    </>
  );
}
