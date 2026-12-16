"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@/components/ui/icon";
import { TOWNS } from "@/lib/utils";
import "leaflet/dist/leaflet.css";

export type MapData = {
  wells: { id: string; town: string; locality: string; status: string; flowRate: number; pumpHours: number; energy: number }[];
  plants: { id: string; town: string; locality: string; capacity: string; status: string }[];
  valves: { id: string; town: string; street: string; type: string; size: string; status: string; lastOperatedISO: string }[];
  complaints: { id: string; category: string; locality: string; town: string; severity: string; status: string; slaDueISO: string }[];
  pipelines: { id: string; from: string; to: string; town: string; material: string; dia: string; year: number; condition: string; risk: number }[];
};

/** Leaflet GIS — OpenStreetMap tiles, no API key. Client-only; layers toggle from the toolbar. */
export function GisMap({ data }: { data: MapData }) {
  const ref = useRef<HTMLDivElement>(null);
  // deterministic jitter per town so markers sit inside their town's sector
  const jitter = (t: string, spread = 0.014) => {
    const i = (TOWNS as readonly string[]).indexOf(t);
    return { dx: ((i - 5) * spread) / 2, dy: ((i % 4) * spread * 1.2) / 2 };
  };

  useEffect(() => {
    let map: import("leaflet").Map | null = null;
    let cancelled = false;
    (async () => {
      const L = await import("leaflet");
      if (cancelled || !ref.current) return;
      map = L.map(ref.current).setView([31.536, 74.352], 11.4);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap contributors" }).addTo(map);

      const layerGroups: Record<string, import("leaflet").LayerGroup> = {
        pipelines: L.layerGroup().addTo(map!),
        wells: L.layerGroup().addTo(map!),
        plants: L.layerGroup().addTo(map!),
        valves: L.layerGroup().addTo(map!),
        complaints: L.layerGroup().addTo(map!),
      };

      for (const p of data.pipelines) {
        const j = jitter(p.town, 0.02);
        const a: [number, number] = [31.53 + j.dx, 74.3 + j.dy];
        const b: [number, number] = [a[0] + 0.02, a[1] + 0.024];
        L.polyline([a, b], { color: p.condition === "Poor" ? "#D64545" : "#0066CC", weight: p.condition === "Poor" ? 4 : 3, opacity: 0.75 })
          .bindPopup(`<b style="font-family:var(--font-mono)">${p.id}</b><br/>${p.dia} ${p.material} · installed ${p.year}<br/>Condition: <b>${p.condition}</b> · risk ${p.risk}/100<br/>${p.from} → ${p.to}`)
          .addTo(layerGroups.pipelines);
      }
      for (const w of data.wells) {
        const j = jitter(w.town);
        const pos: [number, number] = [31.536 + j.dx + Math.random() * 0.008, 74.34 + j.dy + Math.random() * 0.008];
        L.circleMarker(pos, { radius: 6, color: "#fff", weight: 1.5, fillColor: w.status === "Online" ? "#00B894" : "#D64545", fillOpacity: 1 })
          .bindPopup(`<b style="font-family:var(--font-mono)">${w.id}</b> — tube well<br/>${w.locality}, ${w.town} Town<br/>Status: <b>${w.status}</b> · flow ${w.flowRate} l/s<br/>Pump hours ${w.pumpHours.toLocaleString()} · ${w.energy} kWh/m³`)
          .addTo(layerGroups.wells);
      }
      for (const p of data.plants) {
        const j = jitter(p.town);
        const icon = L.divIcon({
          className: "",
          html: `<div style="width:22px;height:22px;border-radius:5px;background:#003366;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;color:#fff;font-size:8px;font-weight:800;font-family:var(--font-mono)">FP</div>`,
          iconSize: [22, 22],
        });
        L.marker([31.536 + j.dx + Math.random() * 0.008, 74.34 + j.dy + Math.random() * 0.008], { icon })
          .bindPopup(`<b style="font-family:var(--font-mono)">${p.id}</b> — filtration plant<br/>${p.locality}, ${p.town} Town<br/>${p.capacity} · ${p.status}`)
          .addTo(layerGroups.plants);
      }
      for (const v of data.valves) {
        const j = jitter(v.town, 0.02);
        L.circleMarker([31.54 + j.dx + Math.random() * 0.01, 74.34 + j.dy + Math.random() * 0.01], { radius: 4, color: "#fff", weight: 1, fillColor: v.status === "Operational" ? "#4A90E2" : "#D64545", fillOpacity: 1 })
          .bindPopup(`<b style="font-family:var(--font-mono)">${v.id}</b> — ${v.type} valve ${v.size}<br/>${v.street}<br/>${v.status} · last operated ${new Date(v.lastOperatedISO).toLocaleDateString("en-GB")}`)
          .addTo(layerGroups.valves);
      }
      for (const c of data.complaints) {
        const j = jitter(c.town);
        L.circleMarker([31.536 + j.dx + Math.random() * 0.008, 74.34 + j.dy + Math.random() * 0.008], { radius: 7, color: "#fff", weight: 1, fillColor: new Date(c.slaDueISO).getTime() < Date.now() ? "#D64545" : "#FF8C42", fillOpacity: 0.85 })
          .bindPopup(`<b style="font-family:var(--font-mono)">${c.id}</b> — ${c.category}<br/>${c.locality}, ${c.town} Town<br/>${c.severity} · ${c.status}`)
          .addTo(layerGroups.complaints);
      }

      document.querySelectorAll<HTMLInputElement>(".lyr[data-l]").forEach((cb) => {
        const key = cb.dataset.l as keyof typeof layerGroups;
        cb.addEventListener("change", () => {
          if (!map) return;
          if (cb.checked) map.addLayer(layerGroups[key]);
          else map.removeLayer(layerGroups[key]);
        });
      });
      setTimeout(() => map?.invalidateSize(), 80);
    })();
    return () => { cancelled = true; map?.remove(); };
  }, [data]);

  return (
    <div className="card">
      <div className="filters" style={{ borderRadius: "12px 12px 0 0" }}>
        {[["pipelines", "Pipelines", true], ["wells", "Tube wells", true], ["plants", "Filtration plants", true], ["valves", "Valves", false], ["complaints", "Complaints", true]].map(([k, t, on]) => (
          <label key={k as string} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12.5, fontWeight: 600 }}>
            <input type="checkbox" className="lyr" data-l={k as string} defaultChecked={on as boolean} style={{ accentColor: "var(--blue)" }} /> {t as string}
          </label>
        ))}
        <span className="fcount" style={{ display: "flex", gap: 14 }}>
          <span><i style={{ width: 9, height: 9, borderRadius: "50%", background: "#0066CC", display: "inline-block", marginRight: 5 }} />operational</span>
          <span><i style={{ width: 9, height: 9, borderRadius: "50%", background: "#D64545", display: "inline-block", marginRight: 5 }} />fault / open complaint</span>
        </span>
      </div>
      <div style={{ padding: 14 }}>
        <div ref={ref} id="map" />
      </div>
      <div className="card-body" style={{ borderTop: "1px solid var(--line)", display: "flex", gap: 14, color: "var(--muted)", fontSize: 12 }}>
        <span><Icon name="map" /> OpenStreetMap tiles · no API key</span>
        <span>{data.wells.length} wells · {data.plants.length} plants · {data.pipelines.length} segments · {data.complaints.length} live complaints plotted</span>
      </div>
    </div>
  );
}
