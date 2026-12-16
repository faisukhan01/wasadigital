import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/* ---------- domain constants ---------- */

export const TOWNS = [
  "Data Ganj Bakhsh", "Ravi", "Shalimar", "Wagha", "Aziz Bhatti", "Gulberg",
  "Allama Iqbal", "Samanabad", "Cantonment", "Model Town", "Nishtar",
] as const;

export const LOCALITIES = [
  "Gulberg III", "Gulberg II", "Johar Town Block C2", "Johar Town Block D",
  "Model Town Extension", "DHA Phase 5", "Shadman", "Iqbal Town", "Wapda Town",
  "Township", "Green Town", "Mustafa Town", "Misri Shah", "Sanda",
  "Cantt Cantonment", "Shahdara Bagh", "Samanabad", "Ferozepur Road",
  "Muslim Town", "Kot Lakhpat", "Ravi Road", "Badami Bagh", "Shalimar Colony",
  "Mughalpura", "Harbanspura", "Barki Road", "Chungi Amar Sidhu", "Kahna Nau",
  "Raiwind Road", "Multan Chungi",
] as const;

export const LOCALITY_TOWN: Record<string, string> = {
  "Gulberg III": "Gulberg", "Gulberg II": "Gulberg",
  "Johar Town Block C2": "Allama Iqbal", "Johar Town Block D": "Allama Iqbal",
  "Model Town Extension": "Model Town", "DHA Phase 5": "Cantonment",
  Shadman: "Data Ganj Bakhsh", "Iqbal Town": "Allama Iqbal", "Wapda Town": "Nishtar",
  Township: "Nishtar", "Green Town": "Nishtar", "Mustafa Town": "Nishtar",
  "Misri Shah": "Data Ganj Bakhsh", Sanda: "Data Ganj Bakhsh",
  "Cantt Cantonment": "Cantonment", "Shahdara Bagh": "Ravi",
  Samanabad: "Samanabad", "Ferozepur Road": "Allama Iqbal",
  "Muslim Town": "Data Ganj Bakhsh", "Kot Lakhpat": "Nishtar",
  "Ravi Road": "Ravi", "Badami Bagh": "Ravi", "Shalimar Colony": "Shalimar",
  Mughalpura: "Shalimar", Harbanspura: "Wagha", "Barki Road": "Wagha",
  "Chungi Amar Sidhu": "Aziz Bhatti", "Kahna Nau": "Nishtar",
  "Raiwind Road": "Nishtar", "Multan Chungi": "Shalimar",
};

export const CATEGORIES = [
  "No Water", "Low Pressure", "Contaminated Water", "Sewerage Overflow",
  "Broken Pipeline", "Drainage Block", "Meter Issue",
] as const;

export const CATEGORY_ICO: Record<string, string> = {
  "No Water": "droplet-off", "Low Pressure": "gauge", "Contaminated Water": "flask-conical",
  "Sewerage Overflow": "waves", "Broken Pipeline": "wrench", "Drainage Block": "cloud-rain-wind",
  "Meter Issue": "meter",
};

export const CATEGORY_SLA: Record<string, number> = {
  "No Water": 12, "Low Pressure": 48, "Contaminated Water": 6,
  "Sewerage Overflow": 12, "Broken Pipeline": 24, "Drainage Block": 24, "Meter Issue": 72,
};

export const STATUSES = ["Open", "Assigned", "In-Progress", "Resolved", "Closed"] as const;
export const SEVERITIES = ["Low", "Medium", "High", "Critical"] as const;
export const PLOT_SIZES: [string, number][] = [
  ["3 Marla", 150], ["5 Marla", 220], ["7 Marla", 320],
  ["10 Marla", 450], ["1 Kanal", 700], ["2 Kanal", 1400],
];
export const PAY_METHODS = ["JazzCash", "EasyPaisa", "Card", "Challan"] as const;
export const TANKER_STEPS = ["Requested", "Approved", "Assigned", "In Transit", "Delivered"];
export const TOWNS_LATLNG: Record<string, [number, number]> = {
  "Data Ganj Bakhsh": [31.5680, 74.3070], Ravi: [31.6230, 74.2900],
  Shalimar: [31.5890, 74.3830], Wagha: [31.6060, 74.4430],
  "Aziz Bhatti": [31.5480, 74.4160], Gulberg: [31.5210, 74.3430],
  "Allama Iqbal": [31.4810, 74.3180], Samanabad: [31.5420, 74.2890],
  Cantonment: [31.5310, 74.3760], "Model Town": [31.4750, 74.3350],
  Nishtar: [31.4890, 74.2820],
};

/* ---------- formatting ---------- */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const pad4 = (n: number) => String(n).padStart(4, "0");

export function fmtDate(d: Date | string | number): string {
  const t = new Date(d);
  return `${String(t.getDate()).padStart(2, "0")}-${MONTHS[t.getMonth()]}-${t.getFullYear()}`;
}
export function fmtTime(d: Date | string | number): string {
  const t = new Date(d);
  return `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`;
}
export function fmtDT(d: Date | string | number): string {
  return `${fmtDate(d)} · ${fmtTime(d)}`;
}
export function rel(d: Date | string | number): string {
  const diff = Date.now() - new Date(d).getTime();
  if (diff < 0) {
    const f = -diff;
    if (f < 3600e3) return `in ${Math.max(1, Math.round(f / 60e3))}m`;
    if (f < 86400e3) return `in ${Math.round(f / 3600e3)}h`;
    return `in ${Math.round(f / 86400e3)}d`;
  }
  if (diff < 60e3) return "just now";
  if (diff < 3600e3) return `${Math.floor(diff / 60e3)}m ago`;
  if (diff < 86400e3) return `${Math.floor(diff / 3600e3)}h ago`;
  if (diff < 7 * 86400e3) return `${Math.floor(diff / 86400e3)}d ago`;
  return fmtDate(d);
}
export function fmtRs(n: number): string {
  return "Rs " + Math.round(n).toLocaleString("en-PK");
}
export function fmtPKR(n: number): string {
  if (n >= 1e7) return "PKR " + (n / 1e7).toFixed(2) + "Cr";
  if (n >= 1e6) return "PKR " + (n / 1e6).toFixed(2) + "M";
  if (n >= 1e3) return "PKR " + (n / 1e3).toFixed(1) + "K";
  return "PKR " + Math.round(n);
}
export function fmtISO(d: Date | string | number): string {
  const t = new Date(d);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
}
export const esc = (s: string | null | undefined) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));

export const H = 3600e3;
export const D = 24 * H;
