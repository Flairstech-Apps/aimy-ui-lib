import * as Primitive from "@/lib/popover-primitive"

// Use Popover (@aimy/popover) for a popover. The primitive is for a part the library doesn't have that
// opens a small panel you can click into, placed beside its trigger and flipped when there's no room.
export function FilterPanel({ children }: { children: React.ReactNode }) {
  return (
    <Primitive.Root>
      <Primitive.Trigger>Filters</Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content side="bottom" align="start" sideOffset={6} className="rounded-md bg-card p-3">
          {children}
          <Primitive.Close>Done</Primitive.Close>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
