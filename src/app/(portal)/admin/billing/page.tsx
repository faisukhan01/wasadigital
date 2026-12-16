import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { fmtRs, fmtPKR, fmtDate, PLOT_SIZES, TOWNS } from "@/lib/utils";
import { PageHead, Card, CardHead, Kpi } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { BillingActions } from "./billing-actions";

export const dynamic = "force-dynamic";

export default async function BillingPage() {
  await requireRole("admin");
  const bills = await db.bill.findMany({ include: { citizen: true } });

  const byTown = TOWNS.map((t) => {
    const bs = bills.filter((b) => b.citizen.town === t);
    const billed = bs.reduce((s, b) => s + b.amount, 0);
    const paid = bs.filter((b) => b.status === "Paid").reduce((s, b) => s + b.amount, 0);
    return { t, n: bs.length, billed, paid, rate: billed ? Math.round((paid / billed) * 100) : 0 };
  }).sort((a, b) => b.billed - a.billed);

  const totalBilled = byTown.reduce((s, b) => s + b.billed, 0);
  const totalPaid = byTown.reduce((s, b) => s + b.paid, 0);
  const defaulters = bills.filter((b) => b.status === "Overdue").slice(0, 8);

  return (
    <>
      <PageHead
        title="Billing & Revenue"
        ctx="Monthly tariff runs by town, collection rate and the defaulter list."
        actions={<BillingActions towns={[...TOWNS]} />}
      />
      <div className="kpi-strip" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
        <Kpi label="Billed this cycle" value={fmtPKR(totalBilled)} delta={<span className="inline-flex items-center gap-1"><Icon name="receipt" className="!w-3 !h-3" /> {bills.length} bills</span>} direction="flat" accent="var(--navy)" />
        <Kpi label="Collected" value={fmtPKR(totalPaid)} delta={<span className="inline-flex items-center gap-1"><Icon name="trending-up" className="!w-3 !h-3" /> +2.1% MoM</span>} direction="up" accent="var(--green)" />
        <Kpi label="Overdue" value={bills.filter((b) => b.status === "Overdue").length} delta={<span className="inline-flex items-center gap-1"><Icon name="alert-triangle" className="!w-3 !h-3" /> defaulter list below</span>} direction="down" accent="var(--danger)" />
        <Kpi label="Next run" value={<span style={{ fontSize: 17 }}>01-Jan-2027</span>} delta={<span className="inline-flex items-center gap-1"><Icon name="calendar-clock" className="!w-3 !h-3" /> tariff circular attached</span>} direction="flat" accent="var(--blue)" />
      </div>
      <div className="grid g-23" style={{ marginBottom: 18 }}>
        <Card>
          <CardHead title="Collection by town" right={<span className="chip chip-neutral">this cycle</span>} />
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Town</th><th className="num">Bills</th><th className="num">Billed</th><th className="num">Collected</th><th className="num">Rate</th></tr></thead>
              <tbody>
                {byTown.map((b) => (
                  <tr key={b.t}>
                    <td>{b.t}</td>
                    <td className="num">{b.n}</td>
                    <td className="num">{fmtRs(b.billed)}</td>
                    <td className="num">{fmtRs(b.paid)}</td>
                    <td className="num">
                      <span className={`chip ${b.rate > 80 ? "chip-resolved" : b.rate > 60 ? "chip-warn" : "chip-breach"}`}>{b.rate}%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <div>
          <Card>
            <CardHead title="Defaulter list" right={<span className="chip chip-breach num">{bills.filter((b) => b.status === "Overdue").length} overdue</span>} />
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Consumer</th><th>Bill</th><th className="num">Amount</th><th>Due</th></tr></thead>
                <tbody>
                  {defaulters.map((b) => (
                    <tr key={b.id}>
                      <td>{b.citizen.name}<div className="cell-sub id-mono">{b.consumerNo}</div></td>
                      <td><span className="id-mono">{b.id}</span></td>
                      <td className="num"><b>{fmtRs(b.amount)}</b></td>
                      <td>{fmtDate(b.due)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <Card className="!mt-[18px]">
            <CardHead title="Tariff config" />
            <div className="card-body" style={{ paddingTop: 6 }}>
              {PLOT_SIZES.map(([s, v]) => (
                <div className="tariff-row" key={s}>
                  <span className="tr-k">{s}</span>
                  <span className="tr-v num">{fmtRs(v)} / month</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
