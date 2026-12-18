// From AiMY UI (@aimy/ambient-background). To update: npx shadcn@latest add @aimy/ambient-background --overwrite
import { cn } from "@/lib/utils"

// The light behind the whole app, below every surface: six soft lights spread over the frame that drift
// slowly on transform only (the visual-identity refresh, REFRESH-LOG 1.8 and 1.9), in each theme's own colours.
// Still under reduced motion. It takes no pointer. AppShell draws it for you; on a page without the shell, put
// it first in <body> and give the app's root a position so it paints above the lights.
//
//   <body><AmbientBackground /><div className="relative">…</div></body>

export function AmbientBackground({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("ambient-bg", className)} data-slot="ambient-background">
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <i key={n} className="ambient-light" />
      ))}
    </div>
  )
}
