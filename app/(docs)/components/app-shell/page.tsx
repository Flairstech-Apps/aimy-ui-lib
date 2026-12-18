import type { Metadata } from "next"
import { AppShellDemo } from "@/components/docs/shell-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section } from "@/components/docs/page"

export const metadata: Metadata = { title: "App shell" }

export default function Page() {
  return (
    <>
      <PageHeader
        title="App shell"
        lead="The frame every AiMY product sits in: the rail with its head and foot cards, and the page. There is no top bar."
      />
      <Section title="Sales in the shell, at four widths">
        <AppShellDemo />
      </Section>
      <Install
        name="app-shell rail nav-card notification-center"
        exports="AppShell, useShell, Page, PageHead, Rail, RailLink, NavCardHead, NavCardAccount"
      />
      <Section title="Use it">
        <CodeBlock>
          {`<AppShell
  rail={<Rail
    head={<NavCardHead product="Sales" products={products} actions={<><ThemeToggle /><NotificationCenter items={items} /></>} />}
    foldKey="aimy-rail-mini"
    account={<NavCardAccount name="Engy Hassan" role="Account executive">…</NavCardAccount>}
    foot={<RailLink icon={<LayoutGrid />} href="/console">Console</RailLink>}>…</Rail>}>
  <Page><PageHead title="Today" stamp="Read 09:12" /></Page>
</AppShell>`}
        </CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont
            doText="Change a part's form as the shell narrows: a menu, a drawer, the face alone."
            dontText="Hide the products or the rail when there is no room for them."
          />
        </div>
      </Section>
      <Source>
        <p>
          The visual-identity refresh (Nour, 18 Dec: &quot;top nav is removed everywhere now, our new direction is the
          default&quot;), measured from the review build&apos;s Sales. No top bar: the rail opens with a head card
          (AiMY&apos;s mark, the product switcher, the call, the theme and the bell: NavCardHead) and ends with a foot
          card (Console, the fold button and the person with the account menu: NavCardAccount). Folding makes the rail
          88px, remembered. Below 1040px of the shell the rail is a drawer: the head is a small 48px card at the
          page&apos;s top left, 12px down, with the button that opens the drawer (the theme waits in the drawer); the
          page starts 16px under it. Open, the card runs across the drawer&apos;s top. Opening moves focus in; Escape,
          the scrim or the button closes it. A product with many pages puts the nav card (NavCard, or SideNav
          variant=&quot;qa&quot;) in the <code>nav</code> slot instead. The page is Knowledge&apos;s: 1.5rem by 2rem
          padding, a 72.5rem measure. Behind it all is the ambient wash (AmbientBackground), on by default;{" "}
          <code>ambient={"{false}"}</code> leaves the plain ground. Topnav stays for apps that still draw a bar; pass it
          as <code>topnav</code>.
        </p>
      </Source>
      <A11y
        items={[
          "The product switcher is a menu button with the current product marked; the drawer button has aria-expanded and aria-controls; the rail is a named region that takes focus as a drawer; the fold button says what it does; the page has one h1.",
        ]}
      />
    </>
  )
}
