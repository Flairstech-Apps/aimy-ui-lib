import type { Metadata } from "next"
import { RunStatusDemo } from "@/components/docs/agent-steer-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Run status" }

export default function Page() {
  return (
    <>
      <PageHeader title="Run status" lead="Where a run stands, asked without stopping it, and shown again when the person comes back." />
      <Section title="What is AiMY doing, and a run that outlives the screen">
        <ThemePair>
          <RunStatusDemo />
        </ThemePair>
      </Section>
      <Install name="run-status" exports="RunStatus, RunBanner" />
      <Section title="Use it">
        <CodeBlock>{"<RunStatus plan={plan} steps={steps} waiting={review.length} running={stream.isLoading} />\n<RunBanner state=\"waiting\" task=\"Kestrel's renewal\" since={askedAt} onOpen={openCanvas} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Answer from the plan, the steps and what waits on the person."} dontText={"Guess what the run will do, or stop it to ask."} />
          <DoDont doText={"On return, say the run is still going or needs an answer, with the one action that takes the person there."} dontText={"Lose a run on reload, or hide a waiting question in a list."} />
        </div>
      </Section>
      <Source>
        <p>Agent Lab&apos;s agent-behavior skill answers status questions only from the current task, the plan and the tool activity, and says when it can&apos;t; LangChain&apos;s join and rejoin pattern keeps a run going when the page reloads. The banner&apos;s grounds are the notice tints.</p>
      </Source>
      <A11y items={["The answer is a status region, read out when it appears.","The banner is a status region; how long it has waited is in words."]} />
    </>
  )
}
