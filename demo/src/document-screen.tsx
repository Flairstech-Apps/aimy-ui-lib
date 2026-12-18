import { Bell, Check, ExternalLink, FileText, MessageSquare, RefreshCw, Share2, Sun } from "lucide-react"
import { useState } from "react"
import { AppShell, Page } from "@/components/app-shell"
import {
  DocBarAction,
  DocBody,
  DocByline,
  DocComments,
  DocEdited,
  DocHead,
  DocInsights,
  DocNotice,
  DocPage,
  DocRail,
  DocRailFoot,
  DocRecord,
  DocTitle,
  DocVersions,
  RailAction,
  RailActions,
  RailBlock,
  RailFacts,
  RailLinks,
  RailProp,
  RailProps,
  RailTags,
  type DocComment,
} from "@/components/document"
import { NavCard, NavCardAccount, NavCardAction, NavCardHead } from "@/components/nav-card"
import { toast } from "@/components/toast"
import type { Version } from "@/components/version-list"
import { useTheme } from "@/hooks/use-theme"

// The review build's Knowledge document (aimy-refresh-review, "Refund eligibility — EU customers"), word for word,
// so the library's document can be laid beside it at 1536px. Open with ?screen=document.
const ACTIVATED =
  "An activated item is out of scope for a refund and in scope for warranty. If the customer's complaint is that the product does not work, route it to the warranty process rather than declining it — the two are different remedies for different problems, and declining a fault as a late refund is the most common mishandling of this\u00a0policy."
const EXCEPTIONS =
  "Support may grant a goodwill credit outside the window without approval up to the value of one seat-month. Anything above that needs the policy owner. Every exception is logged against the account so the pattern is visible at renewal — an account with three goodwill credits is a signal, not three unrelated\u00a0incidents."

function Body() {
  return (
    <DocBody>
      <p>
        A customer on the EU storefront may return a purchase for a full refund within{" "}
        <strong>30 days of the purchase date</strong>, provided the item has not been activated. The window runs from
        purchase, not from delivery, and it does not pause while an item is in&nbsp;transit.
      </p>
      <h3>What counts as activation</h3>
      <p>
        An item is activated the first time its licence key is redeemed, its seat is assigned to a named user, or its
        trial is converted. Activation is recorded against the order and is visible to support on the account timeline.
        Once it appears there, the refund window is closed regardless of how many days&nbsp;remain.
      </p>
      <ul>
        <li>
          <strong>Licence keys</strong> — redeemed is activated, even if the customer never signed in&nbsp;afterwards.
        </li>
        <li>
          <strong>Seats</strong> — assigning a seat activates it. Unassigning does not reverse&nbsp;this.
        </li>
        <li>
          <strong>Trials</strong> — a converted trial is activated on the conversion date, not on the trial&nbsp;start.
        </li>
      </ul>
      <h3>What happens after activation</h3>
      <DocEdited
        before={ACTIVATED}
        after={
          <>
            An activated item is out of scope for a refund and in scope for warranty. If the customer&apos;s complaint
            is that the product does not work, route it to the warranty process <ins>(Warranty process — EU) </ins>
            rather than declining it — the two are different remedies for different problems, and declining a fault as a
            late refund is the most common mishandling of this policy.
          </>
        }
      >
        <p>{ACTIVATED}</p>
      </DocEdited>
      <h3>Exceptions</h3>
      <DocEdited
        before={EXCEPTIONS}
        after={
          <>
            Support may grant a goodwill credit outside the window without approval up to the value of one seat-month.
            Anything above that needs the policy owner<ins>, and the credit is logged before it is promised</ins>. Every
            exception is logged against the account so the pattern is visible at renewal — an account with three
            goodwill credits is a signal, not three unrelated incidents.
          </>
        }
      >
        <p>{EXCEPTIONS}</p>
      </DocEdited>
      <blockquote>
        An exception is a decision about one customer. It does not change the policy, and it must not be cited back as
        though it&nbsp;did.
      </blockquote>
      <h3>What support may confirm</h3>
      <ul>
        <li>The purchase date, and therefore the last day of the&nbsp;window.</li>
        <li>Whether the item shows as activated, and on what&nbsp;date.</li>
        <li>That an activated item is handled under warranty&nbsp;instead.</li>
      </ul>
      <p>
        Support may not confirm whether an exception will be granted before it has been. Saying &quot;that should be
        fine&quot; and then declining is the single largest driver of escalation on this&nbsp;policy.
      </p>
    </DocBody>
  )
}

