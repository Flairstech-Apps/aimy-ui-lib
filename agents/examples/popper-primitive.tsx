// The popper places a floating panel beside its anchor and flips it when there's no room. It is the
// placement inside the popover, tooltip, menu and select primitives: use one of those (or the parts built
// on them: Popover, Tooltip, Menu, Select), not the popper on its own.
import * as Popover from "@/lib/popover-primitive"

export function Placed({ children }: { children: React.ReactNode }) {
  return (
    <Popover.Root>
      <Popover.Trigger>Details</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content side="right" align="center" collisionPadding={8}>
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
