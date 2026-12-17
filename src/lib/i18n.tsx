"use client";

import { createContext, useContext, useEffect, useState } from "react";

/** Lightweight UI-language layer: chrome + headings switch between
 *  English and Urdu; long-form content stays English in this build. */
export type Lang = "en" | "ur";

type Dict = Record<string, string>;
const EN: Dict = {
  "role.admin": "Officer Command Portal",
  "role.citizen": "Citizen Portal",
  "role.crew": "Field Crew Portal",
  "search.ph": "Search complaint no, consumer no, address…",
  "nav.admin.dashboard": "Command Dashboard",
  "nav.admin.triage": "Triage Queue",
  "nav.admin.dispatch": "Dispatch",
  "nav.admin.assets": "Asset Registry",
  "nav.admin.gis": "GIS Map",
  "nav.admin.billing": "Billing",
  "nav.admin.quality": "Quality Lab",
  "nav.admin.fleet": "Tanker Fleet",
  "nav.admin.flood": "Flood Control",
  "nav.admin.staff": "Staff & Crews",
  "nav.admin.notices": "Notice Board",
  "nav.admin.reports": "Reports",
  "nav.admin.sec1": "Command",
  "nav.admin.sec2": "Network & Billing",
  "nav.admin.sec3": "Operations",
  "nav.citizen.overview": "Overview",
  "nav.citizen.complaints": "My Complaints",
  "nav.citizen.lodge": "Lodge Complaint",
  "nav.citizen.bills": "Bills & Payments",
  "nav.citizen.tanker": "Tanker Service",
  "nav.citizen.quality": "Water Quality",
  "nav.citizen.profile": "Connection Profile",
  "nav.crew.route": "Today's Route",
  "nav.crew.readings": "Meter Readings",
  "nav.crew.inventory": "Materials",
  "nav.crew.profile": "Duty Profile",
  "menu.language": "Language",
  "menu.signout": "Sign out",
  "menu.notifications": "Notifications",
  "menu.markAll": "Mark all read",
  "menu.close": "Close",
  // admin dashboard
  "ad.title": "Command Dashboard",
  "ad.ctx": "City-wide operational picture, live — SDO Gulberg session. All figures from today's runs.",
  "ad.digest": "Daily digest",
  "ad.kpi.open": "Open complaints",
  "ad.kpi.critical": "Critical / high",
  "ad.kpi.avg": "Avg resolution",
  "ad.kpi.supply": "Supply hours",
  "ad.kpi.wells": "Tube wells online",
  "ad.kpi.tankers": "Tankers in field",
  "ad.kpi.collection": "Collection rate",
  "ad.kpi.tests": "Water tests passing",
  "ad.chart": "Complaints by town — last 90 days",
  "ad.chartSub": "stacked by status · click-through to triage",
  "ad.feed": "Live event feed",
  "ad.feedSub": "control room · auto-refreshed",
  "ad.heat": "Complaint heat — by town",
  // citizen dashboard
  "ci.title": "Assalam-o-Alaikum",
  "ci.ctx": "Your water services at a glance — complaints, bills, tankers and the latest lab results for your locality.",
  "ci.lodge": "Lodge Complaint",
  "ci.kpi.open": "Open complaints",
  "ci.kpi.bills": "Bills payable",
  "ci.kpi.tanker": "Tanker requests",
  "ci.kpi.sla": "SLA on time",
  "ci.quality": "Water quality — your locality",
  "ci.qualitySub": "latest samples tested at WASA laboratory",
  "ci.recent": "Your recent complaints",
  "ci.recentSub": "with live SLA clock and crew notes",
  "ci.notices": "Notices for your area",
  "ci.noticesSub": "supply, shutdowns and advisories",
  "ci.quick": "Quick actions",
  // crew dashboard
  "cr.title": "Today's Route",
  "cr.ctx": "Your assignments for the day, ordered by priority with SLA timers. Close each job with photo evidence.",
  "cr.kpi.jobs": "Jobs today",
  "cr.kpi.done": "Completed",
  "cr.kpi.breach": "SLA at risk",
  "cr.kpi.zone": "Assigned zone",
  "cr.kpi.open": "Open work orders",
  "cr.kpi.resolved": "Resolved today",
  "cr.kpi.nextSla": "Next SLA expiry",
  "cr.kpi.materials": "Materials issued",
  "cr.route": "Work orders — by priority",
  "cr.routeSub": "ordered by priority · tap to open",
  "cr.readings": "Meter readings",
  "cr.readingsSub": "routes assigned to you this week",
  "cr.inv": "Materials & stock",
  "cr.invSub": "request what you need for the day",
};

