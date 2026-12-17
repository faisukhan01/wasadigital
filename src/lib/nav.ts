import type { NavItem } from "@/components/portal/shell";
import type { Role } from "@/lib/session";

/** Portal navigation — one definition per role, counts injected by the layouts.
 *  titleKey/labelKey point into the EN/اردو dictionary (src/lib/i18n.tsx). */
export function buildNav(role: Role, counts: { open?: number } = {}): NavItem[] {
  if (role === "admin") {
    return [
      { label: "Command", labelKey: "nav.admin.sec1" },
      { href: "/admin", icon: "layout-dashboard", title: "Command Dashboard", titleKey: "nav.admin.dashboard" },
      { href: "/admin/complaints", icon: "inbox", title: "Triage Queue", titleKey: "nav.admin.triage", count: counts.open },
      { href: "/admin/dispatch", icon: "map-pinned", title: "Dispatch", titleKey: "nav.admin.dispatch" },
      { label: "Network & Billing", labelKey: "nav.admin.sec2" },
      { href: "/admin/assets", icon: "database", title: "Asset Registry", titleKey: "nav.admin.assets" },
      { href: "/admin/gis", icon: "map", title: "GIS Map", titleKey: "nav.admin.gis" },
      { href: "/admin/billing", icon: "receipt", title: "Billing", titleKey: "nav.admin.billing" },
      { href: "/admin/quality-lab", icon: "flask-conical", title: "Quality Lab", titleKey: "nav.admin.quality" },
      { label: "Operations", labelKey: "nav.admin.sec3" },
      { href: "/admin/fleet", icon: "truck", title: "Tanker Fleet", titleKey: "nav.admin.fleet" },
      { href: "/admin/flood", icon: "cloud-rain-wind", title: "Flood Control", titleKey: "nav.admin.flood" },
      { href: "/admin/staff", icon: "users", title: "Staff & Crews", titleKey: "nav.admin.staff" },
      { href: "/admin/notices", icon: "megaphone", title: "Notice Board", titleKey: "nav.admin.notices" },
      { href: "/admin/reports", icon: "bar-chart-3", title: "Reports", titleKey: "nav.admin.reports" },
    ];
  }
  if (role === "citizen") {
    return [
      { href: "/citizen", icon: "home", title: "Overview", titleKey: "nav.citizen.overview" },
      { href: "/citizen/complaints", icon: "inbox", title: "My Complaints", titleKey: "nav.citizen.complaints" },
      { href: "/citizen/complaints/new", icon: "file-plus-2", title: "Lodge Complaint", titleKey: "nav.citizen.lodge" },
      { href: "/citizen/bills", icon: "receipt", title: "Bills & Payments", titleKey: "nav.citizen.bills" },
      { href: "/citizen/tanker", icon: "truck", title: "Tanker Service", titleKey: "nav.citizen.tanker" },
      { href: "/citizen/quality", icon: "flask-conical", title: "Water Quality", titleKey: "nav.citizen.quality" },
      { href: "/citizen/profile", icon: "user", title: "Connection Profile", titleKey: "nav.citizen.profile" },
    ];
  }
  return [
    { href: "/crew", icon: "route", title: "Today's Route", titleKey: "nav.crew.route" },
    { href: "/crew/readings", icon: "gauge", title: "Meter Readings", titleKey: "nav.crew.readings" },
    { href: "/crew/inventory", icon: "package", title: "Materials", titleKey: "nav.crew.inventory" },
    { href: "/crew/profile", icon: "user", title: "Duty Profile", titleKey: "nav.crew.profile" },
  ];
}
