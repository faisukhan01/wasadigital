import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type Role = "citizen" | "crew" | "admin";

export type Session = {
  role: Role;
  id: string; // citizen id or employee id
  name: string;
  sub: string;
};

const COOKIE = "wasa_session";
const secret = () => process.env.SESSION_SECRET ?? "wasa-digital-demo-secret";

function sign(payload: string): string {
  return crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function serializeSession(s: Session): string {
  const body = Buffer.from(JSON.stringify(s)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function parseSession(raw: string | undefined): Session | null {
  if (!raw) return null;
  const [body, sig] = raw.split(".");
  if (!body || !sig) return null;
  if (sign(body) !== sig) return null;
  try {
    const s = JSON.parse(Buffer.from(body, "base64url").toString()) as Session;
    if (!["citizen", "crew", "admin"].includes(s.role)) return null;
    return s;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  return parseSession(store.get(COOKIE)?.value);
}

export async function setSession(s: Session): Promise<void> {
  const store = await cookies();
  store.set(COOKIE, serializeSession(s), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8, // one duty shift
  });
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE);
}

/** Guard for portal layouts — redirects to sign-in (or the caller's own portal) when unauthorized. */
export async function requireRole(role: Role): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/signin");
  if (session.role !== role) redirect(`/${session.role}`);
  return session;
}
