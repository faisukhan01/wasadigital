import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { PageHead } from "@/components/ui/card";
import { GisMap } from "./gis-map";

export const dynamic = "force-dynamic";

export default async function GisPage() {
  await requireRole("admin");
  const [wells, plants, valves, complaints, pipelines] = await Promise.all([
    db.tubeWell.findMany(),
    db.plant.findMany(),
    db.valve.findMany(),
    db.complaint.findMany({ where: { status: { in: ["Open", "Assigned", "In-Progress"] } }, take: 40 }),
    db.pipeline.findMany(),
  ]);

  return (
    <>
      <PageHead
        title="GIS Network Map"
        ctx="Pipelines, tube wells, filtration plants, valves and live complaints on one canvas — OpenStreetMap tiles, no API key."
      />
      <GisMap
        data={{
          wells: wells.map((w) => ({ id: w.id, town: w.town, locality: w.locality, status: w.status, flowRate: w.flowRate, pumpHours: w.pumpHours, energy: w.energy })),
          plants: plants.map((p) => ({ id: p.id, town: p.town, locality: p.locality, capacity: p.capacity, status: p.status })),
          valves: valves.map((v) => ({ id: v.id, town: v.town, street: v.street, type: v.type, size: v.size, status: v.status, lastOperatedISO: v.lastOperated.toISOString() })),
          complaints: complaints.map((c) => ({ id: c.id, category: c.category, locality: c.locality, town: c.town, severity: c.severity, status: c.status, slaDueISO: c.slaDue.toISOString() })),
          pipelines: pipelines.map((p) => ({ id: p.id, from: p.from, to: p.to, town: p.town, material: p.material, dia: p.dia, year: p.year, condition: p.condition, risk: p.risk })),
        }}
      />
    </>
  );
}
