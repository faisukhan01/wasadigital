"use server";

import crypto from "node:crypto";
import { db } from "@/lib/db";
import { setSession, clearSession, type Session } from "@/lib/session";
import { redirect } from "next/navigation";
import { LOCALITY_TOWN } from "@/lib/utils";

const hash = (pw: string, salt: string) => crypto.createHash("sha256").update(salt + pw).digest("hex");

export type AuthState = { error?: string };

/** Sign in — citizens by CNIC or consumer number, staff by employee ID. */
export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const ident = String(formData.get("ident") ?? "").trim();
  const pw = String(formData.get("pw") ?? "");
  if (!ident) return { error: "Enter your CNIC, consumer number or employee ID." };
  if (!pw) return { error: "Enter your password." };

  const id = ident.toUpperCase();

  const citizen = await db.citizen.findFirst({
    where: { OR: [{ cnic: ident }, { cnic: id }, { consumerNo: id }] },
  });
  if (citizen) {
    if (hash(pw, citizen.passwordSalt) !== citizen.passwordHash) {
      return { error: "Incorrect password for this account. Demo passwords are listed under Demo access." };
    }
    const session: Session = { role: "citizen", id: citizen.id, name: citizen.name, sub: `Consumer ${citizen.consumerNo} · ${citizen.locality}` };
    await setSession(session);
    redirect("/citizen");
  }

  const employee = await db.employee.findUnique({ where: { id } });
  if (employee) {
    if (hash(pw, employee.passwordSalt) !== employee.passwordHash) {
      return { error: "Incorrect password for this account. Demo passwords are listed under Demo access." };
    }
    const session: Session = {
      role: employee.designation === "Line-man" || employee.designation === "Valve-man" || employee.designation === "Meter Reader" ? "crew" : "admin",
      id: employee.id,
      name: employee.name,
      sub: `${employee.designation} · ${employee.zone}`,
    };
    await setSession(session);
    redirect(`/${session.role}`);
  }

  return { error: "No account matches these credentials in the demonstration dataset — use one of the demo accounts below the form." };
}

export async function signOut(): Promise<void> {
  await clearSession();
  redirect("/");
}

export type RegisterState = { error?: string; field?: string };

/** Citizen registration — creates the household record against an existing connection. */
export async function registerCitizen(_prev: RegisterState, formData: FormData): Promise<RegisterState> {
  const cnic = String(formData.get("cnic") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const mobile = String(formData.get("mobile") ?? "").trim();
  const locality = String(formData.get("locality") ?? "").trim();
  const address = String(formData.get("addr") ?? "").trim();
  const pw = String(formData.get("pw") ?? "");

  if (!/^\d{5}-\d{7}-\d$/.test(cnic)) return { error: "Enter a valid 13-digit CNIC (35202-1234567-1).", field: "cnic" };
  if (name.length < 4) return { error: "Enter your full name.", field: "name" };
  if (!/^\+92 3\d{2}-\d{7}$/.test(mobile)) return { error: "Enter a valid +92 3XX-XXXXXXX mobile number.", field: "mobile" };
  if (address.length < 6) return { error: "Enter your house / street address.", field: "addr" };
  if (pw.length < 8) return { error: "Use a password of at least 8 characters.", field: "pw" };

  const exists = await db.citizen.findUnique({ where: { cnic } });
  if (exists) return { error: "This CNIC already holds a citizen account — sign in instead.", field: "cnic" };

  const count = await db.citizen.count();
  const id = `c-${String(count + 1).padStart(4, "0")}`;
  const salt = crypto.randomBytes(8).toString("hex");
  const citizen = await db.citizen.create({
    data: {
      id, name, cnic, mobile, locality,
      town: LOCALITY_TOWN[locality] ?? "Gulberg",
      address, consumerNo: `CN-9${String(count + 1).padStart(4, "0")}-${String(9000 + count)}`,
      meterNo: `MT-${90000 + count}`,
      plotSize: "5 Marla", connType: "Domestic", household: 4,
      joined: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      passwordHash: crypto.createHash("sha256").update(salt + pw).digest("hex"),
      passwordSalt: salt,
    },
  });

  // The connection itself is verified by the zonal SDO within three working days.
  await db.notification.create({ data: { role: "admin", t: `New citizen registration — ${name} (${locality}) awaits SDO verification`, when: new Date(), unread: true } });
  await setSession({ role: "citizen", id: citizen.id, name: citizen.name, sub: `Consumer ${citizen.consumerNo} · ${citizen.locality}` });
  redirect("/citizen");
}
