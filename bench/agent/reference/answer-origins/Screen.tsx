import { AnswerOrigin, AnswerPart } from "@/components/answer-origin"
import { Message } from "@/components/message"

export default function Screen() {
  return (
    <Message speaker="aimy">
      <AnswerOrigin origin="unreachable" detail="the pricing service" />
      <AnswerPart origin="tool" detail="the CRM">Kestrel&apos;s contract ends on 31 December.</AnswerPart>
      <AnswerPart origin="sources" detail="the Renewals policy">Same-terms renewals need no approval.</AnswerPart>
      <AnswerPart origin="knowledge">Start the conversation about a month before the end date.</AnswerPart>
    </Message>
  )
}
