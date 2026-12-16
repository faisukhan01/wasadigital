/* WASA Digital — deterministic seed
 * Generates the full demonstration dataset: 124 citizens, 210+ complaints across the eleven
 * towns, six billing cycles, meter readings, the GIS asset registry, the quality lab register
 * (including one failing E. coli sample that has already triggered the auto-complaint),
 * the tanker fleet, work orders, notices, events and demo credentials.
 * Run: npm run db:seed  (after npm run db:push)
 */
import { PrismaClient } from "@prisma/client";
import crypto from "node:crypto";

const db = new PrismaClient();

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const RNG = mulberry32(20261216);
const ri = (a, b) => a + Math.floor(RNG() * (b - a + 1));
const rf = (a, b, dp = 1) => Number((a + RNG() * (b - a)).toFixed(dp));
const pick = (arr) => arr[Math.floor(RNG() * arr.length)];
const chance = (p) => RNG() < p;

const H = 3600e3, D = 24 * H;
const NOW = new Date();
const now = () => Date.now();
const ago = (hours) => new Date(now() - hours * H);
const ahead = (hours) => new Date(now() + hours * H);
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const fmtDate = (d) => `${String(new Date(d).getDate()).padStart(2,"0")}-${MONTHS[new Date(d).getMonth()]}-${new Date(d).getFullYear()}`;
const pad4 = (n) => String(n).padStart(4, "0");
const hash = (pw, salt) => crypto.createHash("sha256").update(salt + pw).digest("hex");
function creds(pw) { const salt = crypto.randomBytes(8).toString("hex"); return { passwordHash: hash(pw, salt), passwordSalt: salt }; }

const TOWNS = ["Data Ganj Bakhsh","Ravi","Shalimar","Wagha","Aziz Bhatti","Gulberg","Allama Iqbal","Samanabad","Cantonment","Model Town","Nishtar"];
const LOCALITY_TOWN = {"Gulberg III":"Gulberg","Gulberg II":"Gulberg","Johar Town Block C2":"Allama Iqbal","Johar Town Block D":"Allama Iqbal","Model Town Extension":"Model Town","DHA Phase 5":"Cantonment","Shadman":"Data Ganj Bakhsh","Iqbal Town":"Allama Iqbal","Wapda Town":"Nishtar","Township":"Nishtar","Green Town":"Nishtar","Mustafa Town":"Nishtar","Misri Shah":"Data Ganj Bakhsh","Sanda":"Data Ganj Bakhsh","Cantt Cantonment":"Cantonment","Shahdara Bagh":"Ravi","Samanabad":"Samanabad","Ferozepur Road":"Allama Iqbal","Muslim Town":"Data Ganj Bakhsh","Kot Lakhpat":"Nishtar","Ravi Road":"Ravi","Badami Bagh":"Ravi","Shalimar Colony":"Shalimar","Mughalpura":"Shalimar","Harbanspura":"Wagha","Barki Road":"Wagha","Chungi Amar Sidhu":"Aziz Bhatti","Kahna Nau":"Nishtar","Raiwind Road":"Nishtar","Multan Chungi":"Shalimar"};
const LOCALITIES = Object.keys(LOCALITY_TOWN);
const FIRST = ["Muhammad","Abdul","Ahmed","Bilal","Hamza","Usman","Imran","Salman","Tariq","Zafar","Ayesha","Fatima","Zainab","Hafsa","Maryam","Sana","Amna","Rabia","Saima","Kiran","Uzair","Arsalan","Danish","Faizan","Waqas","Naveed","Sohail","Rizwan","Shahid","Kashif","Adnan","Faisal","Babar","Junaid","Nasir","Adeel","Tauseef","Sheraz","Mobeen","Hassan"];
const LAST = ["Khan","Ahmed","Riaz","Iqbal","Mehmood","Hussain","Aslam","Butt","Cheema","Gondal","Qureshi","Siddiqui","Noor","Malik","Chaudhry","Sheikh","Mirza","Baig","Ansari","Farooq","Nawaz","Rasool","Zaman","Hashmi","Warraich","Sethi","Tarar","Bhatti","Arain","Khokhar","Dogar","Gujjar"];
const STREETS = ["Main Boulevard","Ghazi Road","Pia Main Boulevard","Bank Square","Ferozepur Road Service Lane","Canal Road","Maulana Shaukat Ali Road","Abdur Rehman Road","Temple Road","Davis Road","Sant Nagar","Lower Mall","Katcha Road","Nisbet Road","Brandreth Road","Multan Road","Ravi Link Road","GT Road","Scout Road","Falaknaz Street"];
const CATS = ["No Water","Low Pressure","Contaminated Water","Sewerage Overflow","Broken Pipeline","Drainage Block","Meter Issue"];
const CAT_SLA = {"No Water":12,"Low Pressure":48,"Contaminated Water":6,"Sewerage Overflow":12,"Broken Pipeline":24,"Drainage Block":24,"Meter Issue":72};
const SEVS = ["Low","Medium","High","Critical"];
const PLOT_SIZES = [["3 Marla",150],["5 Marla",220],["7 Marla",320],["10 Marla",450],["1 Kanal",700],["2 Kanal",1400]];
const DESCS = {
  "No Water":["No water since yesterday evening in the whole street.","Tap is completely dry since morning, neighbours facing the same.","Supply line empty for two days despite normal supply hours.","No water during the announced hours for the past week."],
  "Low Pressure":["Water trickling at kitchen tap; pressure too low for the motor.","Pressure dropped sharply after the pipeline work on our lane.","Morning pressure barely enough for the bathroom tap."],
  "Contaminated Water":["Water looks muddy brown since yesterday, unable to use for drinking.","Foul smell from the supply; storing in buckets and buying bottled water.","Small particles visible in stored water; sample needed urgently."],
  "Sewerage Overflow":["Sewer overflowing on the street near house 44, standing water since night.","Gutter water backing up into the courtyard every morning.","Manhole overflowing outside the gate; smell unbearable."],
  "Broken Pipeline":["Leak on the main line near the corner, water spreading across the road.","Pipe burst after the digging work, wastage going on since morning.","Visible crack in the line; water gushing near the electricity pole."],
  "Drainage Block":["Street drain choked, water standing after every rain.","Drain blocked with silt, water entering shops in the evening.","Roadside drain covered with debris, needs de-silting before rain."],
  "Meter Issue":["Meter stopped recording after the rain, display blank.","Reading seems far above normal usage this month.","Meter lid broken and wire loose; needs replacement."],
};
const locInTown = (t) => LOCALITIES.filter((l) => LOCALITY_TOWN[l] === t);

