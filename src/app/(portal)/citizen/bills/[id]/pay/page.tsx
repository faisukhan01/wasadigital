import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { PageHead } from "@/components/ui/card";
import { PayFlow } from "./pay-flow";

export const dynamic = "force-dynamic";

export default async function PayBillPage({ params }: { params: { id: string } }) {
  const session = await requireRole("citizen");
  const bill = await db.bill.findUnique({ where: { id: params.id } });
  if (!bill || bill.citizenId !== session.id) notFound();
  const cz = await db.citizen.findUnique({ where: { id: session.id } });
  if (!cz) return null;

  return (
    <>
      <PageHead title="Pay Bill" ctx={`${bill.id} · consumer ${cz.consumerNo} · due ${bill.due.toLocaleDateString("en-GB")}`} />
      <PayFlow
        bill={{
          id: bill.id, amount: bill.amount, arrears: bill.arrears, units: bill.units,
          reading: bill.reading, status: bill.status, dueISO: bill.due.toISOString(),
        }}
        citizen={{ name: cz.name, consumerNo: cz.consumerNo, meterNo: cz.meterNo, plotSize: cz.plotSize, connType: cz.connType, mobile: cz.mobile }}
      />
    </>
  );
}
