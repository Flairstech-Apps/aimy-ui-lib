import type { Metadata } from "next"
import { TerminalDemo } from "@/components/docs/smart-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Terminal output" }

export default function Page() {
  return (
    <>
      <PageHeader title="Terminal output" lead="A command AiMY ran and what it printed." />
      <Section title="A failed test run and a build in progress">
        <ThemePair>
          <TerminalDemo />
        </ThemePair>
      </Section>
      <Install name="terminal-output" exports="TerminalOutput" />
      <Section title="Use it">
        <CodeBlock>{"<TerminalOutput command=\"pnpm test\" output={log} status=\"failed\" exitCode={1} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Say in words whether it is running, finished or failed."} dontText={"Leave the colour codes in the output."} />
        </div>
      </Section>
      <Source>
        <p>AI Elements&apos; Terminal.</p>
      </Source>
      <A11y items={["Its state is a status region; the output can be focused and scrolled from the keyboard."]} />
    </>
  )
}
