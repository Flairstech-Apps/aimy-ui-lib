import type { Metadata } from "next"
import { Code, CodeBlock, PageHeader, Section } from "@/components/docs/page"

export const metadata: Metadata = { title: "Tools for AI agents" }

const SITE = "https://aimy-ui-lib.aimy.flairstech.com"

const SKILLS: [string, string][] = [
  [
    "aimy-ui",
    "The rules every AiMY screen follows, and which component to use for what. Your agent reads it whenever it builds AiMY UI.",
  ],
  [
    "aimy-ui-build",
    "Builds a screen, panel or flow from a screenshot, a mock-up or a description, from library parts only, and stops at a gap instead of inventing a component.",
  ],
  [
    "aimy-ui-review",
    "Checks a screen or a diff against the rules (doctrine, accessibility, writing) and reports each break with the file, what a person would notice, and the fix.",
  ],
  [
    "aimy-ui-visual-review",
    "Looks at the screen rendered, not its code: measures icons against the capitals, pill heights, shared edges and baselines, overflow, contrast and small text, in both themes at desk and phone widths, and reports each problem in pixels with a zoomed screenshot.",
  ],
  [
    "aimy-ui-presentations",
    "Turns a brief, notes or data into a deck: picks Horizon, Two lanes or Chapters by whether the talk runs on dates or topics, writes it plainly, puts units on figures and detail in speaker notes, and checks every slide fits.",
  ],
  [
    "aimy-ui-upgrade",
    "Takes a new release: updates the packages and the copied components, then puts back the app's own edits that still apply.",
  ],
]

// The AiMY team (agents/team), served under /team as the team item installs it.
const TEAM: [string, string, string][] = [
  [
    "/aimy-team",
    "skills/aimy-team/SKILL.md",
    "The Chief of Staff: asks its questions in one batch, plans the fewest steps, briefs each agent and routes the reviewer's fixes. It never designs.",
  ],
  ["aimy-business-analyst", "agents/aimy-business-analyst.md", "Turns a request into a brief: the problem, who has it, constraints, requirements and testable acceptance criteria."],
  ["aimy-ux", "agents/aimy-ux.md", "Maps the whole journey to find friction and hard scenarios, then plans every state and writes the copy."],
  ["aimy-ai-flows", "agents/aimy-ai-flows.md", "Designs how AiMY thinks and behaves, and every AI moment from how a person asks to what AiMY does, shows and reports back."],
  ["aimy-design-system", "agents/aimy-design-system.md", "Picks the AiMY UI parts and tokens for the flow; this library is its source of truth."],
  ["aimy-ui", "agents/aimy-ui.md", "Builds the screen from library parts and tokens, and checks it at desk, middle and phone widths in both themes."],
  ["aimy-reviewer", "agents/aimy-reviewer.md", "Checks the result against the brief, the AiMY rules and WCAG 2.2 AA, and gives Pass, Pass with fixes or Fail."],
]

const MCP: [string, string][] = [
  ["Claude Code", `claude mcp add --transport http aimy-ui ${SITE}/mcp`],
  ["Codex (CLI, IDE extension and app)", `codex mcp add aimy-ui --url ${SITE}/mcp`],
  ["Gemini CLI", `gemini mcp add --transport http aimy-ui ${SITE}/mcp`],
  [
    "VS Code with Copilot, in .vscode/mcp.json",
    `{
  "servers": {
    "aimy-ui": { "type": "http", "url": "${SITE}/mcp" }
  }
}`,
  ],
  [
    "Cursor, in .cursor/mcp.json",
    `{
  "mcpServers": {
    "aimy-ui": { "url": "${SITE}/mcp" }
  }
}`,
  ],
  [
    "Windsurf, in mcp_config.json",
    `{
  "mcpServers": {
    "aimy-ui": { "serverUrl": "${SITE}/mcp" }
  }
}`,
  ],
]

