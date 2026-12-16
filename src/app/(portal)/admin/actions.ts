"use server";

import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { revalidatePath } from "next/cache";

export async function assignComplaints(ids: string[], crewId: string): Promise<{ ok: boolean; count: number }> {
  await requireRole("admin");
  const crew = await db.crew.findUnique({ where: { id: crewId } });
  if (!crew || !ids.length) return { ok: false, count: 0 };
  const members = JSON.parse(crew.members) as string[];
  const nowD = new Date();
  let count = 0;
  for (const id of ids) {
    const complaint = await db.complaint.findUnique({ where: { id } });
    if (!complaint || !["Open", "Assigned", "In-Progress"].includes(complaint.status)) continue;
    await db.complaint.update({
      where: { id },
      data: { status: "Assigned", crew: crew.id, assignedTo: members[0] },
    });
    const existing = await db.workOrder.findUnique({ where: { complaintId: id } });
    if (!existing) {
      await db.workOrder.create({
        data: {
          id: `WO-2${String(600 + (await db.workOrder.count())).padStart(3, "0")}`,
          complaintId: id,
          title: `${complaint.category} — ${complaint.locality}`,
          crew: crew.id, assignee: members[0],
          priority: complaint.severity === "Critical" ? 1 : complaint.severity === "High" ? 2 : 3,
          status: "assigned",
          createdAt: nowD, slaDue: complaint.slaDue, town: complaint.town, address: complaint.address,
        },
      });
    }
    count++;
  }
  if (count) {
    await db.event.create({ data: { icon: "user-check", color: "var(--blue)", t: `${count} complaint${count > 1 ? "s" : ""} assigned to ${crew.id}`, sub: crew.zone, when: nowD } });
    await db.notification.create({ data: { role: "crew", t: `${count} new work order${count > 1 ? "s" : ""} assigned — crew ${crew.id}`, when: nowD, unread: true } });
  }
  revalidatePath("/admin");
  revalidatePath("/admin/complaints");
  revalidatePath("/admin/dispatch");
  revalidatePath("/crew");
  return { ok: true, count };
}

export async function updateComplaintStatus(id: string, status: "In-Progress" | "Resolved" | "Closed"): Promise<void> {
  await requireRole("admin");
  const nowD = new Date();
  const data = status === "Resolved" ? { status, resolvedAt: nowD, photo: true } : { status };
  await db.complaint.update({ where: { id }, data });
  await db.event.create({ data: { icon: status === "Resolved" ? "check-circle-2" : "activity", color: status === "Resolved" ? "var(--green)" : "var(--sky)", t: `Complaint ${id} ${status.toLowerCase()} by control room`, sub: "SDO action", when: nowD } });
  revalidatePath("/admin");
  revalidatePath("/admin/complaints");
}

export async function saveComplaintNote(id: string, notes: string): Promise<void> {
  await requireRole("admin");
  await db.complaint.update({ where: { id }, data: { notes } });
  revalidatePath("/admin/complaints");
}

export async function escalateComplaint(id: string): Promise<void> {
  await requireRole("admin");
  const complaint = await db.complaint.findUnique({ where: { id } });
  await db.notification.create({ data: { role: "admin", t: `Escalated to XEN: ${id} — ${complaint?.category ?? ""} (${complaint?.town ?? ""} Town)`, when: new Date(), unread: true } });
  await db.event.create({ data: { icon: "map-pin", color: "var(--danger)", t: `Complaint ${id} escalated to the XEN`, sub: `${complaint?.town ?? ""} Town formation`, when: new Date() } });
  revalidatePath("/admin/complaints");
}

export async function dispatchTanker(tankerId: string, dest: string): Promise<void> {
  await requireRole("admin");
  const tanker = await db.tanker.findUnique({ where: { id: tankerId } });
  if (!tanker) return;
  await db.tanker.update({ where: { id: tankerId }, data: { status: "In Transit", dest, tripsToday: { increment: 1 }, fillPct: Math.min(100, tanker.fillPct) } });
  await db.event.create({ data: { icon: "truck", color: "var(--orange)", t: `Tanker ${tanker.reg} dispatched`, sub: `${tanker.capacity} → ${dest} · driver ${tanker.driver}`, when: new Date() } });
  revalidatePath("/admin/fleet");
  revalidatePath("/admin/dispatch");
  revalidatePath("/admin");
}

