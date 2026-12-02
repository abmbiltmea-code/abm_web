import { cn } from "@/lib/utils";

// Brand spinner for the CMS: page switches (loading.tsx) and data loading (AdminLoadable).
export default function AdminLoader({
  label = "Loading",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-24",
        className,
      )}
    >
      <span className="relative flex h-12 w-12">
        <span className="absolute inset-0 rounded-full border-[3px] border-black/[0.08]" />
        <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-r-secondary/60 border-t-primary" />
      </span>
      <span className="text-[13px] font-medium tracking-wide text-secondary/60">
        {label}…
      </span>
    </div>
  );
}
