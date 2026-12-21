import { statusLabel, type Status } from "@/lib/docs";
import { cn } from "@/lib/utils";

const styles: Record<Status, string> = {
  planned: "bg-background text-muted-foreground",
  "in-progress": "bg-brand text-brand-foreground",
  ready: "bg-primary text-primary-foreground",
};

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 font-mono text-[11px] tracking-wide uppercase",
        styles[status],
        className,
      )}
    >
      {statusLabel[status]}
    </span>
  );
}
