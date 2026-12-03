import type { Metadata } from "next"
import { ShortcutsDemo } from "@/components/docs/smart-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Shortcuts" }

export default function Page() {
  return (
    <>
      <PageHeader title="Shortcuts" lead="Keyboard shortcuts written once, shown and announced right everywhere." />
      <Section title="A shortcut shown and heard right on every platform">
        <ThemePair>
          <ShortcutsDemo />
        </ThemePair>
      </Section>
      <Install name="shortcuts" exports="formatShortcut, ariaKeyshortcuts, matchesShortcut, useShortcut, useAvoidKeyboard" />
      <Section title="Use it">
        <CodeBlock>{"useShortcut(\"mod+k\", () => setOpen(true))\n<Button aria-keyshortcuts={ariaKeyshortcuts(\"mod+k\")}>Search <Kbd keys={formatShortcut(\"mod+k\").split(\" \")} /></Button>\nuseAvoidKeyboard()   // then: bottom: calc(1rem + var(--safe-bottom) + var(--keyboard-inset, 0px))"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Write mod for Command or Ctrl, once."} dontText={"Show Ctrl on a Mac."} />
        </div>
      </Section>
      <Source>
        <p>Vercel UI SDK&apos;s matchesShortcut, formatShortcut and bindAvoidKeyboard.</p>
      </Source>
      <A11y items={["aria-keyshortcuts tells screen readers the shortcut; unmodified shortcuts never fire while the person types in a field."]} />
    </>
  )
}
