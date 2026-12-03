import { CalendarClock } from "lucide-react"
import { Icon } from "@/components/icon"

// A Lucide icon on the type's sizes and stroke. With a label it is said; without one it is hidden from screen readers.
export function Due() {
  return <Icon icon={CalendarClock} size="sm" label="Due date" />
}
