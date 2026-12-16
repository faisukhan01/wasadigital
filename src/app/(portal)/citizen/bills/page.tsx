import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { fmtRs, PLOT_SIZES } from "@/lib/utils";
import { PageHead, Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/button";
import { BillsTable, type BillRowData } from "./bills-table";

export const dynamic = "force-dynamic";

export default async function BillsPage() {
  const session = await requireRole("citizen");
  const bills = await db.bill.findMany({
    where: { citizenId: session.id },
    orderBy: { issued: "desc" },
    include: { payments: true },
  });
  const due = bills.find((b) => ["Overdue", "Pending"].includes(b.status));

  const rows: BillRowData[] = bills.map((b) => ({
    id: b.id, issuedISO: b.issued.toISOString(), dueISO: b.due.toISOString(),
    amount: b.amount, arrears: b.arrears, units: b.units, reading: b.reading,
    status: b.status, archive: b.monthsAgo >= 1,
    payment: b.payments[0] ? { method: b.payments[0].method, txn: b.payments[0].txn, paidOnISO: b.payments[0].paidOn.toISOString(), id: b.payments[0].id } : null,
  }));

  return (
    <>
      <PageHead
        title="Bills & Payments"
        ctx="Monthly billing run by plot-size tariff, with payments via JazzCash, EasyPaisa, card or challan."
        actions={due ? <LinkButton href={`/citizen/bills/${due.id}/pay`} variant="green" icon="credit-card">Pay {fmtRs(due.amount)}</LinkButton> : undefined}
      />
      <Card>
        <BillsTable rows={rows} />
        <div className="card-body" style={{ borderTop: "1px solid var(--line)" }}>
          <h3 style={{ fontSize: 14, marginBottom: 12 }}>Tariff by plot size — current circular</h3>
          <div className="grid" style={{ gridTemplateColumns: "repeat(7,1fr)", gap: 10 }}>
            {PLOT_SIZES.map(([s, v]) => (
              <div key={s} style={{ border: "1px solid var(--line)", borderRadius: 9, padding: "10px 12px", textAlign: "center" }}>
                <div style={{ fontSize: 11.5, color: "var(--muted)", fontWeight: 600 }}>{s}</div>
                <div className="num" style={{ fontFamily: "var(--font-mono)", fontWeight: 700, marginTop: 3 }}>{fmtRs(v)}</div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </>
  );
}
