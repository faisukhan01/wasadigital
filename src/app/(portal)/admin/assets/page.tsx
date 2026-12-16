import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { PageHead } from "@/components/ui/card";
import { AssetBoard } from "./asset-board";

export const dynamic = "force-dynamic";

export default async function AssetsPage() {
  await requireRole("admin");
  const [wells, plants, pipelines, valves, tests] = await Promise.all([
    db.tubeWell.findMany(),
    db.plant.findMany(),
    db.pipeline.findMany(),
    db.valve.findMany(),
    db.waterTest.findMany({ orderBy: { sampledAt: "desc" } }),
  ]);

  return (
    <>
      <PageHead
        title="Asset Registry"
        ctx="Every registered asset with its condition and maintenance history — full CRUD from this screen."
      />
      <AssetBoard
        wells={wells.map((w) => ({ ...w, lastMaintISO: w.lastMaint.toISOString() }))}
        plants={plants.map((p) => ({ ...p, lastTestISO: p.lastTest.toISOString() }))}
        pipelines={pipelines.map((p) => ({ ...p }))}
        valves={valves.map((v) => ({ ...v, lastOperatedISO: v.lastOperated.toISOString() }))}
        tests={tests.slice(0, 120).map((t) => ({ id: t.id, plantId: t.plantId, result: t.result, tds: t.tds, ph: t.ph, cl: t.cl, sampledAtISO: t.sampledAt.toISOString() }))}
      />
    </>
  );
}
