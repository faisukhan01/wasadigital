import type { NavItem } from "@/components/portal/shell";
import type { Role } from "@/lib/session";

/** Portal navigation — one definition per role, counts injected by the layouts. */
export function buildNav(role: Role, counts: { open?: number } = {}): NavItem[] {
  if (role === "admin") {
    return [
      { label: "Command" },
      { href: "/admin", icon: "layout-dashboard", title: "Command Dashboard" },
      { href: "/admin/complaints", icon: "inbox", title: "Triage Queue", count: counts.open },
      { href: "/admin/dispatch", icon: "map-pinned", title: "Dispatch" },
      { label: "Network & Billing" },
      { href: "/admin/assets", icon: "database", title: "Asset Registry" },
      { href: "/admin/gis", icon: "map", title: "GIS Map" },
      { href: "/admin/billing", icon: "receipt", title: "Billing" },
      { href: "/admin/quality-lab", icon: "flask-conical", title: "Quality Lab" },
      { label: "Operations" },
      { href: "/admin/fleet", icon: "truck", title: "Tanker Fleet" },
      { href: "/admin/flood", icon: "cloud-rain-wind", title: "Flood Control" },
      { href: "/admin/staff", icon: "users", title: "Staff & Crews" },
      { href: "/admin/notices", icon: "megaphone", title: "Notice Board" },
      { href: "/admin/reports", icon: "bar-chart-3", title: "Reports" },
    ];
  }
  if (role === "citizen") {
    return [
      { href: "/citizen", icon: "home", title: "Overview" },
      { href: "/citizen/complaints", icon: "inbox", title: "My Complaints" },
      { href: "/citizen/complaints/new", icon: "file-plus-2", title: "Lodge Complaint" },
      { href: "/citizen/bills", icon: "receipt", title: "Bills & Payments" },
      { href: "/citizen/tanker", icon: "truck", title: "Tanker Service" },
      { href: "/citizen/quality", icon: "flask-conical", title: "Water Quality" },
      { href: "/citizen/profile", icon: "user", title: "Connection Profile" },
    ];
  }
  return [
    { href: "/crew", icon: "route", title: "Today's Route" },
    { href: "/crew/readings", icon: "gauge", title: "Meter Readings" },
    { href: "/crew/inventory", icon: "package", title: "Materials" },
    { href: "/crew/profile", icon: "user", title: "Duty Profile" },
  ];
}
