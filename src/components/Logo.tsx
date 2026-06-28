import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-baseline", className)}>
      <span className="italic text-brand-deep">elogi</span>
      <span className="text-ai">AI</span>
    </span>
  );
}
