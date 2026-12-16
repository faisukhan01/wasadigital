import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { PageHead } from "@/components/ui/card";
import { ReadingsFinder, type ConsumerHit } from "./finder";

export const dynamic = "force-dynamic";

export default async function ReadingsPage() {
  await requireRole("crew");
  const consumers = await db.citizen.findMany({ take: 60, orderBy: { id: "asc" } });
  const readings = await db.meterReading.findMany({ orderBy: { enteredAt: "desc" }, take: 200 });
  const lastByCitizen = new Map<string, number>();
  for (const r of readings) {
    if (!lastByCitizen.has(r.citizenId)) lastByCitizen.set(r.citizenId, r.reading);
  }
  const hits: ConsumerHit[] = consumers.map((c) => ({
    id: c.id, name: c.name, consumerNo: c.consumerNo, cnic: c.cnic, locality: c.locality,
    meterNo: c.meterNo, lastReading: lastByCitizen.get(c.id) ?? null,
  }));

  return (
    <>
      <PageHead title="Meter Reading Entry" ctx="Search the consumer, record the reading — anomalies flag automatically against the household's history." />
      <div style={{ maxWidth: 620 }}>
        <ReadingsFinder consumers={hits} />
      </div>
    </>
  );
}
