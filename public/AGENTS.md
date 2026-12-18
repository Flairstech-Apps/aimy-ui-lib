<!-- Written by scripts/agent-files.mjs from agents/rules.md and registry.json. Edit those, not this. -->

# AiMY UI: rules for agents

## What AiMY UI is

AiMY UI is the component library for AiMY products at FlairsTech. Every component documents what AiMY Sales and AiMY Knowledge already draw; nothing in it is a new design. Build screens from it. If a screen needs something the library does not have, say so and stop; do not invent a component.

Docs, with every component's preview, rules and source notes: https://aimy-ui-lib.aimy.flairstech.com. A plain index for agents is at `/llms.txt` on the same site.

## First, take the latest

At the start of every session that works with AiMY UI, before building or changing anything, check for an update and take it. Only with a shell and the network; without them, say you skipped it.

1. Read the latest version from the registry: `npm view @flairstech-aimy/ui version` (or `dist-tags.latest` at https://aimy-ui-lib.aimy.flairstech.com/npm/@flairstech-aimy/ui/), and compare it with the version in the project's `package.json` or lockfile.
2. If the project is behind, read the entries since its version on https://aimy-ui-lib.aimy.flairstech.com/whats-new/ and do what any "before you update" line says.
3. Update both packages together with the project's own package manager: `pnpm up @flairstech-aimy/ui@latest @flairstech-aimy/tokens@latest` (or the npm or yarn equivalent).
4. If the project copied components in with shadcn, take the new release with the `aimy-ui-upgrade` skill, so the app's own edits survive. Refresh these rules and the skills with `npx shadcn@latest add https://aimy-ui-lib.aimy.flairstech.com/r/init.json`.
5. Say which version the project was on and which it is on now. If the check can't reach the registry, say so and carry on with the installed version.

## Installing

Installing needs no token. The shadcn commands take everything from the site, including the tokens package. Installing `@flairstech-aimy` packages by name needs one line in the project's `.npmrc`: `@flairstech-aimy:registry=https://aimy-ui-lib.aimy.flairstech.com/npm/`.

- Copy a component into the project (the shadcn way): `npx shadcn@latest add @aimy/<name>`. The project's `components.json` must list the `@aimy` registry.
- Or import from the package: `import { Button } from "@flairstech-aimy/ui"` and `import "@flairstech-aimy/ui/styles.css"`. If the app runs Tailwind itself, also add `@source "<path to>/node_modules/@flairstech-aimy/ui/dist";` to its CSS, or a class the app also uses (`bg-card`, `hidden`) outranks the components' state styles.
- Tokens only (any HTML): `@flairstech-aimy/tokens`.
- Without a shell (no terminal, or a sandbox), install nothing: import from `@flairstech-aimy/ui` if the project has it, or use the parts in `src/components`. If a part is in neither, say which is missing and what you used instead. Never build a lookalike of a library part.

## Tools for agents

- The AiMY UI MCP server, at `https://aimy-ui-lib.aimy.flairstech.com/mcp` (Streamable HTTP; no sign-in while the docs site is public; when it is private, send the library token as a Bearer header). It finds components by what the screen needs (the best match comes with its props and an example), gives one part's props, example, do and don't and how to install it (its source only when asked), gives these rules by topic, and checks code against them (`check_code`: each break says what to use instead). In hosts with MCP Apps (Claude, ChatGPT, VS Code, Goose), `show_component` shows the person a part in AiMY's look before you build with it.
- The same checks run without MCP as ESLint rules: `@flairstech-aimy/eslint-plugin` (`import aimy from "@flairstech-aimy/eslint-plugin"`, then `export default [...aimy.configs.recommended]` in `eslint.config.js`, with `@typescript-eslint/parser` for `.ts`). Mark a deliberate exception with `// aimy-allow <rule>: <why>`; a mark without a reason is reported.
- Every docs page is also Markdown (add `.md` to its address), and each docs section has its own index at `/llms/<section>.txt`. Connect it in whichever agent the project uses:
  - Claude Code: `claude mcp add --transport http aimy-ui https://aimy-ui-lib.aimy.flairstech.com/mcp`
  - Codex: `codex mcp add aimy-ui --url https://aimy-ui-lib.aimy.flairstech.com/mcp`
  - Gemini CLI: `gemini mcp add --transport http aimy-ui https://aimy-ui-lib.aimy.flairstech.com/mcp`
  - VS Code with Copilot: `.vscode/mcp.json` with `{ "servers": { "aimy-ui": { "type": "http", "url": "https://aimy-ui-lib.aimy.flairstech.com/mcp" } } }`
  - Cursor: `.cursor/mcp.json` with `{ "mcpServers": { "aimy-ui": { "url": "https://aimy-ui-lib.aimy.flairstech.com/mcp" } } }`
  - Windsurf: `mcp_config.json` with `{ "mcpServers": { "aimy-ui": { "serverUrl": "https://aimy-ui-lib.aimy.flairstech.com/mcp" } } }`
- The rules reach every agent from one command, `npx shadcn@latest add https://aimy-ui-lib.aimy.flairstech.com/r/init.json`: `AGENTS.md`, plus `CLAUDE.md`, `GEMINI.md`, `.aider.conf.yml`, `.continue/rules/aimy-ui.md` and `.github/instructions/aimy-ui.instructions.md` for the agents that don't read it as it is, and the skills in `.claude/skills/` and `.agents/skills/` (which agent reads which: https://aimy-ui-lib.aimy.flairstech.com/ai-tools/). A project with its own `CLAUDE.md`, `GEMINI.md` or `.aider.conf.yml` keeps it: add `@AGENTS.md` (Claude, Gemini) or `read: [AGENTS.md]` (Aider) to it. Don't add a `.rules` file or `.github/copilot-instructions.md`: either would hide AGENTS.md.
- The skills, installed with the rules: `aimy-ui` (these rules and the component index), `aimy-ui-build` (build a screen from a brief), `aimy-ui-review` (check a screen's code against these rules), `aimy-ui-visual-review` (check how a screen looks, rendered: alignment, spacing, overflow, contrast, both themes, desk and phone widths, measured with `https://aimy-ui-lib.aimy.flairstech.com/agents/visual-audit.js`), `aimy-ui-presentations` (make a deck from a brief) and `aimy-ui-upgrade` (take a new release without losing the app's edits).

## The rules every screen follows

Doctrine, from the AiMY Knowledge-to-Action doctrine and the products:

- Dark by default, with the light theme one toggle away. Use the theme's tokens for every colour, size, radius, shadow and duration; never a raw hex value or an off-scale size.
- Classify every action into one of the four entry modes (prompt, investigate, reviewed action, direct action) with `EntryAction`, and declare the work state of every surfaced item with `WorkState`.
- AI never applies a change silently. A change AiMY proposes is shown for Accept, Edit or Reject (`ChangeReview`, `Suggestion`); a direct action happens at once and ends in a toast with Undo.
- Pair every insight with its next step. A number in a sentence opens the set it counts.
- The AiMY Canvas (`Canvas`) is where AI lives in a product, and the best practice for it: a conversation, an answer, generated content, a draft, confirmation of a workflow and drill-through all open in the canvas, over the work they are about, with "Based on" naming that work. Never put them on a new page, and never in a side sheet (`Sheet`) or a side panel, unless the brief explicitly asks for a side sheet. A `Sheet` is for settings, connections and the rail as a drawer, not for AI.
- One-click inline controls with toast undo. No modal, picker, choice list or drag as the only way to do something. Ask before anything destructive with a typed confirmation, never a plain "Are you sure?".
- When space runs out, change a component's form (a drawer, a menu, its own line). Never hide it, and never shrink it past use.
- Mark AI with the AiMY mark (`AimyMark`), never with sparkles.
- Line things up as the eye sees them, not as the boxes say. Fields side by side go in a `FieldRow`, so every box on a line starts at one height and a label or help that wraps never drops its box below its neighbours'; keep labels to one line and put the unit or the rule in help. An icon beside text sits on the first line's capitals; pills and buttons in a row share a height.
- Work is done when `check_code` (or the ESLint plugin) finds nothing in every file you wrote or changed: run it, fix every break, run it again. A clean check means those patterns are absent, not that the screen is right.
- Run the `aimy-ui-visual-review` skill after every pass on anything you can see: a new screen or part, a fix, a restyle, a copy change, a stress test's fixes. Fix what it finds and run it again; work is not done, and is never shown to anyone, until a pass comes back clean or every finding left has a reason.
- A toast is a receipt: a title of a few words (40 characters at most) and, only if needed, one short line (60 at most); never two sentences or what the screen already shows. Its tone says the moment: none for done as asked, `celebrate` when a target someone set is reached, `warn` when it's done but something needs a look (with the action that fixes it), `err` when it failed.

Accessibility (WCAG 2.2 AA in both themes):

- No muted text. A state is said in words and colour, never by lowering contrast or fading.
- Status is colour plus words or an icon, never colour alone.
- Full keyboard use, the theme's focus ring, correct roles and names. A control made of several parts reads as one sentence.
- Every animation honours `prefers-reduced-motion`. Motion comes from the theme's motion tokens (transitions.dev); never `transition: all`.

Writing:

- Plain English. Say "call", never "ring"; "contacts", never "board" or "book". No sales slang.
- A verb on every button that names the action; never "Open" or "Learn more" when the real action has a name. A card captioned with the page it opens says "Open": the diary door is captioned Diary, so its link is Open.
- Errors say what happened and what to do next.
- Explain how a number is worked out as an equation (`Formula`, several in `Formulas`), never a paragraph of "subtract, multiply, divide": the result, =, each quantity named as the screen names it with the person's own figure under it, and the real signs (−, ×, ÷). A condition such as rounding or a floor goes in its `rule`, in words.

Never:

- Never use a native `<select>`, an inline `onclick` string, a coloured left-edge stripe, gradient text, or a pulsing decorative dot.
- Never build a dropdown, dialog or menu by hand; use the library's, which carry the keyboard model and ARIA.
- Never fix a bug you find in passing without saying so.
- Never expand scope. When matching a design from another page, copy its style, not its content.

Icons are Lucide only, on the 24 grid at stroke 2.

## Read only what the task needs

These rules are the core. Before working on anything below, read its file; each is short, and the rest stays out of your context.

Topics:
- Showing data: Every number says what it is against: a target, band or limit someone actually set, the last period, or a usual day. → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/rules-showing-data.md`
- Moving between pages: which side navigation for a few pages or many, right to left, the products' background → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/rules-moving-between-pages.md`
- Phones: safe areas, and bars fixed to a phone's edges → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/rules-phones.md`
- Conversations: AiMY's turns and the person's in a thread → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/rules-conversations.md`
- An agent at work: AiMY running tools: plan, steps, reasoning, asking before acting, steering, staged changes, history, A2UI and AG-UI → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/rules-an-agent-at-work.md`
- Results inside a chat reply: results AiMY draws in a reply, in WidgetFrame → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/rules-results-inside-a-chat-reply.md`
- Errors and recovery: a failed request: classify it once, show the matching recovery → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/rules-errors-and-recovery.md`
- Presentations: decks: which template, how to write them → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/rules-presentations.md`
- Behaviours: building a part the library doesn't have, from the behaviours → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/rules-behaviours.md`
- Pets: Each product has its own pet (`PET_FOR_PRODUCT`: Sales Lilac, Knowledge Wisp, Talent Indigo, QA Pixel, Voice Orb), in the product's chosen look (pixel, sticker or glossy), drawn with `AimyPet`. → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/rules-pets.md`

Which component (one file per family; with the AiMY UI MCP server, `search_components` finds a part by what the screen needs):
- Components (16) → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-components.md`
- Forms (13) → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-forms.md`
- Containers & navigation (10) → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-containers-and-navigation.md`
- Feedback & overlays (10) → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-feedback-and-overlays.md`
- Shell (8) → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-shell.md`
- Documents (2) → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-documents.md`
- Presentations (3) → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-presentations.md`
- Data display (11) → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-data-display.md`
- Charts (10) → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-charts.md`
- Chat widgets (15) → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-chat-widgets.md`
- AI: conversation (14) → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-ai-conversation.md`
- AI: trust (7) → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-ai-trust.md`
- AI: actions (23) → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-ai-actions.md`
- AI: memory (9) → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-ai-memory.md`
- AI: voice (5) → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-ai-voice.md`
- AI: standards (2) → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-ai-standards.md`
- Also in the registry (18) → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-also-in-the-registry.md`
- Libraries and hooks (24) → `https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-libraries-and-hooks.md`
