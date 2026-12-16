import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { fmtISO, rel } from "@/lib/utils";
import { PageHead, Card, CardHead, Empty } from "@/components/ui/card";
import { StatusChip } from "@/components/ui/chips";
import { Icon } from "@/components/ui/icon";
import { MaterialRequestForm } from "./request-form";

export const dynamic = "force-dynamic";

const STOCK = [
  { name: 'PVC pipe 2" x 6ft', qty: 84, icon: "waves" },
  { name: 'PVC pipe 4" x 6ft', qty: 32, icon: "waves" },
  { name: "Valve washer set", qty: 57, icon: "wrench" },
  { name: "Pipe joint sealant", qty: 23, icon: "droplets" },
  { name: "HTH chlorine 25kg", qty: 9, icon: "flask-conical" },
  { name: 'Water meter 5/8"', qty: 4, icon: "gauge" },
];

export default async function InventoryPage() {
  await requireRole("crew");
  const requests = await db.materialRequest.findMany({ orderBy: { createdAt: "desc" }, take: 10 });

  return (
    <>
      <PageHead title="Materials & Store" ctx="Stock at store-02 (Gulberg) and your crew's outstanding requests." />
      <div className="grid g2">
        <Card>
          <CardHead title="Store stock" right={<span className="chip chip-neutral">store-02 · Gulberg</span>} />
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Item</th><th className="num">In stock</th><th>Status</th></tr></thead>
              <tbody>
                {STOCK.map((s) => (
                  <tr key={s.name}>
                    <td><div className="cell-main" style={{ display: "flex", gap: 9, alignItems: "center" }}><Icon name={s.icon} /> {s.name}</div></td>
                    <td className="num"><b>{s.qty}</b></td>
                    <td>
                      {s.qty < 10
                        ? <span className="chip chip-breach"><span className="dot" />Low — reorder</span>
                        : s.qty < 30
                          ? <span className="chip chip-warn"><span className="dot" />Running low</span>
                          : <span className="chip chip-resolved"><span className="dot" />Adequate</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <CardHead title="Material requests" right={<MaterialRequestForm stock={STOCK.map((s) => s.name)} />} />
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Request</th><th>By</th><th>Items</th><th>Status</th><th>When</th></tr></thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td><span className="id-mono">{r.id}</span></td>
                    <td>{r.by}</td>
                    <td>{r.item} ×{r.qty}</td>
                    <td><StatusChip status={r.status === "Issued" ? "Resolved" : r.status === "Approved" ? "Assigned" : "Open"} /></td>
                    <td>{rel(r.createdAt)}</td>
                  </tr>
                ))}
                {!requests.length && (
                  <tr><td colSpan={5}><Empty icon="package" title="No open requests" body="Request materials against a work order when the job needs stock." /></td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
      <span className="hidden">{fmtISO(new Date())}</span>
    </>
  );
}