const RULES: [string, string][] = [
  ["AGENTS.md", "Codex, Copilot, Cursor, Windsurf, Cline, Roo, Kilo, Kiro, Junie, Amp, Factory, opencode, Warp, Devin and Zed read it as it is."],
  ["CLAUDE.md", "Claude Code reads it, and skips AGENTS.md whenever any CLAUDE.md exists; it imports AGENTS.md, so the rules live in one place."],
  ["GEMINI.md", "Gemini CLI reads it; it imports AGENTS.md."],
  [".aider.conf.yml", "Aider reads only the files it names: AGENTS.md."],
  [".continue/rules/aimy-ui.md", "Continue reads only its rules folder; the rules in full, always on."],
  [".github/instructions/aimy-ui.instructions.md", "Copilot, including its code review on pull requests."],
  [".claude/skills/", "the skills for Claude Code."],
  [".agents/skills/", "the same skills for Codex, Gemini CLI, Cursor and Windsurf."],
  [".mcp.json", "the AiMY UI MCP server, for the agents that read it (Claude Code asks before it connects)."],
  ["eslint.config.js", "the same checks as check_code, in the editor, the terminal and CI, with @flairstech-aimy/eslint-plugin. A project that has its own config adds ...aimy.configs.recommended to it."],
]

export default function AiTools() {
  return (
    <>
      <PageHeader
        title="Tools for AI agents"
        lead="Claude Code, Codex, Gemini CLI, Copilot, Cursor and Windsurf can build with AiMY UI the way a person who knows it would: an MCP server that knows every component, the rules in the file each agent reads, and skills for the common jobs."
      />

      <Section
        title="The MCP server"
        lead="Connect it once, in whichever agent you use. Your agent can then search the components, take one with its code and install commands, and read the rules, from inside the conversation."
      >
        <div className="flex flex-col gap-5">
          {MCP.map(([who, code]) => (
            <div key={who} className="flex flex-col gap-2">
              <p className="text-xs font-semibold text-ink">{who}</p>
              <CodeBlock>{code}</CodeBlock>
            </div>
          ))}
        </div>
        <ul data-ai="li" className="mt-6 flex max-w-[46rem] list-disc flex-col gap-2 ps-5 text-body text-ink-secondary">
          <li>
            <Code>search_components</Code>: finds parts by what the screen needs, such as &quot;a table that sorts&quot;
            or &quot;AI proposes a change&quot;, ten at a time, one line each (ask for detailed to get more). It knows the
            other words people use (a pill is a Tag, a modal is a Dialog), and the best match comes with its props and
            an example.
          </li>
          <li>
            <Code>get_component</Code>: one part with its props (read from its types), an example and its docs&apos; do
            and don&apos;t, its install commands and what it brings with it; <Code>detail: &quot;detailed&quot;</Code> for
            every export, and its source only with <Code>source: true</Code> (about 60,000 characters at most; one file at
            a time with <Code>file</Code>), since installing it copies the code anyway.
          </li>
          <li>
            <Code>get_rules</Code>: the core rules every screen follows and the list of topics; ask for a topic (such as{" "}
            <Code>rules-phones</Code> or <Code>components-forms</Code>) only when the task needs it.
          </li>
          <li>
            <Code>check_code</Code>: checks the files an agent wrote against 29 rules (tokens and scales, the Never list,
            muted text, left and right in a right-to-left page, vague button words, long toasts, hand-built controls,
            AI in a side sheet) and against the library itself (an import it doesn&apos;t export, a prop a part
            doesn&apos;t take), and lists each break with its line and what to use instead, the nearest token
            included, before anyone sees the screen. A clean answer also says what no pattern can see. The same rules run in ESLint:{" "}
            <Code>@flairstech-aimy/eslint-plugin</Code>.
          </li>
          <li>
            <Code>suggest_token</Code>: the token for a raw colour or size. An exact match is a replacement, spacing
            within 2px of a step snaps to it, and a colour is only ever a suggestion, from the tokens meant for that
            property. The tokens themselves are Design Tokens (DTCG 2025.10) at <Code>/tokens/aimy.tokens.json</Code>,
            with a resolver for the light theme.
          </li>
          <li>
            <Code>map_to_components</Code>: reads HTML (a mock, a design tool&apos;s code, an old page) as the AiMY parts
            it should become, element by element, and what has no part.
          </li>
          <li>
            <Code>show_component</Code>: shows a part to you in AiMY&apos;s look, in the conversation, in hosts that
            support MCP Apps (Claude, ChatGPT, VS Code, Goose); elsewhere it answers with the docs and install command.
          </li>
          <li>
            <Code>get_skill</Code>: any of the skills below as instructions. Clients that show MCP prompts also list
            them as prompts, such as <Code>/aimy-ui-review</Code>.
          </li>
        </ul>
      </Section>

      <Section
        title="The skills"
        lead="One command puts the rules and the skills in your project, in the file each agent reads. Run it again with --overwrite to take a newer version."
      >
        <CodeBlock>{`npx shadcn@latest add ${SITE}/r/init.json`}</CodeBlock>
        <ul data-ai="li" className="mt-6 flex max-w-[46rem] list-disc flex-col gap-2 ps-5 text-body text-ink-secondary">
          {RULES.map(([file, words]) => (
            <li key={file}>
              <Code>{file}</Code>: {words}
            </li>
          ))}
        </ul>
        <ul data-ai="li" className="mt-6 flex max-w-[46rem] flex-col gap-4 text-body text-ink-secondary">
          {SKILLS.map(([name, words]) => (
            <li key={name}>
              <a className="font-mono text-ink underline" href={`/skills/${name}/SKILL.md`}>
                {name}
              </a>
              : {words}
            </li>
          ))}
        </ul>
        <p data-ai="p" className="mt-4 max-w-[46rem] text-meta text-ink-secondary">
          Both starters ship with all of them, for every agent. Each is a plain SKILL.md file, so you can also read it
          or copy it by hand.
        </p>
      </Section>

      <Section
        title="The AiMY team"
        lead="A design team inside Claude Code: a Chief of Staff and six subagents that take AiMY work from a request to a reviewed screen, built with this library. One command puts them in your project's .claude folder."
      >
        <CodeBlock>{`npx shadcn@latest add ${SITE}/r/team.json`}</CodeBlock>
        <ul data-ai="li" className="mt-6 flex max-w-[46rem] flex-col gap-4 text-body text-ink-secondary">
          {TEAM.map(([name, file, words]) => (
            <li key={name}>
              <a className="font-mono text-ink underline" href={`/team/${file}`}>
                {name}
              </a>
              : {words}
            </li>
          ))}
        </ul>
        <p data-ai="p" className="mt-4 max-w-[46rem] text-body text-ink-secondary">
          Type <Code>/aimy-team</Code> and what you need, for example{" "}
          <Code>/aimy-team add a follow-up list to Sales for contacts nobody called this week</Code>. For a smaller job,
          ask for one agent by name. The team saves its work in the project&apos;s <Code>docs/</Code> folder and asks
          before it deletes, commits or deploys anything. Both starters ship with it. To have it in every project, copy
          the same files into the <Code>.claude</Code> folder in your home folder instead.
        </p>
        <p data-ai="p" className="mt-4 max-w-[46rem] text-body text-ink-secondary">
          The team also uses FlairsTech&apos;s shared skills from <Code>Flairstech-AIMY/aimy-engineering-skills</Code>:
          the business analyst drafts Jira stories, triages bug tickets and writes decision briefs; aimy-ux critiques
          existing screens; aimy-design-system writes engineering handoffs; the reviewer reviews code and diagnoses
          failures; the Chief of Staff writes status updates. They stay in that repo, so install them once for every
          project:
        </p>
        <div className="mt-4">
          <CodeBlock>{`gh skill install Flairstech-AIMY/aimy-engineering-skills --all --agent claude-code --scope user`}</CodeBlock>
        </div>
      </Section>

      <Section
        title="How to use them"
        lead="Once both are in, ask in plain words. The agent picks the skill that fits and calls the MCP server for the components it needs."
      >
        <div className="flex max-w-[46rem] flex-col gap-6">
          <div>
            <h3 data-ai="h3" className="text-lg font-semibold text-ink">
              Check the server is connected
            </h3>
            <p data-ai="p" className="mt-1.5 text-body text-ink-secondary">
              In Claude Code, Codex or Gemini CLI, type <Code>/mcp</Code>: aimy-ui should say connected. In VS Code, open the MCP servers
              list from the Command Palette (MCP: List Servers) and start aimy-ui if it is stopped. In Cursor, it shows
              under Settings, then MCP, with a green dot.
            </p>
          </div>
          <div>
            <h3 data-ai="h3" className="text-lg font-semibold text-ink">
              What to ask
            </h3>
            <ul data-ai="li" className="mt-2 flex list-disc flex-col gap-2 ps-5 text-body text-ink-secondary">
              <li>
                <b className="text-ink">To build:</b> &quot;Build the reviews page from this screenshot with AiMY
                UI.&quot; The agent uses aimy-ui-build: it lists the parts, finds each one with{" "}
                <Code>search_components</Code>, takes the code with <Code>get_component</Code>, and stops to tell you if
                a part is missing instead of inventing one.
              </li>
              <li>
                <b className="text-ink">To review:</b> &quot;Review my changes against AiMY&apos;s rules.&quot; It uses
                aimy-ui-review and lists each break with the file, what a person would notice, and the fix. It only
                changes code if you ask.
              </li>
              <li>
                <b className="text-ink">To check how it looks:</b> &quot;Do a visual review of the contacts
                page.&quot; It uses aimy-ui-visual-review: it opens the page in a browser, runs AiMY&apos;s visual audit
                in both themes at 1536px and 390px, zooms in on each finding, and reports what a person sees, in
                pixels, with the fix.
              </li>
              <li>
                <b className="text-ink">To upgrade:</b> &quot;Upgrade AiMY UI to the latest release.&quot; It uses
                aimy-ui-upgrade: packages first, then each copied component, putting back your own edits.
              </li>
              <li>
                <b className="text-ink">To find a part:</b> &quot;Which AiMY component shows a change AiMY
                proposes?&quot; It searches the library and answers with the component and its page.
              </li>
            </ul>
          </div>
          <div>
            <h3 data-ai="h3" className="text-lg font-semibold text-ink">
              Call a skill by name
            </h3>
            <p data-ai="p" className="mt-1.5 text-body text-ink-secondary">
              When you want one skill and no guessing:
            </p>
            <ul data-ai="li" className="mt-2 flex list-disc flex-col gap-2 ps-5 text-body text-ink-secondary">
              <li>
                Claude Code, with the skills in your project: <Code>/aimy-ui-review</Code>, <Code>/aimy-ui-build</Code>{" "}
                or <Code>/aimy-ui-upgrade</Code>, followed by what it is for.
              </li>
              <li>
                Claude Code, from the MCP server: <Code>/mcp__aimy-ui__aimy-ui-review src/App.tsx</Code>. The text after
                the name is what to review, or for build, what to build.
              </li>
              <li>
                Codex: type <Code>$</Code> and choose the skill, such as <Code>$aimy-ui-review</Code>, followed by what
                it is for.
              </li>
              <li>
                Gemini CLI: say which one, such as &quot;Use the aimy-ui-review skill on my changes&quot;.{" "}
                <Code>/skills list</Code> shows the ones it found.
              </li>
              <li>
                VS Code with Copilot, in agent mode: type <Code>/</Code> and choose the aimy-ui prompt, such as{" "}
                <Code>/mcp.aimy-ui.aimy-ui-review</Code>.
              </li>
              <li>
                Cursor, in agent mode: say which one, such as &quot;Use the aimy-ui-review skill on my changes&quot;. It
                reads the skill through <Code>get_skill</Code>.
              </li>
            </ul>
          </div>
          <div>
            <h3 data-ai="h3" className="text-lg font-semibold text-ink">
              What a review looks like
            </h3>
            <CodeBlock
              what="the example review"
              wrap
            >{`- No muted text, at src/Reviews.tsx:42: the "Disputed" state is shown by fading the row to 50%, so people with low vision miss it. Fix: keep the row's ink and add a StatusPill that says "Disputed".
- AI never applies a change silently, at src/Reviews.tsx:88: the AI summary is written straight into the notes. Fix: show it in a Suggestion with Accept, Edit and Reject.

Not checked: motion and focus in a real browser.`}</CodeBlock>
          </div>
        </div>
      </Section>

      <Section title="For agents that read the web">
        <ul data-ai="li" className="flex max-w-[46rem] list-disc flex-col gap-2 ps-5 text-body text-ink-secondary">
          <li>
            <Code>/llms.txt</Code> lists every component with its page; <Code>/AGENTS.md</Code> has the rules.
          </li>
          <li>
            Every docs page is also Markdown: add <Code>.md</Code> to its address. Each section has its own index at{" "}
            <Code>/llms/&lt;section&gt;.txt</Code>.
          </li>
          <li>
            Agents that speak A2UI can build from <Code>/a2ui/catalog.json</Code>, AiMY&apos;s parts as an A2UI catalog.
          </li>
          <li>
            The agent benchmark in the repo (<Code>bench/agent</Code>) scores how well an agent builds AiMY screens:
            five briefs, and <Code>pnpm bench:agent answers</Code> to score what it wrote.
          </li>
          <li>Every docs page has Copy for AI, which copies the page as clean markdown, without the live previews.</li>
        </ul>
      </Section>
    </>
  )
}
