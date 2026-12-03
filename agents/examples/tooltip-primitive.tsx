import * as Primitive from "@/lib/tooltip-primitive"

// Use Tooltip (@aimy/tooltip) for a tooltip. The primitive is for a part the library doesn't have that
// needs a short hint on hover and focus, never something you click into.
export function Hint({ label, children }: { label: string; children: React.ReactElement }) {
  return (
    <Primitive.Provider>
      <Primitive.Root>
        <Primitive.Trigger asChild>{children}</Primitive.Trigger>
        <Primitive.Portal>
          <Primitive.Content side="top" sideOffset={6} className="rounded-sm bg-raised px-2 py-1 text-2xs text-ink">
            {label}
          </Primitive.Content>
        </Primitive.Portal>
      </Primitive.Root>
    </Primitive.Provider>
  )
}
