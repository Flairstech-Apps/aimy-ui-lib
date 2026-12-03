import type { Metadata } from "next"
import { RunProblemDemo } from "@/components/docs/run-care-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Run problem" }

export default function Page() {
  return (
    <>
      <PageHeader title="Run problem" lead="When a run goes wrong: whether AiMY only stopped, or did something that needs taking back, and the next move in one click." />
      <Section title="Stopped before it finished, and did something wrong">
        <ThemePair>
          <RunProblemDemo />
        </ThemePair>
      </Section>
      <Install name="run-problem" exports="RunProblem" />
      <Section title="Use it">
        <CodeBlock>{"<RunProblem kind=\"stopped\" task=\"Kestrel's renewal\" reason=\"The CRM didn't answer.\"\n  done={[{ label: \"Read the last three emails\" }]} kept={<p>Dana asked for the same terms.</p>}\n  onRetry={retry} onRetryDifferently={askAnotherWay} onTakeOver={openContract} />\n<RunProblem kind=\"wrong\" task=\"Kestrel's renewal\" reason=\"It moved the wrong deal.\"\n  done={[{ label: \"Moved Harbour Foods to Won\", undo: putBack }]} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Say which kind of wrong it is first: stopped (nothing to take back) or did something wrong (Take back leads)."} dontText={"Show one red error for both, or a stack trace."} />
          <DoDont doText={"Keep what AiMY found and say what it did, each with Undo or Can't be undone."} dontText={"Throw away a half-finished run's results, or offer only Retry."} />
        </div>
      </Section>
      <Source>
        <p>Built from the evidence on agent failures: people trust an agent that wrongly acted far less than one that failed to act, so the wrong-action case leads with taking it back; and people who leave a run want what it found kept and a choice of next move (retry, another way, do it themselves), as in Magentic-UI&apos;s study (2025). The grounds are the notice tints.</p>
      </Source>
      <A11y items={["A labelled region whose name says which kind of problem it is.", "What AiMY did is a list; each Undo is a button with the change beside it."]} />
    </>
  )
}
