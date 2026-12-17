import { Icon } from "./icon";
import { cn } from "@/lib/utils";

export function Card({ className, children, style }: { className?: string; children: React.ReactNode; style?: React.CSSProperties }) {
  return <div className={cn("card", className)} style={style}>{children}</div>;
}

export function CardHead({ title, sub, right }: { title: React.ReactNode; sub?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="card-head">
      <div>
        <h2>{title}</h2>
        {sub ? <div className="sub">{sub}</div> : null}
      </div>
      {right}
    </div>
  );
}

export function PageHead({ title, ctx, actions }: { title: React.ReactNode; ctx?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {ctx ? <div className="ctx">{ctx}</div> : null}
      </div>
      {actions ? <div className="actions">{actions}</div> : null}
    </div>
  );
}

export function Empty({ icon, title, body, children }: { icon: string; title: string; body: string; children?: React.ReactNode }) {
  return (
    <div className="empty">
      <div className="eico"><Icon name={icon} /></div>
      <h3>{title}</h3>
      <p>{body}</p>
      {children ? <div>{children}</div> : null}
    </div>
  );
}

export function Kpi({ label, value, delta, direction, accent, icon }: {
  label: React.ReactNode; value: React.ReactNode; delta?: React.ReactNode; direction?: "up" | "down" | "flat"; accent?: string; icon?: string;
}) {
  return (
    <div className="kpi" style={{ "--kc": accent } as React.CSSProperties}>
      {icon ? <span className="kico"><Icon name={icon} /></span> : null}
      <div style={{ minWidth: 0 }}>
        <div className="lbl">{label}</div>
        <div className="val num">{value}</div>
        {delta ? <div className={cn("delta", direction)}>{delta}</div> : null}
      </div>
    </div>
  );
}
