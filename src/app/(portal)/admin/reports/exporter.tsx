"use client";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

type Row = { town: string; total: number; resolved: number; breaches: number; rate: number };

function download(name: string, content: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function ReportsExporter({
  townRows, label, inline = false,
}: {
  townRows: Row[]; label?: string; inline?: boolean;
}) {
  const toast = useToast();
  const name = (label ?? "complaints-by-town").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const exportCsv = () => {
    const csv = [
      ["Town", "Total", "Resolved", "Breaches", "Rate"],
      ...townRows.map((r) => [r.town, r.total, r.resolved, r.breaches, `${r.rate}%`]),
    ].map((r) => r.join(",")).join("\n");
    download(`wasa-${name}.csv`, csv);
    toast("success", "Export ready", `wasa-${name}.csv downloaded from the live dataset.`);
  };
  if (inline) return <button className="copy" style={{ fontSize: 11, fontWeight: 700, color: "var(--blue)", border: "1px solid var(--line-2)", borderRadius: 6, padding: "5px 9px", background: "#fff" }} onClick={exportCsv}>CSV</button>;
  return <Button variant="blue" size="sm" icon="download" onClick={exportCsv}>Export CSV</Button>;
}
