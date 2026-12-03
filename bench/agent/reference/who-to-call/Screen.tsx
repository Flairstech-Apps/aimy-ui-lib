import { Phone } from "lucide-react"
import { Message } from "@/components/message"
import { RankedList, type RankedItem } from "@/components/ranked-list"
import { toast, Toaster } from "@/components/toast"
import { WidgetFrame } from "@/components/widget-frame"

const TO_CALL: RankedItem[] = [
  { id: "dana", title: "Dana Whitfield", details: "Kestrel Logistics, £48,000 renewal", reason: "Her contract renews in 21 days and she hasn't seen the new terms yet.", match: 94 },
  { id: "youssef", title: "Youssef Amin", details: "Harbour Foods, buyer", reason: "He asked you to call him back this morning and you missed it.", match: 89 },
  { id: "mariam", title: "Mariam Farouk", details: "Delta Textiles, finance director", reason: "She replied to last week's email asking for the price for 200 seats.", match: 82 },
  { id: "omar", title: "Omar Nabil", details: "Nile Pharma, operations", reason: "He opened your proposal 3 times since Monday and hasn't answered.", match: 76 },
  { id: "salma", title: "Salma Fathy", details: "Orion Telecom, head of sales", reason: "Her trial ends on Friday and her team used it every day.", match: 71 },
]

export default function Screen() {
  const me = { name: "Engy Hassan" }
  const open = (item: RankedItem) => toast(`Opened ${item.title}`)
  return (
    <div className="flex flex-col gap-4 p-6">
      <Message speaker="user" author={me}>
        Who should I call today?
      </Message>
      <Message speaker="aimy">
        <p>Start with Dana: her renewal is the biggest and the soonest. The other four each did something this week that is worth a call.</p>
        <WidgetFrame
          icon={<Phone aria-hidden="true" />}
          title="People to call today"
          meta="5, best first"
          onOpen={() => toast("Opened in the canvas")}
          more={{ label: "Show all 34 contacts", onClick: () => toast("Opened in the canvas") }}
          flush
        >
          <RankedList label="People to call today" items={TO_CALL} onOpen={open} />
        </WidgetFrame>
      </Message>
      <Toaster />
    </div>
  )
}
