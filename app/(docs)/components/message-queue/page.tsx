import type { Metadata } from "next"
import { QueueDemo } from "@/components/docs/agent-steer-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Message queue" }

export default function Page() {
  return (
    <>
      <PageHeader title="Message queue" lead="What a person sends while AiMY is still working waits its turn, and stays theirs to change." />
      <Section title="Send one, then more while AiMY works">
        <ThemePair>
          <QueueDemo />
        </ThemePair>
      </Section>
      <Install name="message-queue" exports="QueuedMessages, useMessageQueue" />
      <Section title="Use it">
        <CodeBlock>{"const queue = useMessageQueue(stream.isLoading, ask)\n<QueuedMessages queue={queue} onSendNow={(id) => { stream.stop(); queue.sendNow(id) }} />\n<Composer onSubmit={(t) => (stream.isLoading ? queue.add(t) : ask(t))} generating={stream.isLoading} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Keep the composer open while AiMY works, and say what waits: \"Sends after this run\"."} dontText={"Block typing until the run ends, or drop what was typed."} />
          <DoDont doText={"Send waiting messages one per run, in the order they were written."} dontText={"Send them all at once into a run that is still going."} />
        </div>
      </Section>
      <Source>
        <p>LangChain&apos;s message queue pattern: input given during a run is held, shown, and sent when the run ends. The rows are the library&apos;s own: an edge, the 3% wash, icon buttons in toolbar form, and a toast with Undo when one is taken out.</p>
      </Source>
      <A11y items={["A section named Waiting to send; its count is announced as it changes.","Each message's buttons say what they do: stop and send now, change it, don't send it."]} />
    </>
  )
}
