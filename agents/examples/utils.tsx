import { cn } from "@/lib/utils"

// cn joins class names, and a later Tailwind class wins over an earlier one: put the app's className last.
export function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return <section className={cn("rounded-lg border border-edge bg-card p-4", className)}>{children}</section>
}
