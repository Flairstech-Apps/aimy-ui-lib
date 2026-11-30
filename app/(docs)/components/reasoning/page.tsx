import type { Metadata } from "next"
import { ReasoningStreamDemo } from "@/components/docs/agent-run-demos"
import { ReasoningDemo } from "@/components/docs/ai1-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Reasoning" }

export default function Page() {
  return (
    <>
      <PageHeader title="Reasoning" lead="How AiMY got to an answer, folded under it, step by step." />
      <Section title="How this was answered, and why a draft reads as it does">
        <ThemePair>
          <ReasoningDemo />
        </ThemePair>
      </Section>
      <Section
        title="A reasoning summary, as it streams"
        lead="When the model provider sends one: above the answer, folded, with its newest sentence in full while it arrives."
      >
        <ThemePair>
          <ReasoningStreamDemo />
        </ThemePair>
      </Section>
      <Install name="reasoning" exports="Reasoning" />
      <Section title="Use it">
        <CodeBlock>
          {'<Reasoning steps={[{ what: "Searched 214 documents", why: "Your question named refunds" }]} />\n<Reasoning text={reasoningFrom(message)} streaming={busy} />'}
        </CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont
            doText="Write each step as something AiMY did, and why."
            dontText="Show raw model reasoning or a token count."
          />
          <DoDont
            doText="Show only the summary the provider sends, folded above the answer; one per model call."
            dontText="Send raw thinking or encrypted reasoning to the browser, or open the summary by default."
          />
        </div>
      </Section>
      <Source>
        <p>
          Knowledge folds &quot;How this was answered&quot; under every answer (<code>.act-log</code>): each step says
          what AiMY did and why. Sales does the same for an email draft (&quot;Why AiMY wrote it this way&quot;). The
          design system&apos;s &quot;Thought for 8s&quot; disclosure is used by neither product, so this follows the
          products: steps a person can check, not a timer. Opens with transitions.dev&apos;s accordion (21). Steps are
          in primary and secondary ink, where Knowledge used faint. The streamed summary follows Agent Lab&apos;s
          Activity (OpenAI&apos;s reasoning summaries, LangChain&apos;s <code>reasoning</code> blocks): only the
          provider&apos;s summary is shown, never raw thinking; it is folded, as LangChain&apos;s pattern recommends, and
          its words shine while they arrive.
        </p>
      </Source>
      <A11y items={["A disclosure button that reports open or closed; the steps are an ordered list."]} />
    </>
  )
}
