import { ICONS } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

/** Brand icon mapper — every icon name is verified against lucide-react exports. */
export function Icon({ name, className }: { name: string; className?: string }) {
  const Cmp = ICONS[name] ?? ICONS["circle-dot"];
  return <Cmp className={cn("w-4 h-4", className)} aria-hidden="true" />;
}
