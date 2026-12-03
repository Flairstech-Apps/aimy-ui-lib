import * as Primitive from "@/lib/select-primitive"

// Use Select (@aimy/select) for a choice from a list. The primitive is for a part the library doesn't have
// that must behave like one: a listbox with arrow keys, typeahead and the chosen option said.
export function StagePicker({ value, onValueChange }: { value: string; onValueChange: (v: string) => void }) {
  return (
    <Primitive.Root value={value} onValueChange={onValueChange}>
      <Primitive.Trigger aria-label="Stage">
        <Primitive.Value />
      </Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content className="rounded-md bg-card p-1">
          <Primitive.Viewport>
            {["Proposal", "Negotiation", "Won"].map((s) => (
              <Primitive.Item key={s} value={s}>
                <Primitive.ItemText>{s}</Primitive.ItemText>
              </Primitive.Item>
            ))}
          </Primitive.Viewport>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