async function main() {
  await db.notification.deleteMany();
  await db.event.deleteMany();
  await db.floodPump.deleteMany();
  await db.notice.deleteMany();
  await db.materialRequest.deleteMany();
  await db.waterTest.deleteMany();
  await db.valve.deleteMany();
  await db.pipeline.deleteMany();
  await db.plant.deleteMany();
  await db.tubeWell.deleteMany();
  await db.tankerRequest.deleteMany();
  await db.tanker.deleteMany();
  await db.meterReading.deleteMany();
  await db.payment.deleteMany();
  await db.bill.deleteMany();
  await db.workOrder.deleteMany();
  await db.complaint.deleteMany();
  await db.crew.deleteMany();
  await db.employee.deleteMany();
  await db.citizen.deleteMany();

  /* ---- citizens ---- */
  const citizens = [];
  for (let i = 0; i < 124; i++) {
    const nm = i === 0 ? "Muhammad Imran" : `${pick(FIRST)} ${pick(LAST)}`;
    const loc = i === 0 ? "Gulberg III" : pick(LOCALITIES);
    const cn = i === 0 ? "35202-1010101-1" : `3520${ri(1,4)}-${ri(1000000,9999999)}-${ri(1,9)}`;
    const c = {
      id: i === 0 ? "c-demo" : `c-${pad4(i + 1)}`,
      name: nm,
      cnic: cn,
      mobile: `+92 3${ri(0,4)}${ri(0,4)}-${String(ri(1000000, 9999999)).slice(0, 7)}`,
      locality: loc,
      town: i === 0 ? "Gulberg" : LOCALITY_TOWN[loc],
      address: i === 0 ? "House 24, Block C2, Gulberg III, Lahore" : `House ${ri(2, 240)}, ${pick(STREETS)}, ${loc}`,
      consumerNo: i === 0 ? "CN-3101-0042" : `CN-${ri(20, 79)}${ri(1000, 9999)}-${pad4(i + 1)}`,
      meterNo: i === 0 ? "MT-8842" : `MT-${ri(10000, 99999)}`,
      plotSize: i === 0 ? "7 Marla" : PLOT_SIZES[ri(0, 5)][0],
      connType: chance(0.82) ? "Domestic" : chance(0.5) ? "Commercial" : "Industrial",
      household: ri(3, 9),
      joined: fmtDate(ago(ri(120, 2000) * 24)),
      ...creds(i === 0 ? "lahore2026" : `citizen${ri(1000, 9999)}`),
    };
    citizens.push(c);
  }
  await db.citizen.createMany({ data: citizens });
  const demo = citizens[0];

  /* ---- employees + crews ---- */
  const employees = [
    { id: "EMP-1001", name: "Kamran Saeed", designation: "SDO", town: "Gulberg", mobile: "+92 321-4567890", zone: "Gulberg · Model Town", ...creds("wasa2026") },
    { id: "EMP-1042", name: "Rashid Mehmood", designation: "Line-man", town: "Gulberg", mobile: "+92 331-8754201", zone: "Gulberg · Cantt", ...creds("crew2026") },
    { id: "EMP-1007", name: "Sadia Yousaf", designation: "Dispatch Officer", town: "Control Room", mobile: "+92 300-8442107", zone: "City-wide", ...creds("control" + ri(1000, 9999)) },
    { id: "EMP-1013", name: "Adnan Rashid", designation: "Lab Analyst", town: "Central Lab", mobile: "+92 333-6210948", zone: "Water Quality", ...creds("lab" + ri(1000, 9999)) },
    { id: "EMP-1055", name: "Tahir Nadeem", designation: "Valve-man", town: "Data Ganj Bakhsh", mobile: "+92 345-2117894", zone: "Data Ganj Bakhsh · Ravi", ...creds("valve" + ri(1000, 9999)) },
  ];
  const DESIG = ["Foreman","Line-man","Valve-man","Meter Reader","Lab Analyst","Dispatch Officer"];
  for (let i = 5; i < 32; i++) {
    employees.push({ id: `EMP-${1056 + (i - 5)}`, name: `${pick(FIRST)} ${pick(LAST)}`, designation: DESIG[ri(0, 5)], town: pick(TOWNS), mobile: `+92 3${ri(0,4)}${ri(0,4)}-${String(ri(1000000, 9999999)).slice(0, 7)}`, zone: pick(TOWNS), ...creds(`crew${ri(1000, 9999)}`) });
  }
  await db.employee.createMany({ data: employees });
  const crews = [
    ["CR-01", ["EMP-1042", "EMP-1056", "EMP-1057"], "LEB-3382", "Gulberg"],
    ["CR-02", ["EMP-1055", "EMP-1058", "EMP-1059"], "LEB-4715", "Data Ganj Bakhsh"],
    ["CR-03", ["EMP-1060", "EMP-1061", "EMP-1062"], "LEB-2091", "Shalimar"],
    ["CR-04", ["EMP-1066", "EMP-1063", "EMP-1064"], "LEB-5540", "Model Town"],
    ["CR-05", ["EMP-1070", "EMP-1065", "EMP-1067"], "LEB-6128", "Allama Iqbal"],
    ["CR-06", ["EMP-1074", "EMP-1068", "EMP-1069"], "LEB-7734", "Cantonment"],
  ].map(([id, members, van, zone]) => ({ id, foremanId: members[0], members: JSON.stringify(members), van, zone }));
  await db.crew.createMany({ data: crews });

  /* ---- complaints: 210 over 90 days ---- */
  const complaints = [];
  const crewIds = crews.map((c) => c.id);
  const fieldEmps = ["EMP-1042", "EMP-1055", "EMP-1060", "EMP-1066", "EMP-1070", "EMP-1074"];
  for (let i = 0; i < 210; i++) {
    if (i + 1 === 187) continue; // WSD-2026-0187 is the auto-raised E. coli complaint, created explicitly below
    const cat = pick(CATS);
    const ageH = ri(2, 90 * 24);
    const created = ago(ageH);
    let status;
    if (ageH > 24 * 14) status = chance(0.85) ? "Closed" : "Resolved";
    else if (ageH > 24 * 6) status = pick(["Resolved", "Closed", "Resolved", "In-Progress"]);
    else if (ageH > 24 * 2.2) status = pick(["Resolved", "In-Progress", "Assigned", "Resolved"]);
    else status = pick(["Open", "Open", "Assigned", "In-Progress", "Open", "Resolved"]);
    const slaH = CAT_SLA[cat];
    const slaDue = new Date(created.getTime() + slaH * H);
    const loc = pick(LOCALITIES);
    const cz = citizens[ri(0, 120)];
    complaints.push({
      id: `WSD-2026-${pad4(i + 1)}`,
      category: cat,
      severity: cat === "No Water" || cat === "Contaminated Water" ? pick(["High", "Critical", "Medium"]) : pick(SEVS),
      status,
      town: LOCALITY_TOWN[loc],
      locality: loc,
      address: `House ${ri(2, 240)}, ${pick(STREETS)}, ${loc}`,
      desc: pick(DESCS[cat]),
      citizenId: cz.id, citizenName: cz.name, consumerNo: cz.consumerNo,
      createdAt: created, slaDue,
      assignedTo: ["Assigned", "In-Progress", "Resolved", "Closed"].includes(status) ? pick(fieldEmps) : null,
      crew: ["Assigned", "In-Progress", "Resolved", "Closed"].includes(status) ? pick(crewIds) : null,
      resolvedAt: ["Resolved", "Closed"].includes(status) ? new Date(created.getTime() + ri(2, Math.min(slaH * 2, 96)) * H) : null,
      breach: slaDue.getTime() < now() && !["Resolved", "Closed"].includes(status),
      notes: ["Assigned", "In-Progress"].includes(status) ? "Line valve inspected; de-silting machine scheduled for the morning shift." : null,
      photo: ["Resolved", "Closed"].includes(status) && chance(0.8),
    });
  }
  complaints.sort((a, b) => b.createdAt - a.createdAt);
  /* demo citizen's live records */
  Object.assign(complaints[0], { citizenId: demo.id, citizenName: demo.name, consumerNo: demo.consumerNo, category: "No Water", status: "In-Progress", town: "Gulberg", locality: "Gulberg III", address: demo.address, severity: "High", createdAt: ago(7), slaDue: ahead(5), desc: "No water since yesterday evening in the whole street.", assignedTo: "EMP-1042", crew: "CR-01", breach: false, notes: "Valve CR-03/2 being operated at 15:00; pressure to restore by evening.", photo: false, resolvedAt: null });
  Object.assign(complaints[1], { citizenId: demo.id, citizenName: demo.name, consumerNo: demo.consumerNo, category: "Low Pressure", status: "Resolved", town: "Gulberg", locality: "Gulberg III", address: demo.address, severity: "Medium", createdAt: ago(96), slaDue: new Date(ago(96).getTime() + 48 * H), resolvedAt: ago(70), assignedTo: "EMP-1042", crew: "CR-01", breach: false, photo: true, notes: "Airlock cleared from the service line; pressure normalised." });
  await db.complaint.createMany({ data: complaints });
  const openComplaints = complaints.filter((c) => ["Open", "Assigned", "In-Progress"].includes(c.status));

  /* ---- work orders ---- */
  const wos = [];
  woComplaints(openComplaints.filter((c) => ["Assigned", "In-Progress"].includes(c.status) && c.id !== "WSD-2026-0187").slice(0, 14)); // 0187 gets its own WO-2558
  function woComplaints(list) {
    list.forEach((c, i) => {
      wos.push({
        id: `WO-2${String(560 + i).padStart(3, "0")}`,
        complaintId: c.id, title: `${c.category} — ${c.locality}`,
        crew: c.crew, assignee: c.assignedTo,
        priority: c.severity === "Critical" ? 1 : c.severity === "High" ? 2 : c.severity === "Medium" ? 3 : 4,
        status: c.status === "In-Progress" ? (i % 2 ? "en-route" : "on-site") : "assigned",
        createdAt: c.createdAt, slaDue: c.slaDue, town: c.town, address: c.address,
        materials: c.status === "In-Progress" ? JSON.stringify(["PVC pipe 2\" x 6ft", "Pipe joint sealant"]) : null,
      });
    });
  }
  /* E. coli auto-raised complaint (SD-0001) */
  const plantsTmp = [];
  for (let i = 0; i < 25; i++) {
    const pt = TOWNS[i % 11];
    plantsTmp.push({ id: `FP-${pad4(i + 1)}`, town: pt, locality: pick(locInTown(pt)), capacity: pick(["0.5 MGD", "1 MGD", "2 MGD"]), status: chance(0.88) ? "Operational" : "Under cleaning", lastTest: ago(ri(1, 20) * 24) });
  }
  const fp14 = plantsTmp.find((p) => p.id === "FP-0014");
  const ecoliComplaint = {
    id: "WSD-2026-0187", category: "Contaminated Water", severity: "Critical", status: "In-Progress",
    town: fp14.town, locality: fp14.locality, address: `Near FP-0014 filtration plant, ${fp14.locality}`,
    desc: `Auto-raised from lab sample SD-0001: E. coli detected in treated supply. Boil-water advisory issued to citizens of ${fp14.locality}.`,
    citizenId: citizens[11].id, citizenName: citizens[11].name, consumerNo: citizens[11].consumerNo,
    createdAt: ago(24), slaDue: ago(18), assignedTo: "EMP-1070", crew: "CR-05", breach: true, resolvedAt: null,
    notes: "Chlorine dosing raised at plant; resample scheduled 07:00 tomorrow.", photo: false, autoRaised: true,
  };
  await db.complaint.create({ data: ecoliComplaint });
  complaints.unshift(ecoliComplaint);
  wos.unshift({ id: "WO-2558", complaintId: "WSD-2026-0187", title: `Contaminated Water — ${fp14.locality}`, crew: "CR-05", assignee: "EMP-1070", priority: 1, status: "on-site", createdAt: ago(22), slaDue: ago(16), town: fp14.town, address: fp14.locality, materials: JSON.stringify(["HTH chlorine 25kg", "Sample bottles x6"]) });
  wos.push({ id: "WO-2559", complaintId: complaints[2].id, title: "Low Pressure — Gulberg III", crew: "CR-01", assignee: "EMP-1042", priority: 3, status: "resolved", createdAt: ago(28), slaDue: ago(44), town: "Gulberg", address: demo.address, materials: JSON.stringify(["Air valve washer"]), resolvedAt: ago(4), remarks: "Airlock cleared; supply normalised." });
  await db.workOrder.createMany({ data: wos });

  /* ---- assets ---- */
  const wells = [];
  for (let i = 0; i < 60; i++) {
    const tw = TOWNS[i % 11];
    const st = i < 41 ? "Online" : i < 49 ? "Maintenance" : i < 54 ? "Fault" : "Offline";
    wells.push({ id: `TW-${pad4(i + 1)}`, town: tw, locality: pick(locInTown(tw)), status: st, pumpHours: ri(120, 4200), flowRate: rf(8, 42, 1), lastMaint: ago(ri(3, 90) * 24), motorKw: pick([22, 30, 37, 45]), energy: rf(0.24, 0.61, 3), supplyHrs: rf(4, 11, 1) });
  }
  await db.tubeWell.createMany({ data: wells });
  await db.plant.createMany({ data: plantsTmp });
  const pipelines = [];
  for (let i = 0; i < 36; i++) {
    const yr = ri(1985, 2023);
    const cond = yr < 1995 ? "Poor" : yr < 2005 ? "Fair" : "Good";
    pipelines.push({ id: `PL-${pad4(i + 1)}`, from: pick(STREETS), to: pick(STREETS), town: TOWNS[i % 11], material: pick(["PVC", "HDPE", "Cast Iron", "MS"]), dia: pick(["4\"", "6\"", "8\"", "12\"", "15\"", "18\""]), year: yr, condition: cond, risk: cond === "Poor" ? ri(61, 92) : cond === "Fair" ? ri(31, 60) : ri(8, 30), lengthKm: rf(0.4, 6.2, 1) });
  }
  await db.pipeline.createMany({ data: pipelines });
  const valves = [];
  for (let i = 0; i < 48; i++) {
    valves.push({ id: `VL-${pad4(i + 1)}`, town: TOWNS[i % 11], street: pick(STREETS), type: pick(["Sluice", "Butterfly", "Air Release", "Scour"]), size: pick(["6\"", "8\"", "12\"", "15\""]), status: chance(0.9) ? "Operational" : "Seized", lastOperated: ago(ri(2, 120) * 24) });
  }
  await db.valve.createMany({ data: valves });

  /* ---- quality lab: SD-0001 fails E. coli ---- */
  const tests = [];
  for (let i = 0; i < 48; i++) {
    const kind = i === 0 ? "ecoli" : chance(0.12) ? pick(["fail", "ph", "cl", "turb"]) : "pass";
    const plant = plantsTmp[ri(0, 24)];
    const p = {
      tds: kind === "fail" ? ri(460, 620) : ri(120, 450),
      ph: kind === "ph" ? rf(6.1, 6.7, 1) : rf(6.8, 8.3, 1),
      cl: kind === "cl" ? rf(0.02, 0.09, 2) : rf(0.1, 0.6, 2),
      turb: kind === "turb" ? rf(5.2, 9.8, 1) : rf(0.4, 4.8, 1),
      ecoli: kind === "ecoli",
    };
    tests.push({ id: `SD-${pad4(i + 1)}`, plantId: plant.id, town: plant.town, locality: plant.locality, sampledAt: ago(ri(4, 30) * 24), analyst: pick(["EMP-1013", "EMP-1072", "EMP-1073"]), result: kind === "pass" ? "Pass" : "Fail", param: kind === "pass" ? null : kind === "ecoli" ? "E. coli" : kind === "ph" ? "pH" : kind === "cl" ? "Residual chlorine" : kind === "turb" ? "Turbidity" : "TDS", ...p });
  }
  Object.assign(tests[0], { plantId: "FP-0014", town: fp14.town, locality: fp14.locality, sampledAt: ago(26), result: "Fail", param: "E. coli", ecoli: true });
  /* guarantee the demo citizen's town (Gulberg) carries a live register */
  const gulbergPlants = plantsTmp.filter((p) => p.town === "Gulberg");
  gulbergPlants.forEach((gp, gi) => {
    Object.assign(tests[1 + gi * 2], { plantId: gp.id, town: gp.town, locality: gp.locality, result: "Pass", param: null, ecoli: false, sampledAt: ago(ri(2, 9) * 24) });
    Object.assign(tests[2 + gi * 2], { plantId: gp.id, town: gp.town, locality: gp.locality, result: "Pass", param: null, ecoli: false, sampledAt: ago(ri(10, 26) * 24) });
  });
  await db.waterTest.createMany({ data: tests });

  /* ---- billing: six cycles per citizen + demo bills ---- */
  const bills = [];
  const payments = [];
  const METHODS = ["JazzCash", "EasyPaisa", "Card", "Challan"];
  citizens.forEach((cz, idx) => {
    const base = (PLOT_SIZES.find((p) => p[0] === cz.plotSize) || PLOT_SIZES[2])[1];
    for (let m = 5; m >= 0; m--) {
      const issued = new Date(NOW.getFullYear(), NOW.getMonth() - m, ri(1, 10));
      const due = new Date(issued.getFullYear(), issued.getMonth(), issued.getDate() + 15);
      const amount = base + ri(-18, 40) * 5 + (m === 4 ? ri(80, 320) : 0);
      const status = m === 0 ? (idx % 3 === 0 ? "Pending" : idx % 3 === 1 ? "Overdue" : "Paid") : chance(0.86) ? "Paid" : chance(0.5) ? "Overdue" : "Pending";
      const bill = { id: `BILL-${issued.getFullYear()}${String(issued.getMonth() + 1).padStart(2, "0")}-${pad4(idx + 1)}`, citizenId: cz.id, consumerNo: cz.consumerNo, issued, due, amount, arrears: m === 4 ? amount - base : 0, status, reading: ri(210, 980) + (5 - m) * ri(8, 22), units: ri(4, 19), monthsAgo: m };
      bills.push(bill);
      if (status === "Paid") {
        payments.push({ id: `PAY-${issued.getFullYear()}${String(issued.getMonth() + 1).padStart(2, "0")}-${pad4(idx + 1)}`, billId: bill.id, citizenId: cz.id, amount, method: pick(METHODS), paidOn: new Date(due.getTime() - ri(1, 10) * D), txn: `TXN-${ri(100000, 999999)}` });
        bill.status = "Paid";
      }
    }
  });
  bills.push({ id: "BILL-202612-DEMO", citizenId: demo.id, consumerNo: demo.consumerNo, issued: new Date(NOW.getFullYear(), NOW.getMonth(), 3), due: new Date(NOW.getFullYear(), NOW.getMonth(), 18), amount: 1850, arrears: 620, status: "Overdue", reading: 672, units: 14, monthsAgo: -1 });
  bills.push({ id: "BILL-202611-DEMO", citizenId: demo.id, consumerNo: demo.consumerNo, issued: new Date(NOW.getFullYear(), NOW.getMonth() - 1, 3), due: new Date(NOW.getFullYear(), NOW.getMonth() - 1, 18), amount: 1180, arrears: 0, status: "Paid", reading: 641, units: 12, monthsAgo: 0 });
  payments.push({ id: "PAY-202611-DEMO", billId: "BILL-202611-DEMO", citizenId: demo.id, amount: 1180, method: "JazzCash", paidOn: new Date(NOW.getFullYear(), NOW.getMonth() - 1, 12), txn: "TXN-884201" });
  await db.bill.createMany({ data: bills });
  await db.payment.createMany({ data: payments });

  /* ---- meter readings ---- */
  const readings = [];
  citizens.slice(0, 40).forEach((cz, idx) => {
    let prev = ri(4000, 12000);
    for (let m = 5; m >= 0; m--) {
      const units = ri(5, 22) * (chance(0.08) ? 4 : 1);
      prev += units;
      readings.push({ id: `MR-${pad4(idx + 1)}-${m}`, citizenId: cz.id, consumerNo: cz.consumerNo, month: `${MONTHS[(NOW.getMonth() - m + 12) % 12]} ${NOW.getFullYear() - (NOW.getMonth() - m < 0 ? 1 : 0)}`, reading: prev, units, enteredBy: pick(["EMP-1057", "EMP-1059", "EMP-1061"]), enteredAt: ago((m * 30 + ri(0, 6)) * 24), anomaly: units > 70 ? (chance(0.5) ? "Sudden spike" : "Suspected tamper") : null });
    }
  });
  await db.meterReading.createMany({ data: readings });

  /* ---- tanker fleet + requests ---- */
  const tankers = [];
  for (let i = 0; i < 15; i++) {
    const st = i < 9 ? "Available" : i < 13 ? "In Transit" : "Maintenance";
    tankers.push({ id: `TK-${pad4(i + 1)}`, reg: `${pick(["LEA", "LRH", "LES"])}-${ri(4000, 9999)}`, capacity: pick(["1,000 gal", "2,000 gal"]), driver: `${pick(FIRST)} ${pick(LAST)}`, driverMob: `+92 3${ri(0, 4)}${ri(0, 1)}-${String(ri(1000000, 9999999)).slice(0, 7)}`, status: st, dest: st === "In Transit" ? pick(["Wapda Town", "Misri Shah", "Sanda", "Mustafa Town", "Green Town", "Township", "Iqbal Town", "Kahna Nau"]) : null, tripsToday: st === "In Transit" ? ri(2, 4) : st === "Available" ? ri(0, 3) : 0, fillPct: st === "In Transit" ? ri(60, 100) : st === "Available" ? ri(70, 100) : 0 });
  }
  await db.tanker.createMany({ data: tankers });
  const tkReqStatuses = ["Requested", "Approved", "Assigned", "In Transit", "Delivered", "Delivered", "Delivered", "Rejected", "Delivered"];
  const tkReqs = [];
  for (let i = 0; i < 38; i++) {
    const cz = citizens[ri(0, 120)];
    const st = pick(tkReqStatuses);
    const t = ago(ri(2, 240));
    const tk = tankers[ri(0, 14)];
    tkReqs.push({ id: `TR-${pad4(i + 1)}`, citizenId: cz.id, citizenName: cz.name, locality: cz.locality, town: cz.town, capacity: pick(["1,000 gal", "2,000 gal"]), date: new Date(t.getTime() + ri(4, 48) * H), status: st, tankerReg: ["Assigned", "In Transit", "Delivered"].includes(st) ? tk.reg : null, requestedAt: t });
  }
  tkReqs.unshift({ id: "TR-0039", citizenId: demo.id, citizenName: demo.name, locality: "Gulberg III", town: "Gulberg", capacity: "1,000 gal", date: new Date(now() + 10 * H), status: "In Transit", tankerReg: tankers[2].reg, requestedAt: ago(9) });
  tkReqs.push({ id: "TR-0040", citizenId: demo.id, citizenName: demo.name, locality: "Gulberg III", town: "Gulberg", capacity: "2,000 gal", date: ago(88), status: "Delivered", tankerReg: tankers[5].reg, requestedAt: ago(112) });
  await db.tankerRequest.createMany({ data: tkReqs });

  /* ---- notices · events · notifications ---- */
  await db.notice.createMany({ data: [
    { id: "N-01", title: "Chlorine dosing raised at FP-0014 — " + fp14.locality, body: `E. coli was detected in a routine sample (SD-0001) from the ${fp14.locality} filtration plant. Chlorine dosing has been raised and a resample is scheduled. Citizens of ${fp14.locality} are advised to boil drinking water until further notice.`, severity: "danger", when: ago(24) },
    { id: "N-02", title: "Planned supply interruption — Gulberg II & III", body: "The 15-inch main along Main Boulevard will be shut on Thursday 08:00–16:00 for valve replacement (VL-0031). Store water for the day; tankers will be stationed at Bank Square.", severity: "warn", when: ago(30) },
    { id: "N-03", title: "De-silting schedule — Ravi town, week 51", body: "Mechanical de-silting of the main surface drains on Ravi Road and Badami Bagh continues this week. Please keep vehicle frontages clear between 06:00 and 14:00.", severity: "info", when: ago(52) },
    { id: "N-04", title: "Monsoon rainfall advisory", body: "PM D Met forecasts 35–50mm of rain over the next 24 hours. Drainage pumps at the two low-lying hotspots are on standby; report standing water through the Drainage Block category.", severity: "info", when: ago(75) },
    { id: "N-05", title: "New tariff circular effective 01-Jan-2027", body: "Revised tariff by plot size will apply from the January billing run. The updated slabs are published on every bill from the next cycle.", severity: "info", when: ago(140) },
  ] });
  await db.event.createMany({ data: [
    { icon: "check-circle-2", color: "var(--green)", t: "Complaint WSD-2026-0193 resolved", sub: "Sewerage Overflow — Samanabad · crew CR-03", when: ago(0.4) },
    { icon: "truck", color: "var(--orange)", t: "Tanker LEB-7734 dispatched", sub: "1,000 gal → Wapda Town · driver Sohail Akram", when: ago(0.8) },
    { icon: "flask-conical", color: "var(--danger)", t: "Sample SD-0031 FAILED — Turbidity 6.1 NTU", sub: "FP-0008 Shalimar · resample scheduled", when: ago(1.6) },
    { icon: "clipboard-check", color: "var(--blue)", t: "Meter reading route completed — Allama Iqbal", sub: "412 consumers · 3 anomalies flagged", when: ago(2.2) },
    { icon: "wrench", color: "var(--orange)", t: "Work order WO-2558 updated", sub: `Contaminated Water — ${fp14.locality} · on-site, chlorine dosing raised`, when: ago(2.9) },
    { icon: "zap", color: "var(--warn)", t: "TW-0033 energy outlier detected", sub: "0.61 kWh/m³ — 38% above town average · inspection queued", when: ago(3.5) },
    { icon: "file-plus-2", color: "var(--sky)", t: "Billing run generated — Cantonment", sub: "18,204 bills · PKR 9.42M billed", when: ago(4.1) },
    { icon: "map-pin", color: "var(--danger)", t: "SLA breach: WSD-2026-0187 escalated", sub: "Contaminated Water — " + fp14.town + " · XEN notified", when: ago(4.8) },
    { icon: "cloud-rain-wind", color: "var(--sky)", t: "Rainfall alert — Wagha 61mm/24h", sub: "Drainage pumps DP-0002, DP-0004 deployed", when: ago(5.6) },
    { icon: "check-circle-2", color: "var(--green)", t: "Complaint WSD-2026-0188 resolved", sub: "No Water — Model Town · crew CR-04", when: ago(6.2) },
  ].map((e, i) => ({ ...e, id: `EV-${pad4(i + 1)}` })) });
  const notifs = [];
  [["admin", "SLA breach on WSD-2026-0187 — Contaminated Water (" + fp14.locality + ")", 1], ["admin", "12 complaints unassigned in Gulberg triage queue", 2], ["admin", "Billing run Cantonment completed — PKR 9.42M", 4], ["admin", "Failing lab sample SD-0001 auto-raised complaint", 24],
   ["crew", "Work order WO-2560 assigned — Broken Pipeline, Gulberg II", 0.5], ["crew", "SLA on WO-2558 expires soon — Contaminated Water", 1.5], ["crew", "Materials issued: PVC 2\" x 6ft x4 against CR-01", 3], ["crew", "Duty roster: evening shift 14:00–22:00", 6],
   ["citizen", "Your tanker TR-0039 is in transit — arriving before 18:00", 0.6], ["citizen", "Complaint WSD-2026-0021: crew on-site, restoration by evening", 2], ["citizen", "Bill Rs 1,850 is overdue — pay before service hold", 26],
  ].forEach(([role, t, h], i) => notifs.push({ id: `NT-${pad4(i + 1)}`, role, t, when: ago(h), unread: i % 3 !== 2 }));
  await db.notification.createMany({ data: notifs });

  /* ---- flood control room ---- */
  const pumps = Array.from({ length: 14 }, (_, i) => ({ id: `DP-${pad4(i + 1)}`, town: pick(TOWNS), site: `${pick(LOCALITIES)} pumping station`, status: chance(0.8) ? "Ready" : "Deployed", fuel: ri(40, 100), lastRun: ago(ri(1, 40)) }));
  await db.floodPump.createMany({ data: pumps });

  const counts = {
    citizens: await db.citizen.count(), employees: await db.employee.count(), complaints: await db.complaint.count(),
    bills: await db.bill.count(), payments: await db.payment.count(), readings: await db.meterReading.count(),
    wells: await db.tubeWell.count(), plants: await db.plant.count(), pipelines: await db.pipeline.count(),
    valves: await db.valve.count(), tests: await db.waterTest.count(), tankers: await db.tanker.count(),
    tankerReqs: await db.tankerRequest.count(), workOrders: await db.workOrder.count(), notices: await db.notice.count(),
    events: await db.event.count(), notifications: await db.notification.count(), pumps: await db.floodPump.count(),
  };
  console.log("seed complete:", JSON.stringify(counts));
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => { console.error(e); await db.$disconnect(); process.exit(1); });
