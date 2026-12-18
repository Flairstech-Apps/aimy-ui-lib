import type { Metadata } from "next"
import { SideNavGroupsDemo } from "@/components/docs/origin-gaps-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { QaSideNavDemo, SideNavDemo } from "@/components/docs/nav-demos"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Side navigation" }

export default function Page() {
  return (
    <>
      <PageHeader
        title="Side navigation"
        lead="The pages of a product down the left. Sales' tabs are the main form: a few pages at the top of the rail, the one you are on holding AiMY's reading of it. QA's form is the variant, for a product with many pages and nested flows."
      />
      <Section title="Which one">
        <ul data-ai="li" className="flex max-w-[46rem] list-disc flex-col gap-2 ps-5 text-body text-ink">
          <li>
            <b>Sales&apos; tabs (the default)</b> for a product with a few pages to move between, four or five. They sit
            in the first card of the <code className="font-mono">Rail</code>, above its doors, so the rail stays one
            short thing to read. Most AiMY products are this.
          </li>
          <li>
            <b>QA&apos;s form (variant=&quot;qa&quot;)</b> for a product with many pages and nested flows, where each
            page needs its own headline figures and the list has to fold to icons: Knowledge&apos;s nav card with
            QA&apos;s findings. It is its own column in AppShell&apos;s <code className="font-mono">nav</code> slot. QA
            and User Management use it.
          </li>
          <li>Never both in one product, and never QA&apos;s form for a handful of pages.</li>
        </ul>
      </Section>
      <Section title="Sales' tabs, in the rail">
        <SideNavDemo />
        <p data-ai="p" className="mt-3 max-w-[46rem] text-meta text-ink-secondary">
          Click a tab: its reading opens while the last one shuts. There is no top bar: the rail&apos;s head card holds
          AiMY&apos;s mark, the product switcher, the call, theme and bell, and its foot card Console, the fold button
          and the person, as the review&apos;s Sales draws them. Fold the rail from its foot to an 88px strip of icons,
          remembered; point at an icon for its peek. Below 1040px of the shell the rail is a drawer and opens whole.
        </p>
      </Section>
      <Section title="Variant: QA's pages, open and collapsed">
        <QaSideNavDemo />
        <p data-ai="p" className="mt-3 max-w-[46rem] text-meta text-ink-secondary">
          Knowledge&apos;s card with QA&apos;s findings: point at a page with AiMY&apos;s mark to read what it found,
          and fold the card from the button at its foot, then point at an icon. Narrow the shell (820) and it is
          Knowledge&apos;s narrow form: a small card at the top left opens the card as a drawer, and the foot&apos;s
          button closes it. In this demo it goes narrow below 900px; in an app it is 1100px.
        </p>
      </Section>
      <Section
        title="Groups, in a fixed order"
        lead={`With order="fixed", each page's group opens with a heading; collapsed, a gap stands between the groups.`}
      >
        <ThemePair>
          <SideNavGroupsDemo />
        </ThemePair>
      </Section>
      <Install name="side-nav" exports="SideNav, SideNavRead, SideNavPage, SideNavFinding" />
      <Section title="Use it">
        <CodeBlock>
          {
            'const pages: SideNavPage[] = [\n  { id: "today", label: "Today", href: "/", icon: <Sun />, current: true,\n    read: (\n      <SideNavRead state="staged" action={{ label: "Show the 5", onClick: showCallbacks }}>\n        <b>5 people</b> asked to be called back, across your 9 campaigns.\n      </SideNavRead>\n    ) },\n  { id: "contacts", label: "Contacts", href: "/contacts", icon: <Users />, badge: 109 },\n  { id: "campaigns", label: "Campaigns", href: "/campaigns", icon: <Flag />, badge: 9 },\n]\n\n<AppShell topnav={<Topnav … />} rail={\n  <Rail foot={…}>\n    <SideNav pages={pages} label="Sales pages" />\n    <RailDoors>…</RailDoors>\n  </Rail>\n}>\n  <Page>…</Page>\n</AppShell>'
          }
        </CodeBlock>
        <p data-ai="p" className="mt-3 max-w-[46rem] text-meta text-ink-secondary">
          Give each page its <code className="font-mono text-ink">read</code>: only the current one shows, and keeping
          the others lets a change of page close one while the next opens. The reading&apos;s state is one of the six
          work states, in Sales&apos; words; <code className="font-mono text-ink">tone</code> paints it err, warn or ok.
        </p>
        <p data-ai="p" className="mt-4 max-w-[46rem] text-meta text-ink-secondary">
          The QA variant, in its own column:
        </p>
        <div className="mt-3">
          <CodeBlock>
            {
              'const pages: SideNavPage[] = [\n  { id: "dashboard", label: "Dashboard", href: "/", icon: <LayoutGrid />, current: true,\n    badge: 2, tip: "29 points below target",\n    findings: [{ fig: "29", text: "points below target", active: true }] },\n  { id: "reviews", label: "Reviews", href: "/reviews", icon: <Settings2 />, badge: 12,\n    findings: [{ fig: "12", text: "calls waiting", href: "/reviews", bar: 0.62 }] },\n  { id: "settings", label: "Settings", href: "/settings", icon: <Settings /> },\n]\n\n<AppShell topnav={null} nav={<SideNav variant="qa" pages={pages} title="QA" label="QA pages" actions={…} back={…} account={…} />}>\n  <Page>…</Page>\n</AppShell>'
            }
          </CodeBlock>
        </div>
        <p data-ai="p" className="mt-3 max-w-[46rem] text-meta text-ink-secondary">
          Findings are optional: without them each page is one line. Pass{" "}
          <code className="font-mono text-ink">onNavigate</code> to either form to route with your app&apos;s router
          instead of following the link.
        </p>
        <p data-ai="p" className="mt-3 max-w-[46rem] text-meta text-ink-secondary">
          QA&apos;s form moves the page you are on to the top, to lead with its findings. With no findings to lead with,
          pass <code className="font-mono text-ink">order=&quot;fixed&quot;</code>: the pages stay in the order given,
          open and collapsed, and the current one keeps its card and &ldquo;You&apos;re here&rdquo; in its own place, so
          the list never reshuffles under someone&apos;s pointer.
        </p>
        <p data-ai="p" className="mt-3 max-w-[46rem] text-meta text-ink-secondary">
          <code className="font-mono text-ink">here=&#123;false&#125;</code> drops the &ldquo;You&apos;re here&rdquo;
          word from the current page&apos;s card (User Management does); a string says another word. The page stays
          marked as the current one for screen readers either way.
        </p>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont
            doText="Use Sales' tabs for a few pages, at the top of the rail, with AiMY's reading of the page you are on."
            dontText="Reach for QA's column because it looks fuller. It is for many pages and nested flows."
          />
          <DoDont
            doText="Write the reading as one sentence about that page's set, with the numbers in bold and one way in."
            dontText="Repeat the page's title in the reading, or fill it with every number the page has."
          />
          <DoDont
            doText="In QA's form, give each page its one or two figures that need someone, in words: 12 calls waiting for review."
            dontText="Hide either form on a narrow screen. Sales' goes into the rail's drawer; QA's collapses and opens as one."
          />
        </div>
      </Section>
      <Source>
        <p>
          Sales&apos; tabs: <code>railNav</code> and <code>tabRead</code> in <code>assets/bdr.js</code> and section 111
          of <code>assets/bdr.css</code> (Sales d24d176). A card (6px padding, the card border, radius 2xl, the small
          shadow and a 1px inner highlight) with a 40px pill row per page: icon 16px, name, and the count in tabular
          figures. The page you are on is the tinted block, QA&apos;s current section (a radial and a linear accent
          wash, a 42% accent edge), its icon and count in the accent ink, and it opens to hold AiMY&apos;s reading: the
          state in capitals in its tone, the sentence at 14px, the figures as pills and a full-width pill button.
          Changing page closes the old reading while the new one opens, grid rows 0fr to 1fr over 250ms with the tint
          crossfading. Changed: the rows are links (Sales uses buttons carrying a script), and every page&apos;s reading
          stays in the page, shut and inert, so React needs no timers for the accordion.
        </p>
        <p className="mt-3">
          QA&apos;s form, since the visual-identity refresh (Nour, 18 Dec: &quot;the QA variant is same as knowledge but
          with more data and actions&quot;): Knowledge&apos;s nav card (NavCard, measured from the review build) in
          every part and place, the product and its switcher with the theme and bell at the top, the way back and the
          fold button in the foot, the person under it. What QA adds: the current page&apos;s findings under it, each a
          figure and its words leading to its action; any other page with findings carries AiMY&apos;s mark, whose words
          show in a bubble under it on hover; folded, a dot on the icon and a peek beside it with the name, what AiMY
          found and &quot;Open&quot;. The head&apos;s count of insights, the &quot;You&apos;re here&quot; word and the
          count badges are gone (a count with nothing to do is a static figure). It started from QA&apos;s{" "}
          <code>assets/aimy-rail.css</code> and <code>aimy-rail.js</code> (QA origin/main 9911c5e). Below 1100px it
          stays folded and opens as a drawer over a scrim.
        </p>
      </Source>
      <A11y
        items={[
          "Both forms are a named nav, and the current page is marked aria-current.",
          "Sales' tabs are links; the shut readings are inert, so neither the keyboard nor a screen reader meets them. The reading's action is a button that says what it opens.",
          "QA's folded icons are links named with the page and its figure, and say so when you are on that page; the peek beside an icon also opens on keyboard focus and closes on Escape. The fold button says what it does and carries aria-expanded; the drawer is a named region, inert while closed.",
        ]}
      />
    </>
  )
}
