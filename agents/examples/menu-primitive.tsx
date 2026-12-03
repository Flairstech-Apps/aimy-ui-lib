import * as Primitive from "@/lib/menu-primitive"

// Use Menu (@aimy/menu) for a menu. The primitive is for a part the library doesn't have that must
// behave like one: arrow keys, Home and End, typeahead, Escape, focus back on the trigger.
export function RowMenu({ onArchive, onRename }: { onArchive: () => void; onRename: () => void }) {
  return (
    <Primitive.Root>
      <Primitive.Trigger aria-label="More for Kestrel Logistics">More</Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content align="end" className="rounded-md bg-card p-1">
          <Primitive.Item onSelect={onRename}>Rename Kestrel Logistics</Primitive.Item>
          <Primitive.Separator />
          <Primitive.Item onSelect={onArchive}>Archive Kestrel Logistics</Primitive.Item>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