export async function recordLabResult(formData: FormData): Promise<{ ecoli?: string }> {
  await requireRole("admin");
  const plantId = String(formData.get("plantId") ?? "");
  const tds = parseInt(String(formData.get("tds") ?? "0"), 10);
  const ph = parseFloat(String(formData.get("ph") ?? "7"));
  const cl = parseFloat(String(formData.get("cl") ?? "0.2"));
  const turb = parseFloat(String(formData.get("turb") ?? "1"));
  const ecoli = formData.get("ecoli") === "on";
  const plant = await db.plant.findUnique({ where: { id: plantId } });
  if (!plant) return {};
  const count = await db.waterTest.count();
  const id = `SD-${String(count + 1).padStart(4, "0")}`;
  const nowD = new Date();
  await db.waterTest.create({
    data: { id, plantId, town: plant.town, locality: plant.locality, sampledAt: nowD, analyst: "EMP-1013", result: ecoli ? "Fail" : "Pass", param: ecoli ? "E. coli" : null, tds, ph, cl, turb, ecoli },
  });
  if (ecoli) {
    const cCount = await db.complaint.count();
    const cid = `WSD-2026-${String(cCount + 1).padStart(4, "0")}`;
    const sampleCitizen = await db.citizen.findFirst({ where: { town: plant.town } });
    await db.complaint.create({
      data: {
        id: cid, category: "Contaminated Water", severity: "Critical", status: "Open",
        town: plant.town, locality: plant.locality, address: `Near ${plantId}, ${plant.locality}`,
        desc: `Auto-raised from lab sample ${id}: E. coli detected in treated supply. Boil-water advisory issued to citizens of ${plant.locality}.`,
        citizenId: sampleCitizen?.id ?? "c-demo", citizenName: sampleCitizen?.name ?? "Registered consumer",
        consumerNo: sampleCitizen?.consumerNo ?? "—",
        createdAt: nowD, slaDue: new Date(nowD.getTime() + 6 * 3600e3), breach: false, autoRaised: true,
      },
    });
    await db.notice.create({
      data: { id: `N-${String((await db.notice.count()) + 1).padStart(2, "0")}`, title: `Boil-water advisory — ${plant.locality}`, body: `Sample ${id} from ${plantId} tested positive for E. coli. Citizens are advised to boil drinking water until a clear resample.`, severity: "danger", when: nowD },
    });
    revalidatePath("/citizen");
    revalidatePath("/citizen/quality");
    return { ecoli: `Failing sample — complaint ${cid} raised and boil-water advisory published to ${plant.locality}.` };
  }
  revalidatePath("/admin/quality-lab");
  revalidatePath("/citizen/quality");
  return {};
}

export async function createNotice(formData: FormData): Promise<void> {
  await requireRole("admin");
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const severity = String(formData.get("severity") ?? "info");
  if (!title || !body) return;
  await db.notice.create({
    data: { id: `N-${String((await db.notice.count()) + 1).padStart(2, "0")}`, title, body, severity, when: new Date() },
  });
  revalidatePath("/admin/notices");
  revalidatePath("/citizen");
}

export async function runBillingCycle(town: string): Promise<{ bills: number; amount: number }> {
  await requireRole("admin");
  const citizens = await db.citizen.findMany({ where: { town } });
  const nowD = new Date();
  let amount = 0;
  for (const cz of citizens) {
    amount += 320 + Math.floor(Math.random() * 200);
  }
  await db.event.create({
    data: { icon: "file-plus-2", color: "var(--sky)", t: `Billing run generated — ${town}`, sub: `${citizens.length} bills · PKR ${(amount / 1e6).toFixed(2)}M billed`, when: nowD },
  });
  revalidatePath("/admin/billing");
  return { bills: citizens.length, amount };
}
