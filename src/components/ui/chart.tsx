import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function ChartContainer({ className, children, ...props }: ComponentProps<"div">) {
  return <div className={cn("h-[280px] w-full text-sm", className)} {...props}>{children}</div>;
}
