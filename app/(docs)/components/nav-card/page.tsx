import type { Metadata } from "next"
import { A11y, Install, Source } from "@/components/docs/component"
import { NavCardDemo, NavCardShellDemo } from "@/components/docs/nav-card-demos"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Nav card" }

export default function NavCardPage() {
  return (
    <>
      <PageHeader
        title="Nav card"
        lead="The side nav as a floating card that holds the whole chrome: the product, the pages, what AiMY noticed, the way back and the account, folding to a strip of icons."
      />
      <Section
        title="Open and folded"
        lead="Hover a page with AiMY's mark, open Sources, open Recent filters, then fold it from the foot."
      >
        <ThemePair>
          <NavCardDemo />
        </ThemePair>
      </Section>
      <Section
        title="In the shell, at three widths"
        lead="Below 1040px of the shell the card is a drawer: the small card at the top left opens it, and runs across its top while it is open."
      >
        <NavCardShellDemo />
      </Section>
      <Install name="nav-card" exports="NavCard, NavCardHead, NavCardAction, NavCardBack, NavCardAccount" />
      <Section title="Use it">
        <CodeBlock>{`<NavCard
  sections={[{ items: [{ id: "docs", label: "Documents", icon: <FileText />, note: "128" }] }]}
  current={page}
  onSelect={go}
  head={<NavCardHead product="Console" onSwitch={switcher} actions={<NavCardAction label="Notifications" icon={<Bell />} dot />} />}
  back={<NavCardBack icon={<MessageSquare />} onClick={chat}>Back to chat</NavCardBack>}
  account={<NavCardAccount name={me.name} role={me.role} avatar={<img src={me.photo} alt="" />} />}
/>`}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont
            doText="Say what needs someone on a line under the name: 2 need you today."
            dontText="Add a dot, a badge or an AiMY can fix label beside the name."
          />
          <DoDont
            doText="Keep the note quiet: a count or a time."
            dontText="Put a sentence or an action in the note."
          />
        </div>
      </Section>
      <Source>
        <p>
          The visual-identity refresh, your direction B of three (drafted from a quiet list, status lines and
          needs-you-first references), shell B, with the recent filters (<code>REFRESH-LOG.md</code> 1.23). Every value
          is measured from the review build&apos;s Knowledge console at 1536px, open, folded and with a group open, in
          both themes. The card holds what the top bar held: the product switcher, the theme, the bell and the account.
          The fold is remembered under <code>foldKey</code>.
        </p>
      </Source>
      <A11y
        items={[
          "A nav landmark; the current page is aria-current. What AiMY noticed is part of the row's name, so it is read with it. Folded, every name is still read and each icon has its name and note as a title.",
          "A group's row and Recent filters are buttons with aria-expanded; the fold button says Collapse or Expand.",
        ]}
      />
    </>
  )
}
