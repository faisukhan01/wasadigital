import { Icon } from "./icon";
import { cn, rel } from "@/lib/utils";

type ComplaintLike = {
  status: string;
  slaDue?: Date | string;
  slaDueISO?: string;
};

const STATUS_MAP: Record<string, string> = {
  Open: "chip-open", Assigned: "chip-assigned", "In-Progress": "chip-progress",
  Resolved: "chip-resolved", Closed: "chip-closed",
};
const SEV_MAP: Record<string, string> = {
  Critical: "chip-breach", High: "chip-warn", Medium: "chip-navy", Low: "chip-neutral",
};

export function StatusChip({ status }: { status: string }) {
  return (
    <span className={cn("chip", STATUS_MAP[status] ?? "chip-neutral")}>
      <span className="dot" />{status}
    </span>
  );
}

export function SevChip({ severity }: { severity: string }) {
  return <span className={cn("chip", SEV_MAP[severity] ?? "chip-neutral")}>{severity}</span>;
}

/** Live SLA clock — resolved jobs show closure, open ones show breach / hours left. */
export function SlaChip({ complaint }: { complaint: ComplaintLike }) {
  const due = complaint.slaDue ?? complaint.slaDueISO ?? new Date();
  const leftH = (new Date(due).getTime() - Date.now()) / 3600e3;
  if (["Resolved", "Closed"].includes(complaint.status)) {
    return <span className="sla ok"><Icon name="check-circle-2" className="!w-[13px] !h-[13px]" /> closed in SLA</span>;
  }
  if (leftH < 0) {
    return <span className="sla breach"><Icon name="alarm-clock" className="!w-[13px] !h-[13px]" /> breach {rel(due)}</span>;
  }
  if (leftH < 4) {
    return <span className="sla warn"><Icon name="alarm-clock" className="!w-[13px] !h-[13px]" /> {Math.max(1, Math.round(leftH))}h left</span>;
  }
  return <span className="sla ok"><Icon name="alarm-clock" className="!w-[13px] !h-[13px]" /> {Math.round(leftH)}h left</span>;
}

export function Chip({ kind = "neutral", children }: { kind?: string; children: React.ReactNode }) {
  return <span className={cn("chip", `chip-${kind}`)}>{children}</span>;
}
