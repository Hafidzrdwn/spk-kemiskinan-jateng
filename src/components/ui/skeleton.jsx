import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-[12px] bg-panel", className)}
      {...props} />
  );
}

export { Skeleton }
