"use server";

import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { revalidatePath } from "next/cache";

export async function advanceJob(workOrderId: string): Promise<void> {
  const session = await requireRole("crew");
  const wo = await db.workOrder.findUnique({ where: { id: workOrderId } });
  if (!wo || wo.assignee !== session.id) return;
  const next = wo.status === "assigned" ? "en-route" : wo.status === "en-route" ? "on-site" : wo.status;
  if (next === wo.status) return;
  await db.workOrder.update({ where: { id: wo.id }, data: { status: next } });
  const complaint = await db.complaint.findUnique({ where: { id: wo.complaintId } });
  if (complaint && complaint.status === "Assigned" && next !== "assigned") {
    await db.complaint.update({ where: { id: complaint.id }, data: { status: "In-Progress" } });
  }
  await db.event.create({
    data: { icon: "wrench", color: "var(--orange)", t: `Work order ${wo.id} updated`, sub: `${wo.title} · ${next.replace("-", " ")}`, when: new Date() },
  });
  revalidatePath("/crew");
  revalidatePath(`/crew/jobs/${wo.id}`);
  revalidatePath("/admin");
}

export async function resolveJob(workOrderId: string, formData: FormData): Promise<void> {
  const session = await requireRole("crew");
  const wo = await db.workOrder.findUnique({ where: { id: workOrderId } });
  if (!wo || wo.assignee !== session.id) return;

  const photoDone = formData.get("photo") === "1";
  const remarks = String(formData.get("remarks") ?? "").trim();
  const materials = formData.getAll("materials").map(String);
  if (!photoDone) return;

  const nowD = new Date();
  await db.$transaction([
    db.workOrder.update({
      where: { id: wo.id },
      data: { status: "resolved", remarks, materials: JSON.stringify(materials), resolvedAt: nowD },
    }),
    db.complaint.update({
      where: { id: wo.complaintId },
      data: { status: "Resolved", resolvedAt: nowD, photo: true, notes: remarks || "Resolved by crew with photo evidence." },
    }),
    db.event.create({
      data: { icon: "check-circle-2", color: "var(--green)", t: `Work order ${wo.id} resolved`, sub: `${wo.title} · crew ${wo.crew}`, when: nowD },
    }),
    db.notification.create({
      data: { role: "admin", t: `${wo.id} resolved by ${session.name} — ${wo.title}`, when: nowD, unread: true },
    }),
  ]);
  revalidatePath("/crew");
  revalidatePath("/crew/jobs/" + wo.id);
  revalidatePath("/admin");
  revalidatePath("/admin/complaints");
}

export async function submitReading(citizenId: string, reading: number): Promise<{ ok: boolean; anomaly?: string }> {
  const session = await requireRole("crew");
  const cz = await db.citizen.findUnique({ where: { id: citizenId } });
  if (!cz || !Number.isFinite(reading) || reading <= 0) return { ok: false };

  const last = await db.meterReading.findFirst({ where: { citizenId }, orderBy: { enteredAt: "desc" } });
  const units = last ? reading - last.reading : Math.round(reading * 0.02);
  const anomaly = units > 60 ? "Sudden spike" : null;
  const count = await db.meterReading.count();
  const monthLabel = new Date().toLocaleDateString("en-GB", { month: "short", year: "numeric" });

  await db.meterReading.create({
    data: {
      id: `MR-${String(count + 1).padStart(4, "0")}`,
      citizenId, consumerNo: cz.consumerNo, month: monthLabel,
      reading, units: Math.max(units, 0), enteredBy: session.id,
      enteredAt: new Date(), anomaly,
    },
  });
  if (anomaly) {
    await db.notification.create({ data: { role: "admin", t: `Anomaly flagged: reading for ${cz.consumerNo} (${units} units since last)`, when: new Date(), unread: true } });
  }
  revalidatePath("/crew/readings");
  revalidatePath("/admin/billing");
  return { ok: true, anomaly: anomaly ?? undefined };
}

export async function requestMaterial(formData: FormData): Promise<void> {
  const session = await requireRole("crew");
  const item = String(formData.get("item") ?? "");
  const qty = parseInt(String(formData.get("qty") ?? "1"), 10) || 1;
  const needBy = String(formData.get("needBy") ?? "");
  const purpose = String(formData.get("purpose") ?? "").trim();
  if (!item) return;
  const count = await db.materialRequest.count();
  await db.materialRequest.create({
    data: {
      id: `MRQ-${String(count + 212).padStart(3, "0")}`,
      item, qty,
      needBy: needBy ? new Date(needBy) : new Date(Date.now() + 86400e3),
      purpose, by: session.name, status: "Pending",
    },
  });
  revalidatePath("/crew/inventory");
}
