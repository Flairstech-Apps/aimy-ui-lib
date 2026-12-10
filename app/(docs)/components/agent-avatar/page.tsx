import type { Metadata } from "next"
import { A11y, Install, Row, Source } from "@/components/docs/component"
import { AgentAvatarDownloads } from "@/components/docs/agent-avatar-demos"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"
import { AimyMark } from "@/registry/aimy/brand/aimy-mark"
import { AgentAvatar } from "@/registry/aimy/brand/agent-avatar"
import { AIMY_AGENTS } from "@/registry/aimy/lib/agent-avatars"

export const metadata: Metadata = { title: "Agent avatar" }

export default function AgentAvatarPage() {
  return (
    <>
      <PageHeader
        title="Agent avatar"
        lead="Each AiMY agent is the AiMY mark on its own gradient: liquid glass in the light theme, holographic chrome in the dark one. The colour tells the agents apart; the mark says it is AiMY."
      />
      <Section title="Agents" lead="Each follows the theme it sits in. Dark is the products' default.">
        <ThemePair>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-x-4 gap-y-5">
            {AIMY_AGENTS.map((a) => (
              <li key={a.id} className="flex items-center gap-3">
                <AgentAvatar agent={a.id} size="lg" label="" />
                <span className="flex flex-col">
                  <span className="text-body font-semibold text-ink">{a.name}</span>
                  <span className="text-meta text-ink-secondary">{a.colourName}</span>
                </span>
              </li>
            ))}
          </ul>
        </ThemePair>
      </Section>
      <Section title="Sizes & shapes" lead="The colour tells agents apart down to 16px, the mark reads from 24px, and chrome reads best from 32px.">
        <ThemePair>
          <div className="flex flex-col gap-5">
            <Row label="round: lists, chats and senders; xs 24, sm 28, md 32, lg 44, xl 64">
              <AgentAvatar agent="talent" size="xs" />
              <AgentAvatar agent="talent" size="sm" />
              <AgentAvatar agent="talent" />
              <AgentAvatar agent="talent" size="lg" />
              <AgentAvatar agent="talent" size="xl" />
            </Row>
            <Row label="tile: beside a product name, and as an app icon">
              <AgentAvatar agent="qa" shape="tile" size="sm" />
              <AgentAvatar agent="qa" shape="tile" />
              <AgentAvatar agent="qa" shape="tile" size="lg" />
              <AgentAvatar agent="qa" shape="tile" size="xl" />
            </Row>
          </div>
        </ThemePair>
      </Section>
      <Section title="Product logos" lead="The agent's glass tile beside the AiMY wordmark and the product's name, on either ground.">
        <ThemePair>
          <div className="flex flex-col gap-5">
            {AIMY_AGENTS.slice(0, 3).map((a) => (
              <div key={a.id} className="flex items-center gap-3">
                <AgentAvatar agent={a.id} shape="tile" look="glass" label="" className="size-12" />
                <span className="flex items-baseline gap-2">
                  <AimyMark variant="word" title="AiMY" className="h-[1.375rem]" />
                  {a.id === "aimy" ? null : <span className="text-2xl leading-none font-medium text-ink">{a.name}</span>}
                </span>
              </div>
            ))}
          </div>
        </ThemePair>
      </Section>
      <Section
        title="Profile photos & app icons"
        lead="Email, Teams and WhatsApp keep one photo in both modes, so it is always the glass look, square and full-bleed: the app crops it to a circle."
      >
        <AgentAvatarDownloads />
      </Section>
      <Install name="agent-avatar agent-avatars" exports="AgentAvatar, agentAvatarSvg, AIMY_AGENTS" />
      <Section title="Use it">
        <CodeBlock>{`import { AgentAvatar } from "@/components/agent-avatar"
import { agentAvatarSvg, agentOutlineSvg } from "@/lib/agent-avatars"

<AgentAvatar agent="sales" />
<AgentAvatar agent="talent" shape="tile" size="lg" />
<AgentAvatar agent="qa" label="" />  {/* its name is written beside it */}

// The files: glass for profile photos, chrome for the dark app icon.
agentAvatarSvg("voice", "glass", { px: 648 })
agentOutlineSvg() // Teams' 32px outline icon only`}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-4">
          <DoDont doText="Give each agent its own colours, from AIMY_AGENTS." dontText="Give one agent another agent's colours, or a flat or outlined tile." />
          <DoDont doText="Use the glass look for every profile photo." dontText="Upload chrome to email, Teams or WhatsApp: they show one photo in both modes." />
          <DoDont doText="Show an agent as the AiMY mark on its tile." dontText="Add a face, initials, a badge, text or sparkles to the tile, or redraw the mark." />
        </div>
      </Section>
      <Source>
        <p>
          The AiMY agent avatars sheet, decided 9 Dec 2026. The drawing is ported from its generator, so{" "}
          <code>agentAvatarSvg()</code> gives the same files it exports, and the mark is <code>MARK_ICON</code> from AimyMark.
          Each lead colour is a token the library already has (<code>--brand</code>, <code>--accent</code>, <code>--err</code>,{" "}
          <code>--warn</code>, <code>--ok</code>, <code>--cyan</code>); coral, gold and green also mean error, warning and done,
          but on an avatar they mean the agent, and status keeps its words and icons. AimyAvatar stays AiMY&apos;s tile on its
          own turns in a conversation, as Knowledge draws it.
        </p>
      </Source>
      <A11y
        items={[
          "The avatar is an image named for the agent's sender name, such as AiMY Sales.",
          "Beside its written name, pass label=\"\" so a screen reader says the name once.",
        ]}
      />
    </>
  )
}
