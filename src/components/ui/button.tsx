import { cn } from "@/lib/utils";
import { Icon } from "./icon";

type Variant = "primary" | "blue" | "green" | "danger" | "ghost" | "on-dark" | "outline-dark";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-navy text-white hover:bg-navy-2",
  blue: "bg-wasa-blue text-white hover:bg-wasa-blue-2",
  green: "bg-wasa-green text-white hover:bg-wasa-green-2",
  danger: "bg-[#D64545] text-white hover:bg-[#C23C3C]",
  ghost: "bg-white border border-wasa-line-2 text-wasa-ink hover:bg-[#F0F4FA] hover:border-[#C4D2E2]",
  "on-dark": "bg-white text-navy hover:bg-[#EAF1F9]",
  "outline-dark": "bg-transparent border border-white/45 text-white hover:bg-white/10 hover:border-white/70",
};
const sizes: Record<Size, string> = {
  sm: "text-[13px] px-3 py-[7px]",
  md: "text-sm px-[18px] py-[11px]",
  lg: "text-[15px] px-6 py-3.5",
};

export function Button({
  variant = "primary", size = "md", icon, className, children, ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant; size?: Size; icon?: string;
}) {
  return (
    <button
      className={cn(
        "btn inline-flex items-center justify-center gap-2 font-semibold rounded-lg border border-transparent whitespace-nowrap transition-all duration-150 active:translate-y-px disabled:opacity-55 disabled:cursor-not-allowed disabled:translate-none",
        variants[variant], sizes[size], className,
      )}
      {...props}
    >
      {icon ? <Icon name={icon} /> : null}
      {children}
    </button>
  );
}

export function LinkButton({
  href, variant = "primary", size = "md", icon, className, children, ...rest
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string; variant?: Variant; size?: Size; icon?: string;
}) {
  return (
    <a
      href={href}
      className={cn(
        "btn inline-flex items-center justify-center gap-2 font-semibold rounded-lg border border-transparent whitespace-nowrap transition-all duration-150 active:translate-y-px",
        variants[variant], sizes[size], className,
      )}
      {...rest}
    >
      {icon ? <Icon name={icon} /> : null}
      {children}
    </a>
  );
}
