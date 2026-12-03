import * as Primitive from "@/lib/dialog-primitive"

// Use Dialog (@aimy/dialog) for a dialog. The primitive is for a part the library doesn't have that must
// behave like one: focus moves in and is trapped, Escape closes, focus returns, the page behind is inert.
export function ShortcutsSheet({ children }: { children: React.ReactNode }) {
  return (
    <Primitive.Root>
      <Primitive.Trigger>Keyboard shortcuts</Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Overlay className="fixed inset-0 bg-scrim" />
        <Primitive.Content className="fixed inset-x-4 top-20 rounded-lg bg-card p-6">
          <Primitive.Title className="text-sm font-semibold text-ink">Keyboard shortcuts</Primitive.Title>
          <Primitive.Description className="text-xs text-ink-secondary">Every shortcut on this page.</Primitive.Description>
          {children}
          <Primitive.Close>Close</Primitive.Close>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