const COMMENTS: DocComment[] = [
  {
    id: "c1",
    author: "A. Mahfouz",
    time: "2 days ago",
    quote: "route it to the warranty process rather than declining it",
    text: "@N. Wael The exception needs to name the warranty article explicitly — support keeps landing here and then having to search again.",
    replies: [
      { id: "r1", author: "O. Said", time: "yesterday", text: "I have an edit waiting for review that names it." },
    ],
  },
]

const VERSIONS: Version[] = [
  {
    id: "3",
    n: 3,
    label: "Took Confluence's change",
    author: "AiMY",
    how: "re-synced",
    time: "14 Jan 2026",
    ai: true,
    current: true,
  },
  { id: "2", n: 2, label: "Named the warranty route", author: "A. Mahfouz", how: "edited here", time: "2 Dec 2025" },
  { id: "1", n: 1, label: "First copy", author: "AiMY", how: "first ingestion", time: "15 Jun 2025", ai: true },
]

const go = (what: string) => () => toast(`Opens ${what}`)

function Theme() {
  const { theme, toggle } = useTheme()
  return (
    <NavCardAction
      label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
      icon={<Sun />}
      onClick={toggle}
      hideInSmallCard
    />
  )
}

export function DocumentScreen() {
  const [tags, setTags] = useState(["refunds", "eu", "policy"])
  const [comments, setComments] = useState(COMMENTS)
  return (
    <AppShell
      nav={
        <NavCard
          docked
          sections={[]}
          head={
            <NavCardHead
              product="Console"
              onSwitch={go("the products")}
              actions={
                <>
                  <Theme />
                  <NavCardAction label="Notifications" icon={<Bell />} dot onClick={go("the notifications")} />
                </>
              }
            />
          }
          account={<NavCardAccount name="Nour Wael" role="Product Design" />}
        />
      }
    >
      <Page>
        <DocPage
          back={{ label: "All documents", onClick: go("all documents") }}
          end={
            <>
              <DocBarAction label="Share" icon={<Share2 />} iconOnly onClick={go("sharing")} />
              <DocBarAction
                label="Comments"
                icon={<MessageSquare />}
                iconOnly
                count={1}
                countLabel="1 open"
                onClick={go("the comments")}
              />
              <DocBarAction label="Turn it down" onClick={go("turning it down")} />
              <DocBarAction label="Approve and publish" icon={<Check />} tone="brand" onClick={go("publishing")} />
            </>
          }
          rail={
            <DocRail
              foot={<DocRailFoot onReport={() => toast("Reported")} onArchive={() => toast("Archive asks first")} />}
            >
              <DocInsights
                items={[
                  {
                    id: "i1",
                    text: "Confluence changed it 157 days after our copy.",
                    action: { label: "Re-sync them", onClick: go("the re-sync") },
                  },
                ]}
              />
              <RailBlock title="What it is">
                <RailProps
                  status={<RailProp label="Status" value="Automatic" why="The source changed after our copy." />}
                >
                  <RailProp label="Owner" value="A. Mahfouz" />
                  <RailProp label="Type" value="Article" />
                  <RailProp label="Client" value="None" />
                  <RailProp label="Product" value="Copilot" />
                  <RailProp label="Region" value="EMEA" />
                  <RailProp label="Collections" value="Policies" />
                  <RailProp label="Groups" value="QA Reviewers +1" />
                  <RailProp label="Audience" value="Admins +1" />
                  <RailTags
                    label="Tags"
                    tags={tags}
                    onRemove={(t) => setTags((all) => all.filter((x) => x !== t))}
                    onAdd={(t) => setTags((all) => [...all, t])}
                  />
                  <RailTags label="Services" tags={[]} onAdd={() => {}} placeholder="none — add one" />
                </RailProps>
              </RailBlock>
              <RailBlock title="What it connects to" count={4}>
                <RailLinks
                  groups={[
                    {
                      phrase: "Disagrees with",
                      links: [
                        { id: "a", label: "Returns FAQ — activated items", by: "AiMY, 18 Jul", onUnlink: () => {} },
                      ],
                    },
                    {
                      phrase: "Related to",
                      links: [
                        { id: "b", label: "Warranty process — EU", by: "A. Mahfouz, 20 Jun", onUnlink: () => {} },
                      ],
                    },
                    {
                      phrase: "Answers",
                      links: [
                        {
                          id: "c",
                          label: "#48120 — Refund declined after activation",
                          by: "A. Mahfouz, 19 Jul",
                          onUnlink: () => {},
                        },
                      ],
                    },
                    {
                      phrase: "Replaces",
                      links: [
                        {
                          id: "d",
                          label: "Refund eligibility — EU customers (2024 terms)",
                          by: "A. Mahfouz, 1 Apr",
                          onUnlink: () => {},
                        },
                      ],
                    },
                  ]}
                />
                <RailActions>
                  <RailAction tone="aimy" onClick={go("connecting")}>
                    Connect it to documents
                  </RailAction>
                </RailActions>
              </RailBlock>
              <RailBlock title="Where it came from">
                <RailFacts
                  lead={{ text: "Ingested 15 Jun 2025", ago: "14 months ago" }}
                  lines={[
                    { text: "Created in Confluence 25 Feb 2025" },
                    { text: "Confluence changed it 20 Jun 2026", tone: "err" },
                    { text: "Cited 210 times in 90 days — last 2 days ago" },
                  ]}
                >
                  <RailActions>
                    <RailAction icon={<ExternalLink aria-hidden="true" />} href="#confluence">
                      Open in Confluence
                    </RailAction>
                    <RailAction icon={<RefreshCw aria-hidden="true" />} tone="brand" onClick={go("the re-sync")}>
                      Re-sync from Confluence
                    </RailAction>
                    <RailAction tone="aimy" onClick={go("another source")}>
                      Find another source
                    </RailAction>
                  </RailActions>
                </RailFacts>
              </RailBlock>
            </DocRail>
          }
        >
          <DocHead
            notice={
              <>
                <DocNotice kind="review" compare={go("the compare")} waiting="Waiting 2 days">
                  <strong>O. Said changed 2 paragraphs.</strong> To ask for a change, select words and choose Comment.
                </DocNotice>
                <DocNotice kind="outdated">
                  Confluence changed after our copy. Still used in answers, and answers say so.
                </DocNotice>
              </>
            }
            byline={
              <DocByline
                type={{ icon: <FileText aria-hidden="true" />, label: "Article" }}
                owner={{ name: "A. Mahfouz", onClick: go("A. Mahfouz") }}
                source={{ label: "Confluence", href: "#confluence" }}
                collection={{ name: "Policies", onClick: go("Policies") }}
                versions={<DocVersions updated="14 Jan 2026" versions={VERSIONS} onOpen={() => {}} />}
              />
            }
            note="Not your document. Your edit is recorded against your name."
          />
          <DocTitle>Refund eligibility — EU customers</DocTitle>
          <Body />
          <DocRecord rows={[{ label: "Applies to", value: "EU storefront · all plans" }]} />
          <DocComments
            comments={comments}
            onAdd={(text) =>
              setComments((c) => [...c, { id: String(Date.now()), author: "Nour Wael", time: "Just now", text }])
            }
            onReply={go("a reply")}
            onResolve={(id) => setComments((c) => c.filter((x) => x.id !== id))}
          />
        </DocPage>
      </Page>
    </AppShell>
  )
}
