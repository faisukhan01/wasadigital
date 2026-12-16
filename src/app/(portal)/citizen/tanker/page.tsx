import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { fmtDate, fmtTime, TANKER_STEPS } from "@/lib/utils";
import { PageHead, Card, CardHead, Empty } from "@/components/ui/card";
import { StatusChip } from "@/components/ui/chips";
import { Icon } from "@/components/ui/icon";
import { BookTankerButton } from "./book-button";

export const dynamic = "force-dynamic";

export default async function TankerPage() {
  const session = await requireRole("citizen");
  const reqs = await db.tankerRequest.findMany({ where: { citizenId: session.id }, orderBy: { requestedAt: "desc" } });

  return (
    <>
      <PageHead
        title="Tanker Service"
        ctx="For localities with low supply hours — the control room approves, assigns a driver and registration, and you track delivery."
        actions={<BookTankerButton />}
      />
      <Card>
        <CardHead title="My tanker requests" right={<span className="chip chip-neutral num">{reqs.length} total</span>} />
        <div className="card-body">
          {reqs.length ? reqs.map((t) => {
            const idx = TANKER_STEPS.indexOf(t.status);
            return (
              <div key={t.id} style={{ padding: "16px 0", borderBottom: "1px dashed var(--line)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                  <div><span className="id-mono">{t.id}</span> · {t.capacity} · for {fmtDate(t.date)}</div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {t.status === "Rejected"
                      ? <span className="chip chip-breach"><span className="dot" />Rejected</span>
                      : <StatusChip status={t.status === "Requested" ? "Open" : t.status === "Approved" || t.status === "Assigned" ? "Assigned" : "In-Progress"} />}
                    <span style={{ fontSize: 12, color: "var(--muted)" }}>requested {fmtDate(t.requestedAt)}</span>
                  </div>
                </div>
                {t.status !== "Rejected" ? (
                  <>
                    <div className="tracker" style={{ marginTop: 14 }}>
                      {TANKER_STEPS.map((s, i) => (
                        <div key={s} className={`tstep ${i < idx ? "done" : i === idx ? "cur" : ""}`}>
                          <div className="bubble">{i + 1}</div><div className="tl">{s}</div>
                        </div>
                      ))}
                    </div>
                    {t.tankerReg && idx >= 2 ? (
                      <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 10 }}>
                        Tanker <b className="id-mono">{t.tankerReg}</b> · {t.capacity}
                      </div>
                    ) : null}
                    {t.status === "In Transit" ? (
                      <>
                        <div className="progressbar" style={{ marginTop: 12 }}><i style={{ width: "68%" }} /></div>
                        <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 5 }}>
                          En route to {t.locality} — arriving by {fmtTime(t.date)}
                        </div>
                      </>
                    ) : null}
                  </>
                ) : (
                  <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 8 }}>
                    Capacity unavailable that day — the control room suggested the next morning slot.
                  </div>
                )}
              </div>
            );
          }) : (
            <Empty icon="truck" title="No tanker requests yet" body="Book one when supply falls short for your street." />
          )}
        </div>
      </Card>
      <span className="hidden"><Icon name="truck" /></span>
    </>
  );
}
