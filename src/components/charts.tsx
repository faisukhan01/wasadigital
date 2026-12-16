import { TOWNS } from "@/lib/utils";

const CC = { navy: "#003366", blue: "#0066CC", sky: "#4A90E2", green: "#00B894", orange: "#FF8C42", danger: "#D64545", warn: "#E8A33D", muted: "#5A6B80", line: "#E3E9F2", ink: "#0B1F33" };

export type TownRow = { town: string; Open: number; Assigned: number; "In-Progress": number; Resolved: number; Closed: number; total: number };

export function StackedTowns({ rows }: { rows: TownRow[] }) {
  const W = 620, Hh = 300, padL = 118, padB = 34, plotW = W - padL - 16, plotH = Hh - padB - 14;
  const maxV = Math.max(...rows.map((r) => r.total), 10);
  const bh = (plotH / rows.length) * 0.62, gap = plotH / rows.length;
  const segs: [keyof TownRow, string][] = [["Open", CC.orange], ["Assigned", CC.blue], ["In-Progress", CC.sky], ["Resolved", CC.green], ["Closed", "#9AA8BA"]];
  const bars = rows.map((r, i) => {
    const y = 14 + i * gap + (gap - bh) / 2;
    let x = padL;
    const rects = segs.map(([k, c]) => {
      const v = r[k] as number;
      if (!v) return null;
      const w = (v / maxV) * plotW;
      const rect = <rect key={k} x={x.toFixed(1)} y={y.toFixed(1)} width={Math.max(w, 1).toFixed(1)} height={bh.toFixed(1)} rx="2" fill={c}><title>{`${r.town} — ${k}: ${v}`}</title></rect>;
      x += w;
      return rect;
    });
    return (
      <g key={r.town}>
        {rects}
        <text x={padL - 8} y={(y + bh / 2 + 3.5).toFixed(1)} textAnchor="end" fontSize="11" fill={CC.muted} fontFamily="var(--font-ui)">{r.town}</text>
        <text x={(x + 6).toFixed(1)} y={(y + bh / 2 + 3.5).toFixed(1)} fontSize="10.5" fontWeight="600" fill={CC.ink} fontFamily="var(--font-mono)">{r.total}</text>
      </g>
    );
  });
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${Hh}`} style={{ width: "100%", height: "auto" }}>{bars}</svg>
      <div className="legend" style={{ marginTop: 8, paddingLeft: 8 }}>
        {segs.map(([k, c]) => <span key={k}><i style={{ background: c }} />{k}</span>)}
      </div>
    </div>
  );
}

export function Trend({ points }: { points: number[] }) {
  const weeks = points.length;
  const W = 620, Hh = 240, padL = 34, padB = 28, plotW = W - padL - 14, plotH = Hh - padB - 16;
  const maxV = Math.max(...points) + 4;
  const xy = points.map((v, i) => [padL + (i / (weeks - 1)) * plotW, 16 + plotH - (v / maxV) * plotH] as const);
  const line = xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const area = `${line} L ${xy[xy.length - 1][0].toFixed(1)} ${(16 + plotH).toFixed(1)} L ${xy[0][0].toFixed(1)} ${(16 + plotH).toFixed(1)} Z`;
  const grid = [0, 1, 2, 3].map((g) => {
    const y = 16 + (plotH * g) / 3;
    return (
      <g key={g}>
        <line x1={padL} y1={y} x2={W - 14} y2={y} stroke={CC.line} />
        <text x={padL - 6} y={y + 3.5} textAnchor="end" fontSize="10" fill={CC.muted} fontFamily="var(--font-mono)">{Math.round(maxV - (maxV * g) / 3)}</text>
      </g>
    );
  });
  return (
    <svg viewBox={`0 0 ${W} ${Hh}`} style={{ width: "100%", height: "auto" }}>
      <defs>
        <linearGradient id="tgrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={CC.blue} stopOpacity=".18" /><stop offset="1" stopColor={CC.blue} stopOpacity="0" />
        </linearGradient>
      </defs>
      {grid}
      <path d={area} fill="url(#tgrad)" />
      <path d={line} fill="none" stroke={CC.blue} strokeWidth="2.2" strokeLinejoin="round" />
      {xy.map((p, i) => <circle key={i} cx={p[0].toFixed(1)} cy={p[1].toFixed(1)} r="3.2" fill="#fff" stroke={CC.blue} strokeWidth="2"><title>{points[i]} resolved</title></circle>)}
      {xy.filter((_, i) => i % 3 === 0).map((p, i) => <text key={i} x={p[0].toFixed(1)} y={Hh - 8} textAnchor="middle" fontSize="10" fill={CC.muted}>W{weeks - i * 3}</text>)}
    </svg>
  );
}

export function Donut({ counts }: { counts: { cat: string; n: number }[] }) {
  const colors = [CC.orange, CC.blue, CC.danger, CC.sky, CC.warn, "#7B6CF6", CC.green];
  const total = counts.reduce((s, c) => s + c.n, 0);
  const R = 64, r = 40, cx = 84, cy = 84;
  let a0 = -Math.PI / 2;
  const arcs = counts.map((c, i) => {
    const frac = c.n / total, a1 = a0 + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const d = `M${(cx + R * Math.cos(a0)).toFixed(1)} ${(cy + R * Math.sin(a0)).toFixed(1)} A${R} ${R} 0 ${large} 1 ${(cx + R * Math.cos(a1)).toFixed(1)} ${(cy + R * Math.sin(a1)).toFixed(1)} L${(cx + r * Math.cos(a1)).toFixed(1)} ${(cy + r * Math.sin(a1)).toFixed(1)} A${r} ${r} 0 ${large} 0 ${(cx + r * Math.cos(a0)).toFixed(1)} ${(cy + r * Math.sin(a0)).toFixed(1)} Z`;
    const el = <path key={c.cat} d={d} fill={colors[i]} opacity={i % 2 ? 0.85 : 1}><title>{`${c.cat}: ${c.n}`}</title></path>;
    a0 = a1;
    return el;
  });
  return (
    <div style={{ display: "flex", gap: 22, alignItems: "center", flexWrap: "wrap" }}>
      <svg viewBox="0 0 168 168" style={{ width: 168, height: 168, flex: "none" }}>
        {arcs}
        <text x={cx} y={cy - 2} textAnchor="middle" fontSize="22" fontWeight="800" fill={CC.ink} fontFamily="var(--font-display)">{total}</text>
        <text x={cx} y={cy + 14} textAnchor="middle" fontSize="9.5" fill={CC.muted} fontFamily="var(--font-ui)">total · 90 days</text>
      </svg>
      <div style={{ flex: 1, minWidth: 180 }}>
        {counts.map((c, i) => (
          <div className="tariff-row" key={c.cat}>
            <span className="tr-k"><i style={{ width: 9, height: 9, borderRadius: 2, display: "inline-block", background: colors[i], marginRight: 8 }} />{c.cat}</span>
            <span className="tr-v num">{c.n} · {Math.round((c.n / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Spark({ values, color = CC.blue }: { values: number[]; color?: string }) {
  const W = 120, Hh = 34;
  const max = Math.max(...values), min = Math.min(...values);
  const pts = values.map((v, i) => [(i / (values.length - 1)) * W, Hh - 3 - ((v - min) / (max - min || 1)) * (Hh - 8)] as const);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${Hh}`} style={{ width: 110, height: 30, opacity: 0.85 }}>
      <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function heatClass(n: number, max: number): { bg: string; v: string } {
  const f = n / max;
  if (f > 0.75) return { bg: "rgba(214,69,69,.16)", v: "var(--danger)" };
  if (f > 0.5) return { bg: "rgba(232,163,61,.18)", v: "#9A6A14" };
  if (f > 0.25) return { bg: "rgba(0,102,204,.10)", v: "var(--blue-2)" };
  return { bg: "rgba(0,184,148,.10)", v: "var(--green-2)" };
}

export const CHART_CC = CC;
export { TOWNS };