const UR: Dict = {
  "role.admin": "افسر کمانڈ پورٹل",
  "role.citizen": "شہری پورٹل",
  "role.crew": "فیلڈ کریو پورٹل",
  "search.ph": "شکایت نمبر، صارف نمبر یا پتہ تلاش کریں…",
  "nav.admin.dashboard": "کمانڈ ڈیش بورڈ",
  "nav.admin.triage": "ٹرائیاژ قطار",
  "nav.admin.dispatch": "ڈسپیچ",
  "nav.admin.assets": "اثاثہ رجسٹری",
  "nav.admin.gis": "جی آئی ایس نقشہ",
  "nav.admin.billing": "بلنگ",
  "nav.admin.quality": "کوالٹی لیب",
  "nav.admin.fleet": "ٹینکر فلیٹ",
  "nav.admin.flood": "سیلاب کنٹرول",
  "nav.admin.staff": "عملہ اور کریو",
  "nav.admin.notices": "نوٹس بورڈ",
  "nav.admin.reports": "رپورٹس",
  "nav.admin.sec1": "کمانڈ",
  "nav.admin.sec2": "نیٹ ورک اور بلنگ",
  "nav.admin.sec3": "آپریشنز",
  "nav.citizen.overview": "جائزہ",
  "nav.citizen.complaints": "میری شکایات",
  "nav.citizen.lodge": "شکایت درج کریں",
  "nav.citizen.bills": "بل اور ادائیگی",
  "nav.citizen.tanker": "ٹینکر سروس",
  "nav.citizen.quality": "پانی کوالٹی",
  "nav.citizen.profile": "کنکشن پروفائل",
  "nav.crew.route": "آج کا روٹ",
  "nav.crew.readings": "میٹر ریڈنگز",
  "nav.crew.inventory": "مواد",
  "nav.crew.profile": "ڈیوٹی پروفائل",
  "menu.language": "زبان",
  "menu.signout": "سائن آؤٹ",
  "menu.notifications": "اطلاعات",
  "menu.markAll": "سب پڑھی ہوئی کریں",
  "menu.close": "بند کریں",
  "ad.title": "کمانڈ ڈیش بورڈ",
  "ad.ctx": "پورے شہر کی آپریشنل صورتحال — ایس ڈی او گلبرگ سیشن۔ تمام اعداد آج کے ریکارڈ سے۔",
  "ad.digest": "روزانہ خلاصہ",
  "ad.kpi.open": "کھلی شکایات",
  "ad.kpi.critical": "اہم / ہائی",
  "ad.kpi.avg": "اوسط حل وقت",
  "ad.kpi.supply": "سپلائی اوقات",
  "ad.kpi.wells": "آن لائن ٹیوب ویل",
  "ad.kpi.tankers": "فیلڈ میں ٹینکر",
  "ad.kpi.collection": "وصولی شرح",
  "ad.kpi.tests": "پانی ٹیسٹ پاس",
  "ad.chart": "علاقائی شکایات — 90 دن",
  "ad.chartSub": "حیثیت کے مطابق · تفصیل کے لیے کلک کریں",
  "ad.feed": "لائیو ایونٹ فیڈ",
  "ad.feedSub": "کنٹرول روم · خودکار اپ ڈیٹ",
  "ad.heat": "شکایات کی کثافت — علاقہ وار",
  "ci.title": "السلام علیکم",
  "ci.ctx": "آپ کی پانی سروسز ایک نظر میں — شکایات، بل، ٹینکر اور اپنے علاقے کے تازہ لیب نتائج۔",
  "ci.lodge": "شکایت درج کریں",
  "ci.kpi.open": "کھلی شکایات",
  "ci.kpi.bills": "واجب الادا بل",
  "ci.kpi.tanker": "ٹینکر درخواستیں",
  "ci.kpi.sla": "ایس ایل اے بروقت",
  "ci.quality": "پانی کوالٹی — آپ کا علاقہ",
  "ci.qualitySub": "تازہ نمونے، ڈبلیو اے ایس اے لیبارٹری",
  "ci.recent": "آپ کی حالیہ شکایات",
  "ci.recentSub": "لائیو ایس ایل اے اور کریو نوٹس کے ساتھ",
  "ci.notices": "اپنے علاقے کے نوٹس",
  "ci.noticesSub": "سپلائی، شٹ ڈاؤن اور مشاورت",
  "ci.quick": "فوری اقدامات",
  "cr.title": "آج کا روٹ",
  "cr.ctx": "دن کے آپ کے کام، ترجیح کے مطابق، ایس ایل اے ٹائمر کے ساتھ۔ ہر کام تصویر کے ثبوت سے بند کریں۔",
  "cr.kpi.jobs": "آج کے کام",
  "cr.kpi.done": "مکمل",
  "cr.kpi.breach": "ایس ایل اے خطرہ",
  "cr.kpi.zone": "مقررہ زون",
  "cr.kpi.open": "کھلے کام",
  "cr.kpi.resolved": "آج مکمل",
  "cr.kpi.nextSla": "اگلا ایس ایل اے",
  "cr.kpi.materials": "جاری مواد",
  "cr.route": "کاموں کی فہرست — ترجیح کے مطابق",
  "cr.routeSub": "ترجیح کے مطابق · کھولنے کے لیے کلک کریں",
  "cr.readings": "میٹر ریڈنگز",
  "cr.readingsSub": "اس ہفتے آپ کو تفویض کردہ روٹس",
  "cr.inv": "مواد اور اسٹاک",
  "cr.invSub": "دن کی ضرورت کا مواد طلب کریں",
};

const DICTS: Record<Lang, Dict> = { en: EN, ur: UR };

type LangCtx = { lang: Lang; setLang: (l: Lang) => void; t: (key: string) => string };
const Ctx = createContext<LangCtx>({ lang: "en", setLang: () => {}, t: (k) => EN[k] ?? k });

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    const saved = (typeof window !== "undefined" && window.localStorage.getItem("wasa-lang")) as Lang | null;
    if (saved === "ur" || saved === "en") setLangState(saved);
  }, []);
  const setLang = (l: Lang) => {
    setLangState(l);
    try { window.localStorage.setItem("wasa-lang", l); } catch {}
  };
  const t = (key: string) => DICTS[lang][key] ?? EN[key] ?? key;
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export function useLang() {
  return useContext(Ctx);
}

/** Render a translated string inline — usable from server components too. */
export function T({ k }: { k: string }) {
  const { t } = useLang();
  return <>{t(k)}</>;
}
