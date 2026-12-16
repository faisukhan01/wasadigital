import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { PageHead, Card, CardHead } from "@/components/ui/card";
import { Prefs } from "./prefs";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await requireRole("citizen");
  const cz = await db.citizen.findUnique({ where: { id: session.id } });
  if (!cz) return null;
  const sdo = await db.employee.findFirst({ where: { designation: "SDO", town: cz.town } });

  return (
    <>
      <PageHead title="Connection Profile" ctx="Your registered connection with the agency — as held in the billing and complaint records." />
      <div className="grid g2" style={{ maxWidth: 980 }}>
        <Card>
          <CardHead title="Connection details" right={<span className="chip chip-navy">{cz.connType}</span>} />
          <div className="card-body">
            <div className="kv">
              <div className="k">Consumer no</div><div className="v id-mono">{cz.consumerNo}</div>
              <div className="k">Meter no</div><div className="v id-mono">{cz.meterNo}</div>
              <div className="k">Plot size</div><div className="v">{cz.plotSize}</div>
              <div className="k">Connection type</div><div className="v">{cz.connType}</div>
              <div className="k">Registered</div><div className="v">{cz.joined}</div>
              <div className="k">Town</div><div className="v">{cz.town} Town · SDO {sdo?.name ?? "—"}</div>
            </div>
          </div>
        </Card>
        <div>
          <Card>
            <CardHead title="Household & contact" />
            <div className="card-body">
              <div className="kv">
                <div className="k">Name</div><div className="v">{cz.name}</div>
                <div className="k">CNIC</div><div className="v id-mono">{cz.cnic}</div>
                <div className="k">Mobile</div><div className="v id-mono">{cz.mobile}</div>
                <div className="k">Address</div><div className="v">{cz.address}</div>
                <div className="k">Household size</div><div className="v num">{cz.household} persons</div>
              </div>
            </div>
          </Card>
          <Card className="!mt-[18px]">
            <CardHead title="Notification preferences" />
            <Prefs />
          </Card>
        </div>
      </div>
    </>
  );
}
