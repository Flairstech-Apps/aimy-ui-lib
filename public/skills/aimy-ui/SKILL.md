---
name: aimy-ui
description: Build AiMY product screens from the AiMY UI library, following AiMY's doctrine, accessibility and writing rules. Use when building or changing any UI in an AiMY product (Sales, Knowledge, QA, Talent or a new one), choosing a component, or writing UI copy.
---

<!-- Written by scripts/agent-files.mjs from agents/rules.md and registry.json. Edit those, not this. -->

## What AiMY UI is

AiMY UI is the component library for AiMY products at FlairsTech. Every component documents what AiMY Sales and AiMY Knowledge already draw; nothing in it is a new design. Build screens from it. If a screen needs something the library does not have, say so and stop; do not invent a component.

Docs, with every component's preview, rules and source notes: https://aimy-ui-lib.aimy.flairstech.com. A plain index for agents is at `/llms.txt` on the same site.

## First, take the latest

At the start of every session that works with AiMY UI, before building or changing anything, check for an update and take it:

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

## Tools for agents

- The AiMY UI MCP server, at `https://aimy-ui-lib.aimy.flairstech.com/mcp` (Streamable HTTP, no sign-in). It searches the components, returns a component's code and install commands, gives these rules, and checks code against them (`check_code`: run it on every file you wrote before showing it; mark a deliberate exception with `// aimy-allow <rule>: <why>`). In hosts with MCP Apps (Claude, ChatGPT, VS Code, Goose), `show_component` shows the person a part in AiMY's look before you build with it.
- Every docs page is also Markdown (add `.md` to its address), and each docs section has its own index at `/llms/<section>.txt`. Connect it in whichever agent the project uses:
  - Claude Code: `claude mcp add --transport http aimy-ui https://aimy-ui-lib.aimy.flairstech.com/mcp`
  - Codex: `codex mcp add aimy-ui --url https://aimy-ui-lib.aimy.flairstech.com/mcp`
  - Gemini CLI: `gemini mcp add --transport http aimy-ui https://aimy-ui-lib.aimy.flairstech.com/mcp`
  - VS Code with Copilot: `.vscode/mcp.json` with `{ "servers": { "aimy-ui": { "type": "http", "url": "https://aimy-ui-lib.aimy.flairstech.com/mcp" } } }`
  - Cursor: `.cursor/mcp.json` with `{ "mcpServers": { "aimy-ui": { "url": "https://aimy-ui-lib.aimy.flairstech.com/mcp" } } }`
  - Windsurf: `mcp_config.json` with `{ "mcpServers": { "aimy-ui": { "serverUrl": "https://aimy-ui-lib.aimy.flairstech.com/mcp" } } }`
- The rules reach every agent from one command, `npx shadcn@latest add https://aimy-ui-lib.aimy.flairstech.com/r/init.json`: `AGENTS.md` (Codex, Copilot, Cursor, Windsurf), `GEMINI.md` (Gemini CLI, importing AGENTS.md), `.github/instructions/aimy-ui.instructions.md` (Copilot, including its code review), and the skills in `.claude/skills/` (Claude Code) and `.agents/skills/` (Codex, Gemini CLI, Cursor, Windsurf).
- The skills, installed with the rules: `aimy-ui` (these rules and the component index), `aimy-ui-build` (build a screen from a brief), `aimy-ui-review` (check a screen's code against these rules), `aimy-ui-visual-review` (check how a screen looks, rendered: alignment, spacing, overflow, contrast, both themes, desk and phone widths, measured with `https://aimy-ui-lib.aimy.flairstech.com/agents/visual-audit.js`) and `aimy-ui-upgrade` (take a new release without losing the app's edits).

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

Accessibility (WCAG 2.2 AA in both themes):

- No muted text. A state is said in words and colour, never by lowering contrast or fading.
- Status is colour plus words or an icon, never colour alone.
- Full keyboard use, the theme's focus ring, correct roles and names. A control made of several parts reads as one sentence.
- Every animation honours `prefers-reduced-motion`. Motion comes from the theme's motion tokens (transitions.dev); never `transition: all`.

Writing:

- Plain English. Say "call", never "ring"; "contacts", never "board" or "book". No sales slang.
- A verb on every button that names the action; never "Open" or "Learn more" when the real action has a name. A card captioned with the page it opens says "Open": the diary door is captioned Diary, so its link is Open.
- Errors say what happened and what to do next.

Moving between pages:

- A product with a few pages (four or five) uses `SideNav`, Sales' tabs, as the first card of the `Rail`: a row per page with its count, and the current page holding AiMY's reading of it (`SideNavRead`). Most AiMY products are this.
- A product with many pages and nested flows uses `SideNav variant="qa"` in AppShell's `nav` slot: each page with its headline figures, collapsing to icons. QA and User Management use it. With no findings to lead with, pass `order="fixed"` so the pages keep their order and the list never reshuffles. Never use it for a handful of pages, and never put both forms in one product.
- Right to left: set `dir="rtl"` (and `lang`) on the page; every part mirrors its layout, arrow keys, drags and arrows. In the app's own classes write the logical forms (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `border-s`, `border-e`), never left and right.
- Every product sits on the products' ambient wash. AppShell draws it (`AmbientBackground`, on by default); an app without the shell puts `<AmbientBackground />` first in the body. Never add a second glow, hang one on a card, or animate it.

Phones:

- Set `viewport-fit=cover` in the viewport meta (Next.js: `viewport: { viewportFit: "cover" }`). The shell, the canvas, sheets and toasts then keep clear of the status bar, the home indicator or gesture bar and a landscape notch on their own.
- Anything the app fixes to the screen's edge itself, such as the float bar, adds the matching `--safe-top`, `--safe-bottom`, `--safe-left` or `--safe-right` to its offset. They are 0 on a laptop.

Conversations:

- AiMY's turns in a `Message` carry no mark and take 95% of the thread; only the person's turns show a face. Never add the AiMY mark beside a message.

An agent at work (AiMY running tools, from LangChain or any agent backend; map the stream once with `@aimy/agent-run`):

- Show the run in the canvas, above AiMY's words (`Message` `before`), in this order: the plan (`AgentPlan`), the reasoning summary (`Reasoning text`), the steps (`AgentSteps`), then anything waiting on the person (`ActionReview`). Never in a side sheet, a panel of its own, or behind a spinner.
- A task of three steps or more shows AiMY's plan. One item is in progress at a time; a blocked item stays open and says why; nothing is ticked that didn't finish. A plan from an earlier request says so. If AiMY stops with items open, its answer says which and why.
- Every tool call is a step in words, never a blank card: what it is doing while it runs, what it found when done, the reason when it fails. The same call changes in place; parallel calls resolve on their own (`stepsFromToolCalls`).
- AiMY asks before anything with side effects (sending, writing, deleting, spending), in the thread with `ActionReview`: a question that names the action, the exact values, the action's own verb on the go-ahead button. Read-only calls never ask. Risky actions allow only go ahead or don't; allow changing the values only where that is safe; use an answer (respond) only for a tool that asks the person something. A batch is answered card by card and sent together. A no carries what to do instead, so AiMY doesn't simply retry.
- Reasoning shows only the summary the model provider sends, folded above the answer, its newest sentence visible while it streams. Never raw chain-of-thought, encrypted reasoning or token counts, on screen or in what reaches the browser. After the answer, "How this was answered" (`Reasoning steps`) says what AiMY did and why, in steps a person can check.
- AiMY never says it did something without the tool's result to show for it. When a source didn't answer, it says so first and plainly; anything from its own background knowledge is labelled as such.
- How a turn ended comes from the finish reason (`endedAs`): a length limit is `status="cut"` (keeps the words, says to carry on), a refusal is `status="refused"` (said plainly, not as an error), an error is `failed` with Retry.
- Retry and editing an earlier question run the tools again, and what they did is not undone. When a run acted, Retry says what will run again (`ResponseActions retryRepeats`).
- People steer a run. The plan takes changes to the steps AiMY hasn't started (`AgentPlan onChange`, sent back with `planToTodos`). While a run is going the composer stays open: what is sent waits in `QueuedMessages` ("Sends after this run"), changeable, removable with Undo, or sent now after stopping the run. "What is AiMY doing?" (`RunStatus`) answers from the plan and the steps, never by guessing or interrupting.
- A run outlives the screen. Coming back, `RunBanner` says it is still working, needs an answer, finished or couldn't finish, with the one action that goes there; a review waiting over ten minutes says how long (`ActionReview askedAt`).
- Work handed to helper agents shows as `HelperAgents` cards under the step that started them; one failing never hides the others.
- Retrying or changing a question keeps the earlier answers (`AnswerVersions`, "2 of 3").
- What AiMY may do without asking is the person's setting, per action (`ActionAutonomy`: always ask, ask over a limit, do it then tell me); anything irreversible stays locked to asking. Drive the agent from it (`toInterruptOn`, `shouldAsk`).
- An answer says where its parts come from (`AnswerPart`): your sources, a tool, or AiMY's general knowledge, labelled and in warn ink; a source that didn't answer is said first.
- A tool's result is drawn as the library part that fits (`ToolResults` renderers: CandidateCards, ChatTable); anything else is a plain card in words, with exactly what went in and came out one click away. Never raw JSON in the open.
- Build and test agent screens before the backend exists with `useMockStream` (`@aimy/agent-mock`), shaped like LangChain's `useStream`.
- AiMY's suggestions for a form are tried on the real fields (`StagingProvider`, `useStaged`, `StagedBar`, `StagedNote`): each changed field says what it was, with Keep and Put back; nothing is saved until the person keeps it.
- The bridge knows what the person changed by hand (`bridge.noteEdit`), shows it in read_screen, and asks before changing that part again. App rules no autonomy level covers ("not on a locked record") go in `beforeAct`, which cancels a change with a sentence AiMY reads.
- One history for both: `ChangeHistory` records AiMY's and the person's changes, each with Undo, and takes back only AiMY's when asked.
- When AiMY needs the person to choose, it asks in the thread: `OptionList` for choices, `QuestionFlow` for several questions, `ChoiceSlider` for a number with what it means. Never a modal or a dropdown.
- Long conversations: `Checkpoint` to go back (at once, with Undo); `ContextMeter` when the conversation is nearly too long for AiMY, with Summarise and carry on.
- For developer products, AiMY's output is `CodeDiff`, `TerminalOutput`, `TestResults` and `StackTrace`; never a stack trace for anyone else (use `RecoveryState`).
- Open standards: agents that speak A2UI draw only from the catalogue (`A2uiSurfaceView`, catalog at /a2ui/catalog.json); agents that speak AG-UI are read with `useAgUiRun` into the same parts.
- The composer takes the person's earlier questions (`history`): up arrow brings one back. Search results mark what matched (`Highlight`, `fuzzyScore`). Shortcuts are written once (`useShortcut("mod+k")`, `formatShortcut`, `ariaKeyshortcuts`). Anything fixed to a phone's bottom edge adds `var(--keyboard-inset, 0px)` (`useAvoidKeyboard`).

Results inside a chat reply:

- Every result AiMY draws in a reply sits in a `WidgetFrame`: its name in sentence case, a count or order, Open in the canvas, and a foot that opens the rest. No paginator and no sideways scrolling in a reply.
- Put the widget inside AiMY's `Message`, after its sentence: the frame then draws as a card on AiMY's bubble. Never give a widget its own AiMY mark or a ground of its own.
- People are `CandidateCards`; one person in full is `CandidateProfile`; a ranking whose reason matters is `RankedList`; a tool's table is `ChatTable`; a batch is `UploadResults`. Every score is the Fit badge (`Score`).

Errors and recovery (AIMY-2979):

- Classify every failed request once with `classifyError` and show the matching `RecoveryState`. HTTP codes and raw messages are for logs; they never reach the screen.
- Keep what still works: one failed widget or section never blocks or redirects the page, and a failed save keeps what was typed. Use `display="screen"` only when the app can't draw its shell, and `display="page"` only when nothing on the screen works without what failed.
- Retry at most three times with `status="retrying"`, then show the failed state with its recovery. Never retry forever.
- Tell permission, session and connection apart. Say offline only when the browser confirms it.
- A request that creates, updates, deletes, sends or pays and then times out is `uncertain`: ask people to check, never offer a blind retry.
- An empty result is an `EmptyState`, never a failure; a failed load is never an empty state.

Presentations:

- For a whole presentation, follow the `aimy-ui-presentations` skill (https://aimy-ui-lib.aimy.flairstech.com/skills/aimy-ui-presentations/SKILL.md).
- Pick the deck by how the content is organised. By time: `HorizonDeck` (a story told to a room: launches, all-hands) or `LanesDeck` (what we learned and did, period by period: reviews, retrospectives, updates); pass a cover, two to seven moments in time order (five reads best), a close. By topic: `ChaptersDeck` (proposals, plans, pitches, trainings, a review of one subject, anything ending in a decision); pass a cover, two to five parts each with one to five slides (statement, points, figures, compare, quote, choice), a close. Never lay slides out by hand, and never make a deck of something meant to be read alone.
- Tell it as a sequence of events: each moment is something that happened to someone, leading to the next (the problem, what we did, what changed, what comes next), past tense for what happened and future for what's next. Titles are events ("Reps lost 40% of their day to data entry"), not topics ("Data entry overhead"). Keep it plain: no "once upon a time", "journey", hype or invented drama.
- Each moment has a chapter of one to three words. `when` is a real date or period; leave it out rather than invent one. In the lanes, `did` is what was actually done, or "Next: …".
- A figure is the number as it is (`92.5`, `1240`), its unit in `prefix` or `suffix` ("$", "%", "M", "/5"), and `means`: what it counts and what it is against. A figure replaces the title (horizon) or learned (lanes); don't pass both.
- No lists on slides: three things that each matter are three moments; the rest is one sentence or the notes. The close has one action; a second ask goes in its sub.
- Give every slide `notes`: what the presenter says and the detail you cut. They show only in the speaker view.
- In Chapters, slide titles are their point ("Agents spend a third of every call looking for the answer"), parts are short topic names (the agenda), points are two or three never four, and a choice is two options with one recommended.
- Nothing in a deck is ever truncated: no ellipsis, no line clamp, no hidden overflow. Words wrap, and what is too long is set smaller to fit and reported, so you cut it.
- `deckProblems(story, kind)` (or `chaptersProblems(story)`) must return nothing, and the deck must log no `AiMY deck` warnings. Fix them by cutting words, never by CSS.

Behaviours (building a part the library doesn't have):

- First check the parts already built on them: `Combobox` (type to choose from a long list), `InlineEdit` (change one value where it sits), `Tree`, `SortableList` (people's own order), `SwipeRow` (phone row actions, never the only way), `ResizablePanels`.

- Take its behaviour from `@aimy/behaviors` (`@/lib/behaviors` and the hooks in `@/lib/behaviors-react`; in the package, `@flairstech-aimy/ui/behaviors`) and its look from the tokens. Keyboard, focus, selection, dragging, resizing, trees, layers and gestures are all there; never hand-write them.
- Every pointer gesture needs a keyboard path (Space to pick up, the arrows, Space to drop, Escape to cancel), and the behaviour's announcement for screen readers.
- A floating panel uses the primitives (`@aimy/popover-primitive`, `menu-primitive`, `select-primitive`, `tooltip-primitive`, `dialog-primitive`), never its own outside-click or Escape code.
- Anything to press on a chart mark goes in a HoverCard, never a Tooltip (a Tooltip closes before the pointer reaches it). A hover card only adds what the mark doesn't show (a share, a comparison, a long label, one action); it never repeats the mark's own figure.
- Let AiMY work the screen through the agent bridge (`@aimy/agent-bridge`): wrap the page in `AgentProvider`, give each part AiMY may change an `agent` id, pass the person's Autonomy setting to `levelFor`, and hand `bridge.tools()` to the model. Every action returns its undo; what can't be undone is `undoable: false` and always asks. Never let AiMY change the page any other way.
- Show changes the moment the person acts and save behind (`@aimy/feedback`): `useUndoable` for act-then-toast-with-Undo, `useOptimisticValue` for any controlled part with `SaveStatus` beside it, `ActionButton` for a button that reports its own progress. A failed save goes back and says why with Try again; throw `UserFacingError` when your message is already written for people.
- Give every page one `CommandBar` (`@aimy/command-bar`) inside the `AgentProvider`; add the app's own commands with `useCommand` (they are AiMY's tools too; AiMY asks before running one unless it says `undoable: true` or a `level`, and `undoable: false` asks the person too). Ctrl+Z outside a field takes back the last change; never hand-write another undo.
- When AiMY answers with interface, give the model `uiPrompt(AIMY_UI)` and `showUiTool(AIMY_UI)` and draw its answer with `GenerativeUI` (`@aimy/generative-ui`); never render model HTML or code. Send `onProblems` back to the model.
- Test it with `@aimy/behaviors-testing`: `ariaProblems` and `singleTabStopProblems` must come back empty.

Never:

- Never use a native `<select>`, an inline `onclick` string, a coloured left-edge stripe, gradient text, or a pulsing decorative dot.
- Never build a dropdown, dialog or menu by hand; use the library's, which carry the keyboard model and ARIA.
- Never fix a bug you find in passing without saying so.
- Never expand scope. When matching a design from another page, copy its style, not its content.

Icons are Lucide only, on the 24 grid at stroke 2.

## Which component

### Components

- **Button** (`@aimy/button`): The AiMY button, a pill as both products draw it. https://aimy-ui-lib.aimy.flairstech.com/components/button/
- **Icon button** (`@aimy/icon-button`): A square control for an icon alone, with a required label that becomes its accessible name and tooltip. https://aimy-ui-lib.aimy.flairstech.com/components/icon-button/
- **Link** (`@aimy/link`): Coloured words for going somewhere: brand ink, underline on hover, or always underlined inside a sentence (variant inline). https://aimy-ui-lib.aimy.flairstech.com/components/link/
- **Tag** (`@aimy/tag`): A label for a state: a soft ground of the hue and the word in the readable ink, no edge (a label has a fill, a control has an edge). https://aimy-ui-lib.aimy.flairstech.com/components/tag/
- **Chip** (`@aimy/chip`): A toggle for filtering, with an edge because you can press it. https://aimy-ui-lib.aimy.flairstech.com/components/chip/
- **Count badge** (`@aimy/count-badge`): An unread count pinned to the top right of a control (put it in a relative parent). https://aimy-ui-lib.aimy.flairstech.com/components/count-badge/
- **Status** (`@aimy/status`): Presence in words with a coloured dot: online, busy, away, offline. https://aimy-ui-lib.aimy.flairstech.com/components/status/
- **Kbd** (`@aimy/kbd`): Key caps for a keyboard shortcut: <Kbd keys={["Ctrl", "K"]} />. https://aimy-ui-lib.aimy.flairstech.com/components/kbd/
- **Divider** (`@aimy/divider`): A 1px rule in the edge colour, horizontal or vertical. https://aimy-ui-lib.aimy.flairstech.com/components/divider/
- **Avatar** (`@aimy/avatar`): A person as their photo (with the face ring) or initials on the avatar gradient; AiMY as its mark on the AiMY tile, so AiMY is never shown with a person's face. https://aimy-ui-lib.aimy.flairstech.com/components/avatar/
- **Face stack** (`@aimy/face-stack`): Sales' face stack: faces over each other as one group, the first on top, each ringed in the ground colour, the rest past four as one more circle with the count. https://aimy-ui-lib.aimy.flairstech.com/components/face-stack/
- **Call recording** (`@aimy/call-recording`): Sales' recording strip from the call log: the recording of a call, or the message left on a missed one, as a voice note. https://aimy-ui-lib.aimy.flairstech.com/components/call-recording/
- **Search highlighting** (`@aimy/highlight`): The letters of a result that matched the search, marked in the text's own ink on the brand's dim ground, so nothing gets fainter. https://aimy-ui-lib.aimy.flairstech.com/components/highlight/
- **Shortcuts** (`@aimy/shortcuts`): Keyboard shortcuts written once and shown right on every platform: formatShortcut ("Ctrl K", "⌘K"), ariaKeyshortcuts, matchesShortcut, useShortcut (skips unmodified keys while typing), and useAvoidKeyboard, which keeps bottom bars above a phone's on-screen keyboard through --keyboard-inset. https://aimy-ui-lib.aimy.flairstech.com/components/shortcuts/

### Forms

- **Inputs** (`@aimy/field`): Wraps a form control with its label above and help or an error below, and wires them up: the control gets the id, aria-describedby and aria-invalid. https://aimy-ui-lib.aimy.flairstech.com/components/field/
- **Search field** (`@aimy/search-field`): Find-as-you-type with a search icon, a clear button that appears only when there is text, and Escape to clear. https://aimy-ui-lib.aimy.flairstech.com/components/search-field/
- **Select** (`@aimy/select`): The only select control; never a native <select>. https://aimy-ui-lib.aimy.flairstech.com/components/select/
- **Combobox** (`@aimy/combobox`): Choose one option by typing to narrow a long list (an owner, a company, a product). https://aimy-ui-lib.aimy.flairstech.com/components/combobox/
- **Multi-select** (`@aimy/multi-select`): Several choices behind one trigger: Knowledge's .k-multi. https://aimy-ui-lib.aimy.flairstech.com/components/multi-select/
- **Tag input** (`@aimy/tag-input`): Values typed in as tags: Knowledge's .tag-input. https://aimy-ui-lib.aimy.flairstech.com/components/tag-input/
- **Inline edit** (`@aimy/inline-edit`): Rename or change one value where it sits: at rest it reads as its text with a pencil on hover and focus; pressed, it becomes the box field in the same size. https://aimy-ui-lib.aimy.flairstech.com/components/inline-edit/
- **Checkbox** (`@aimy/checkbox`): A 17px box: brand fill and a white tick when on, a dash for some (checked="indeterminate"). https://aimy-ui-lib.aimy.flairstech.com/components/checkbox/
- **Switch** (`@aimy/switch`): An on/off switch, 36 by 20: the brand when on. https://aimy-ui-lib.aimy.flairstech.com/components/switch/
- **Segmented** (`@aimy/segmented`): Two to five mutually exclusive options in a pill, as a radiogroup: arrow keys move and choose. https://aimy-ui-lib.aimy.flairstech.com/components/segmented/
- **Copy button** (`@aimy/copy-button`): Copies a value and says so in words: Copy, then Copied for 1.4s (or Press Ctrl+C if the browser refuses), announced to screen readers. https://aimy-ui-lib.aimy.flairstech.com/components/copy-button/
- **Date picker** (`@aimy/date-picker`): A date or range filter: a pill like Select that opens quick choices and the Calendar. https://aimy-ui-lib.aimy.flairstech.com/components/date-picker/

### Containers & navigation

- **Card** (`@aimy/card`): The record card both products draw: an article with CardHead (a state Tag and CardType), CardTitle (a real button or link whose hit area covers the card), CardSummary, CardFacts, CardBody and CardFoot (stay clickable on their own). https://aimy-ui-lib.aimy.flairstech.com/components/card/
- **Tabs** (`@aimy/tabs`): A real tablist with arrow keys. https://aimy-ui-lib.aimy.flairstech.com/components/tabs/
- **Menu** (`@aimy/menu`): A menu of actions or choices from a control: MenuItem (acts and closes; danger for destructive), MenuRadioGroup and MenuRadioItem (one answer), MenuCheckboxItem (several answers; stays open), MenuLabel, MenuSeparator, MenuSearch (filters long lists). https://aimy-ui-lib.aimy.flairstech.com/components/menu/
- **Command bar** (`@aimy/command-bar`): Ctrl+K opens one bar for every action the page's parts offer (through the agent bridge) and every command the app adds with useCommand; the same set AiMY uses as tools. https://aimy-ui-lib.aimy.flairstech.com/components/command-bar/
- **Tooltip & popover** (`@aimy/tooltip`): A short hint on hover or keyboard focus, after 80ms (transitions.dev tooltip, 17). https://aimy-ui-lib.aimy.flairstech.com/components/tooltip/
- **Hover card** (`@aimy/hover-card`): A card on a chart mark that you can reach: it opens beside the mark after a short rest, stays open while the pointer travels into it, and closes a moment after it leaves, so an action inside can be pressed. https://aimy-ui-lib.aimy.flairstech.com/components/hover-card/
- **Disclosure** (`@aimy/disclosure`): Show or hide one section in place: a header with an optional count and a chevron, the body sliding open with transitions.dev accordion (21). https://aimy-ui-lib.aimy.flairstech.com/components/disclosure/
- **Pager** (`@aimy/pager`): Paging in words: 1–15 of 134 contacts, page 1 of 9, with Back and Next text actions that say how many. https://aimy-ui-lib.aimy.flairstech.com/components/pager/
- **Resizable panels** (`@aimy/resizable-panels`): Side-by-side or stacked panels with a handle between each pair: a hairline that turns brand on hover, drag and focus. https://aimy-ui-lib.aimy.flairstech.com/components/resizable-panels/

### Feedback & overlays

- **Toast** (`@aimy/toast`): The confirmation every action ends with: act at once, then toast what happened with Undo. https://aimy-ui-lib.aimy.flairstech.com/components/toast/
- **Confirmation & feedback** (`@aimy/feedback`): The first rung of AiMY's confirmation ladder made easy. https://aimy-ui-lib.aimy.flairstech.com/components/feedback/
- **Dialog** (`@aimy/dialog`): Dialog: for ordered forms and changes with consequences, never to confirm what Undo can take back. https://aimy-ui-lib.aimy.flairstech.com/components/dialog/
- **Sheet** (`@aimy/sheet`): A panel that slides in from the side over the page, with a scrim: the rail as a drawer below the rail rung, settings and connection sheets. https://aimy-ui-lib.aimy.flairstech.com/components/sheet/
- **Notice** (`@aimy/notice`): A notice in the page: neutral, info, ok, warn or err. https://aimy-ui-lib.aimy.flairstech.com/components/notice/
- **Empty & error states** (`@aimy/empty-state`): EmptyState: why there is nothing here and the way forward (Clear filters, New document), with an icon tile and an optional fine line; dashed or plain. https://aimy-ui-lib.aimy.flairstech.com/components/empty-state/
- **Recovery** (`@aimy/recovery`): AIMY-2979's error and recovery patterns. https://aimy-ui-lib.aimy.flairstech.com/components/recovery/
- **Skeleton** (`@aimy/skeleton`): Placeholders shaped like what is coming, pulsing while loading; Reveal cross-fades from the skeleton to the content when loading ends (transitions.dev skeleton reveal, 14). https://aimy-ui-lib.aimy.flairstech.com/components/skeleton/
- **Progress** (`@aimy/progress`): How much is done or used: thin (3px) for work in progress, meter (6px) or large (8px) for usage. https://aimy-ui-lib.aimy.flairstech.com/components/progress/
- **Notification bell** (`@aimy/notification-bell`): The topbar bell with its micro-interactions: the count slides on and pops (transitions.dev 03); a new ping rocks the bell from its top, three swings in 600ms, and drops one line under it saying what finished, gone after 1.4s (Knowledge's ring and tip). https://aimy-ui-lib.aimy.flairstech.com/components/notification-bell/

### Shell

- **App shell** (`@aimy/app-shell`): The frame every AiMY product sits in: topnav, rail, page. https://aimy-ui-lib.aimy.flairstech.com/components/app-shell/
- **Background** (`@aimy/ambient-background`): The wash Sales and Knowledge draw behind the whole app: two ellipse glows on the ground, below every surface (fixed, z-index 0, no pointer), with each theme's own alphas, and the dark ground they are calibrated on (#171a1c). https://aimy-ui-lib.aimy.flairstech.com/components/ambient-background/
- **Top navigation** (`@aimy/topnav`): The bar: Knowledge's markup with Sales' values. https://aimy-ui-lib.aimy.flairstech.com/components/topnav/
- **Side navigation** (`@aimy/side-nav`): The pages of a product down the left, in two forms. https://aimy-ui-lib.aimy.flairstech.com/components/side-nav/
- **Scroll dot** (`@aimy/scroll-dot`): QA's scroll indicator, opt-in per scrolling area: a translucent accent dot in place of the native bar that trails a flame sized by scroll speed and lands with a squash when the scroll stops. https://aimy-ui-lib.aimy.flairstech.com/components/scroll-dot/
- **Rail doors**: https://aimy-ui-lib.aimy.flairstech.com/components/rail-door/
- **Notification center** (`@aimy/notification-center`): The bell and Sales' panel: Needs you with the unread count and Mark all read; a row per thing with a severity dot beside its type in words, when, one sentence and one action; a question for AiMY at the foot. https://aimy-ui-lib.aimy.flairstech.com/components/notification-center/
- **Diary** (`@aimy/diary`): Sales' diary: the month (count, Today, the months either side; a Monday-first grid with up to three dots a day by kind, today marked) and the chosen day beside it (hour or all day, kind in words, who, what, who set the time), add one, and the next three. https://aimy-ui-lib.aimy.flairstech.com/components/diary/

### Documents

- **Document page** (`@aimy/document`): Knowledge's document page: the paper and the details beside it (one column below 1100px of its own width). https://aimy-ui-lib.aimy.flairstech.com/components/document/
- **Writing tools** (`@aimy/doc-editor`): Knowledge's writing tools: SelectionMenu (Bold, Italic, Underline, then what AiMY can do with the selected words), WritingToolbar (add a block, formats, headings, lists, quote, undo, redo, AiMY), BlockMenu ('+' or '/' on an empty line) and AiMenu (AiMY for the whole document), wired together in DocEditor over a contenteditable body. https://aimy-ui-lib.aimy.flairstech.com/components/doc-editor/

### Presentations

- **Horizon deck** (`@aimy/horizon-deck`): A presentation told on the orb's horizon: the orb rises on the cover, then hops along the horizon from moment to moment, drawing its path in the sky, rippling the ground where it lands and raising that date onto a glass chip. https://aimy-ui-lib.aimy.flairstech.com/components/horizon-deck/
- **Two lanes deck** (`@aimy/lanes-deck`): A presentation told in two lanes on one time axis: what we learned above, what we did below, an arrow drawn between, past columns kept at full strength, and a glass rail with the legend (Knowledge to Action) and the chapter. https://aimy-ui-lib.aimy.flairstech.com/components/lanes-deck/
- **Chapters deck** (`@aimy/chapters-deck`): A presentation organised by topic, not by date: a proposal, a plan, a pitch, a training. https://aimy-ui-lib.aimy.flairstech.com/components/chapters-deck/

### Data display

- **Stat tiles** (`@aimy/stat-tile`): Sales' figure strip: a caption, one figure, and a sub-line that says what it means, divided by a hairline above, never boxed. https://aimy-ui-lib.aimy.flairstech.com/components/stat-tile/
- **Description list** (`@aimy/description-list`): Label and value pairs in the products' two shapes: beside (Sales' record facts, the label in an 8rem column; stacks when narrow) and stacked (Knowledge's facts, a small upper-case label over the value, a note, a hairline between rows, one control on the right). https://aimy-ui-lib.aimy.flairstech.com/components/description-list/
- **Timeline** (`@aimy/timeline`): Sales' history of one record on a rail: a dot per touchpoint in the tone of how it went, a larger accent node where a step was climbed, month headings, an end cap saying where it began. https://aimy-ui-lib.aimy.flairstech.com/components/timeline/
- **Journey** (`@aimy/journey`): Sales' story of a contact, left to right: a filled dot in the tone of how each step went, joined by a line, and the last step an open ring with a halo, where they stand now. https://aimy-ui-lib.aimy.flairstech.com/components/journey/
- **Data table** (`@aimy/data-table`): Records in columns, in Knowledge's two forms: rows (each row a card, one height, the first column takes its own line below 46rem) and table (a real table in one card: a head band, a hairline between rows, a wash on hover, sub-labels, scrolls sideways). https://aimy-ui-lib.aimy.flairstech.com/components/data-table/
- **Windowed list** (`@aimy/virtual-list`): Sales' windowed list for long lists: only the rows near the view exist, about thirty at a time. https://aimy-ui-lib.aimy.flairstech.com/components/virtual-list/
- **Tree** (`@aimy/tree`): Nested items you open and close (folders, teams, collections). https://aimy-ui-lib.aimy.flairstech.com/components/tree/
- **Sortable list** (`@aimy/sortable-list`): A list people put in their own order. https://aimy-ui-lib.aimy.flairstech.com/components/sortable-list/
- **Swipe row** (`@aimy/swipe-row`): A row on a phone that slides to show an action behind it (archive, snooze), with fullSwipe to run it in one move. https://aimy-ui-lib.aimy.flairstech.com/components/swipe-row/

### Charts

- **KPI widget** (`@aimy/kpi-widget`): Sales' floor widget: one measure over time against what was promised. https://aimy-ui-lib.aimy.flairstech.com/components/kpi-widget/
- **Progress to target** (`@aimy/target-bar`): Sales' attainment bar: the figure of its target and the share in words, then one bar with what is in (solid accent), what AiMY expects could still come (hatched), the target crossing the bar and today's pace as a tick inside it. https://aimy-ui-lib.aimy.flairstech.com/components/target-bar/
- **Bar list** (`@aimy/bar-list`): A bar per category, as QA's audit panel and the operations hub draw them. https://aimy-ui-lib.aimy.flairstech.com/components/bar-list/
- **Funnel** (`@aimy/funnel`): Sales' funnel: a name, a pill bar and a right-aligned count a row. https://aimy-ui-lib.aimy.flairstech.com/components/funnel/
- **Sparkline** (`@aimy/sparkline`): Knowledge's before-and-after line: the line before a change in the reading ink, after it in the brand, the change a dashed line in the action ink, named underneath. https://aimy-ui-lib.aimy.flairstech.com/components/sparkline/
- **Score tile** (`@aimy/score-tile`): QA's quality-score summary: the score in its tone, how far from the goal, how it moved with a Lucide arrow, and a small curve of the period that is also the button opening the full trend (aria-expanded, aria-controls), with the data's source under it. https://aimy-ui-lib.aimy.flairstech.com/components/score-tile/
- **Trend chart** (`@aimy/trend-chart`): QA's quality-score trend: ranges (Segmented), Compare (Chip), average/peak/low figures, a smooth accent curve over a fading area, the previous period dashed, a dashed goal with its pill, peak/low/latest written at their points, flagged dips banded in red, and a pointer or arrow-key readout. https://aimy-ui-lib.aimy.flairstech.com/components/trend-chart/
- **Donut** (`@aimy/donut`): QA's pass/borderline/fail ring: contiguous arcs from twelve o'clock; pointing at a part or its key row (or focusing the row) thickens it with a glow, dims the rest and says it in the centre in its ink. https://aimy-ui-lib.aimy.flairstech.com/components/donut/
- **Heatmap** (`@aimy/heatmap`): QA's goal-by-week grid: a row per goal, a column per period, each cell its score tinted by band, a coaching dot with its note, 'none' where there is no score. https://aimy-ui-lib.aimy.flairstech.com/components/heatmap/
- **Leaderboard** (`@aimy/leaderboard`): QA's achievers list: ranked, no bars; a rank badge in medal inks for the first three, the name, and each measure labelled and right-aligned. https://aimy-ui-lib.aimy.flairstech.com/components/leaderboard/

### Chat widgets

- **Widget frame** (`@aimy/widget-frame`): What every widget in a chat reply sits in: a head that names the result and counts or orders it, with Open in the canvas and Download; the result; and a foot that opens the rest in the canvas instead of a paginator. https://aimy-ui-lib.aimy.flairstech.com/components/widget-frame/
- **Candidate card** (`@aimy/candidate-card`): One candidate in a grid of cards: name, role, the Fit badge, company and location, two skills and how many more, then View profile, Email and Start outreach. https://aimy-ui-lib.aimy.flairstech.com/components/candidate-card/
- **Candidate profile** (`@aimy/candidate-profile`): One candidate in full inside a reply: header with the Fit badge, contact facts, About in three lines with Read all, work experience two jobs deep with Show all, skills, and Start outreach, Download CV, Add note. https://aimy-ui-lib.aimy.flairstech.com/components/candidate-profile/
- **Chat table** (`@aimy/chat-table`): A tool's table in a chat reply: the DataTable with sentence-case headers and three-state sorting, placeholder rows while the tool runs, and the rows form instead of sideways scrolling when the widget is narrow. https://aimy-ui-lib.aimy.flairstech.com/components/chat-table/
- **Ranked list** (`@aimy/ranked-list`): Results best first, one per row, each with its reason in two lines and the Fit badge; the row opens the result. https://aimy-ui-lib.aimy.flairstech.com/components/ranked-list/
- **File drop** (`@aimy/file-drop`): Where files come in: drop them or press to choose. https://aimy-ui-lib.aimy.flairstech.com/components/file-drop/
- **Upload results** (`@aimy/upload-results`): A batch counted by status (Added, Added with warnings, Not added), each a number, an icon and a word, filtering the rows below; it opens on what needs a person, and each row has its fix: Open, See warnings, Upload again. https://aimy-ui-lib.aimy.flairstech.com/components/upload-results/
- **Option list** (`@aimy/option-list`): AiMY offers choices and the person picks, in the thread: one press picks and sends a single choice; several are ticked then sent; each can say what it means; picked, it stays as the record. https://aimy-ui-lib.aimy.flairstech.com/components/option-list/
- **Question flow** (`@aimy/question-flow`): Several questions from AiMY, one at a time, where an answer can lead to a different next question: choices move on in one click, Back keeps every answer, the last sends them all; answered, it reads back as questions and answers. https://aimy-ui-lib.aimy.flairstech.com/components/question-flow/
- **Choice slider** (`@aimy/choice-slider`): A number AiMY asks the person to choose, on the browser's own range control, with the value and what it means in words beside it and a button named with the value. https://aimy-ui-lib.aimy.flairstech.com/components/choice-slider/
- **Link preview** (`@aimy/link-preview`): A link in AiMY's reply as what it is: title, a line about it, the site always shown, its image when it has one; the whole card is the link and says it opens in a new tab. https://aimy-ui-lib.aimy.flairstech.com/components/link-preview/
- **Code diff** (`@aimy/code-diff`): A change to a file line by line: the file and lines added and removed in words, each line marked with a sign and a tint (never colour alone), long unchanged runs folded, wrapping instead of scrolling sideways. https://aimy-ui-lib.aimy.flairstech.com/components/code-diff/
- **Terminal output** (`@aimy/terminal-output`): A command AiMY ran and what it printed: the command with Copy, Running, Finished or Failed with its exit code in words, and the output in mono, wrapping, held to a height. https://aimy-ui-lib.aimy.flairstech.com/components/terminal-output/
- **Test results** (`@aimy/test-results`): What a test run found: the counts in words with what to do, failing suites first and open with their messages, passed suites folded; passed, failed or skipped in words beside each mark. https://aimy-ui-lib.aimy.flairstech.com/components/test-results/
- **Stack trace** (`@aimy/stack-trace`): An error with where it happened, for developer products: kind and message first, the project's own frames shown (each can open the file), library frames folded and counted. https://aimy-ui-lib.aimy.flairstech.com/components/stack-trace/

### AI: conversation

- **Composer** (`@aimy/composer`): Where a person asks AiMY, as the products' voice.js arranges it. https://aimy-ui-lib.aimy.flairstech.com/components/composer/
- **Message** (`@aimy/message`): One conversation turn in Sales' shape: 16px text, 12px corners with the square one on the speaker's side. https://aimy-ui-lib.aimy.flairstech.com/components/message/
- **Streaming text** (`@aimy/streaming-text`): Text that arrives over time: pass the text so far and streaming. https://aimy-ui-lib.aimy.flairstech.com/components/streaming-text/
- **Generative UI** (`@aimy/generative-ui`): AiMY answers with interface drawn only from library parts: GenerativeUI renders a model's show_ui spec (finished or streaming, each part as soon as it is whole) with WidgetFrame, StatTiles, TrendChart, KpiWidget, RankedList, DataTable, Donut, TargetBar, DescriptionList, Notice, Tag and Button. https://aimy-ui-lib.aimy.flairstech.com/components/generative-ui/
- **Thinking** (`@aimy/thinking`): AiMY at work before any words: the particle think-mark (the AiMY mark scattering and gathering, ported from the products) and a line saying what it does. https://aimy-ui-lib.aimy.flairstech.com/components/thinking/
- **Response actions** (`@aimy/response-actions`): What a person can do with one answer (Knowledge's .msg-acts): Copy, Retry, the N sources it stands on, and Useful / Not useful (mutually exclusive, toggles). https://aimy-ui-lib.aimy.flairstech.com/components/response-actions/
- **Suggestions** (`@aimy/suggestions`): One-click questions: openers centred in an empty conversation, follow-ups under an answer. https://aimy-ui-lib.aimy.flairstech.com/components/suggestions/
- **Reasoning** (`@aimy/reasoning`): How AiMY got to an answer, folded under it: 'How this was answered' with steps that say what AiMY did and why (Knowledge's act-log; Sales' 'Why AiMY wrote it this way'). https://aimy-ui-lib.aimy.flairstech.com/components/reasoning/
- **Canvas** (`@aimy/canvas`): The AiMY canvas, where AI lives in a product: every conversation, answer, draft, workflow confirmation and drill-through opens here, never in a Sheet or side panel unless the brief explicitly asks for one. https://aimy-ui-lib.aimy.flairstech.com/components/canvas/
- **Peek** (`@aimy/peek`): AiMY's answer in a card that rises out of the float bar (Sales' .b-peek, Knowledge's .aimy-peek): thinks, then answers; three lines then a fade; press to open the canvas; one-click questions under it. https://aimy-ui-lib.aimy.flairstech.com/components/peek/
- **Message queue** (`@aimy/message-queue`): What a person sends while AiMY is still working waits above the composer ("Sends after this run"), each changeable, removable with Undo, or sent now after stopping the run; useMessageQueue sends them one per run when AiMY is free. https://aimy-ui-lib.aimy.flairstech.com/components/message-queue/
- **Answer versions** (`@aimy/answer-versions`): Every answer a question has had: "2 of 3" with the earlier and later versions beside it, so retrying or changing the question never loses an earlier answer. https://aimy-ui-lib.aimy.flairstech.com/components/answer-versions/
- **Checkpoint** (`@aimy/checkpoint`): A point in the conversation to go back to: a hairline across the thread naming the moment, its time, and Go back to here (done at once, with Undo in a toast). https://aimy-ui-lib.aimy.flairstech.com/components/checkpoint/
- **Context meter** (`@aimy/context-meter`): How much of the conversation AiMY can still keep in mind, said for what it means: quiet below 80%, then that AiMY may lose track of the start, with Summarise and carry on or Start a new chat with a summary; tokens behind the words. https://aimy-ui-lib.aimy.flairstech.com/components/context-meter/

### AI: trust

- **Citations & sources** (`@aimy/citation`): A numbered marker in an answer that points at its source (Knowledge's .cite). https://aimy-ui-lib.aimy.flairstech.com/components/citation/
- **Trust state** (`@aimy/trust-state`): The trust condition of a source, on the source (Knowledge's statusBadge): current (No issues), outdated (Out of date), conflicting, draft, unowned, unused, superseded (also says Not in answers). https://aimy-ui-lib.aimy.flairstech.com/components/trust-state/
- **Trust disclosure** (`@aimy/trust-disclosure`): What an answer is grounded on, said under it (Knowledge's .trust-disclosure): rows in ok, warn, err or none tone, and the warm exclusion ground when nothing could answer, with DisclosureAction for the way forward. https://aimy-ui-lib.aimy.flairstech.com/components/trust-disclosure/
- **Confidence & score** (`@aimy/confidence`): How sure AiMY is about a group of facts, in words, with why (Sales' .b-conf): ok (a check), old (May be out of date, Check again), gap (Partly known), none (Not known yet, Find out more), busy (Checking again). https://aimy-ui-lib.aimy.flairstech.com/components/confidence/
- **Answer origin** (`@aimy/answer-origin`): Where a part of AiMY's answer comes from, said where it is read: your sources, a tool AiMY ran, AiMY's general knowledge (warn ink, may be out of date), or a source AiMY couldn't reach. https://aimy-ui-lib.aimy.flairstech.com/components/answer-origin/
- **When AiMY is unavailable**: https://aimy-ui-lib.aimy.flairstech.com/components/unavailable/

### AI: actions

- **Work state** (`@aimy/work-state`): Where a surfaced item stands, required on every item (doctrine §2.3): detected (Found), recommended (Suggested), drafted (Drafted), staged (Awaiting you), completed (Done), failed (Stopped). https://aimy-ui-lib.aimy.flairstech.com/components/work-state/
- **Entry action** (`@aimy/entry-action`): An action that declares how it behaves (doctrine §3); mode is required so an unclassified action does not compile. https://aimy-ui-lib.aimy.flairstech.com/components/entry-action/
- **Suggestion** (`@aimy/suggestion`): A change AiMY proposes, shown as a change (Knowledge's editor suggestion): old wording struck through, new wording after, Accept, Edit, Reject. https://aimy-ui-lib.aimy.flairstech.com/components/suggestion/
- **Agent runs** (`@aimy/agent-run`): What an agent run shows a person, and adapters from LangChain (LangChain 1.x, LangGraph, Deep Agents) to it: planFromTodos (write_todos), stepsFromToolCalls (running, finished, error into AgentSteps rows, never blank), reviewFromInterrupt and toResume (human-in-the-loop approve, edit, reject, respond, camelCase or snake_case), reasoningFrom (provider reasoning summaries only, empty blocks dropped), textFrom, refusalFrom and endedAs (normalized_finish_reason into a Message status). https://aimy-ui-lib.aimy.flairstech.com/components/agent-run/
- **Agent plan** (`@aimy/agent-plan`): AiMY's own plan for a task of several steps (LangChain write_todos): how far it is in words with a thin bar, done items ticked in full ink, the one in progress turning, waiting ones numbered, a blocked item with its reason in warn ink, "Making a plan" before the list exists, and a mark when the plan came from an earlier request. https://aimy-ui-lib.aimy.flairstech.com/components/agent-plan/
- **Agent steps** (`@aimy/agent-steps`): AiMY's work step by step while it runs (Sales' curation trace): what it is doing with a running clock, a line saying the person can leave, steps that appear as they start, beat while live and tick with what they found. https://aimy-ui-lib.aimy.flairstech.com/components/agent-steps/
- **Action review** (`@aimy/action-review`): AiMY asks before it acts: an agent's human-in-the-loop interrupt as cards in the thread, one per action, each with what it will do as a question, the exact values, and the answers it allows: the action's own verb to go ahead, Change it (values become fields, JSON checked), Don't do it with what to do instead, or an answer for a question tool. https://aimy-ui-lib.aimy.flairstech.com/components/action-review/
- **Action autonomy** (`@aimy/action-autonomy`): Which of AiMY's actions it may take without asking, tool by tool: Always ask, Ask over a limit (an amount the person sets) or Do it, then tell me; irreversible ones locked to asking with the reason; every change in a toast with Undo. https://aimy-ui-lib.aimy.flairstech.com/components/action-autonomy/
- **Tool results** (`@aimy/tool-results`): What each tool call found, drawn as the right part: a renderer per tool name draws a finished call as a library part (CandidateCards, ChatTable); any other call, and any call running or failed, is a plain card saying what it does, where it is, and, folded, exactly what went in and came out. https://aimy-ui-lib.aimy.flairstech.com/components/tool-results/
- **Helper agents** (`@aimy/helper-agents`): Work AiMY hands to helper agents (Deep Agents' subagents) as cards under the step that started them: name, what it was asked, Working, Done or Didn't finish, its newest words or result, its own steps. https://aimy-ui-lib.aimy.flairstech.com/components/helper-agents/
- **Run status** (`@aimy/run-status`): RunStatus answers "What is AiMY doing?" from the plan, the steps and what waits on the person, without touching the run. https://aimy-ui-lib.aimy.flairstech.com/components/run-status/
- **Staged changes** (`@aimy/staged-changes`): AiMY's suggested values tried on the real fields: StagingProvider, useStaged per field, useStaging().stage(changes) to fill them; StagedNote under each changed field ("AiMY changed this from Draft", Keep, Put back) and StagedBar for the form (Keep all, Put all back with Undo). https://aimy-ui-lib.aimy.flairstech.com/components/staged-changes/
- **Change history** (`@aimy/change-history`): One history of what changed on a screen and who changed it, AiMY or the person, each with Undo; Take back AiMY's changes undoes only AiMY's, newest first, leaving the person's edits. https://aimy-ui-lib.aimy.flairstech.com/components/change-history/
- **Change review** (`@aimy/change-review`): A governed or irreversible change, reviewed before it runs (Knowledge's commit surface): Now → After, why, 'What this will do' (changes, cautions, what is skipped), Reversible for 24h, and a typed word for destructive changes. https://aimy-ui-lib.aimy.flairstech.com/components/change-review/
- **Version list** (`@aimy/version-list`): A document's versions (Knowledge's versionList). https://aimy-ui-lib.aimy.flairstech.com/components/version-list/
- **Activity** (`@aimy/activity`): What happened, who did it and when (Sales' activity rows): the subject, the outcome in its tone, then who and when, with the note under it. https://aimy-ui-lib.aimy.flairstech.com/components/activity/
- **Set-scope bar** (`@aimy/set-scope-bar`): Bulk work states its scope: N selected, of what, filtered how, the actions that apply, and Clear (the design system's set-scope bar; neither product draws one). https://aimy-ui-lib.aimy.flairstech.com/components/set-scope-bar/
- **Audit trail** (`@aimy/audit-trail`): A governed record of changes (design system spec): what changed, who and how, when, and Revert or Irreversible on every entry. https://aimy-ui-lib.aimy.flairstech.com/components/audit-trail/
- **Decision zone** (`@aimy/decision-zone`): A proposal with operational consequences decided in place (design system spec): the question, its consequence and how long it stays reversible, Accept / Edit / Reject (edit required), Awaiting you, then what was decided and Undo. https://aimy-ui-lib.aimy.flairstech.com/components/decision-zone/
- **Step list** (`@aimy/step-list`): The compact step list (design system spec): done with what it found ('3 matches · 1.2s'), running, pending with its number, failed. https://aimy-ui-lib.aimy.flairstech.com/components/step-list/

### AI: memory

- **Brief** (`@aimy/brief`): What AiMY has to say at the top of a page, from parts: Brief (wash, accent or plain ground), BriefHead (Sales' large Today title, or the small AiMY label with a work state), BriefLines with BriefLink numbers, BriefFigure (one large figure and its sentence), BriefDeck, BriefActions, BriefStarts (ways to start with counts and reasons), BriefNext (Knowledge's 'Worth asking'). https://aimy-ui-lib.aimy.flairstech.com/components/brief/
- **Memory**: https://aimy-ui-lib.aimy.flairstech.com/components/memory/
- **AiMY note** (`@aimy/aimy-note`): A sentence from AiMY on a record or card with where it came from (Sales' .b-aimy): the mark, one useful sentence, the source line, one optional control. https://aimy-ui-lib.aimy.flairstech.com/components/aimy-note/
- **Briefing** (`@aimy/briefing`): A briefing item's Acknowledge, and Dismiss with one-click reasons in place, each with Undo (doctrine §5.9; design system spec). https://aimy-ui-lib.aimy.flairstech.com/components/briefing/
- **Autonomy** (`@aimy/autonomy`): How much AiMY may do without asking, per kind of work, with the evidence it has earned it: Ask me first / Do it, then tell me / Do it, keep a log. https://aimy-ui-lib.aimy.flairstech.com/components/autonomy/
- **Agent bridge** (`@aimy/agent-bridge`): AgentProvider lets AiMY see and work the parts on a page that have an agent id (Combobox, Select, InlineEdit, Tree, SortableList): bridge.tools() hands their actions to a model as tools, bridge.act runs the calls. https://aimy-ui-lib.aimy.flairstech.com/components/agent-bridge/
- **Usage** (`@aimy/usage`): How much of AiMY a person has used (Knowledge's usage popover): groups by period, rows 'N of M' with a meter and what it means. https://aimy-ui-lib.aimy.flairstech.com/components/usage/
- **Usage limits** (`@aimy/usage-limit`): What a person is told at a usage limit, in the products' words: past your share (You can keep going), limit reached (when it starts again), stopped by an admin (who can turn it back on); always what still works. https://aimy-ui-lib.aimy.flairstech.com/components/usage-limit/
- **Model picker** (`@aimy/model-picker`): Which AiMY model answers (design system spec): the AI dot, the name and tag, and a menu where each model says what it is for. https://aimy-ui-lib.aimy.flairstech.com/components/model-picker/

### AI: voice

- **Orb** (`@aimy/orb`): The Silk orb: hair-fine strands of light on a turning drum (ported from the products' voice.js). https://aimy-ui-lib.aimy.flairstech.com/components/orb/
- **Voice mode**: https://aimy-ui-lib.aimy.flairstech.com/components/voice-mode/
- **Note taker** (`@aimy/note-taker`): AiMY takes notes in a meeting, hearing only you. https://aimy-ui-lib.aimy.flairstech.com/components/note-taker/
- **Meeting in the canvas**: https://aimy-ui-lib.aimy.flairstech.com/components/note-canvas/

### AI: standards

- **A2UI** (`@aimy/a2ui-surface`): An A2UI surface drawn with AiMY's own parts: useA2ui folds the agent's messages, A2uiSurfaceView draws a surface through GenerativeUI (catalogue parts only, anything else dropped and named) and sends a person's actions back as A2UI action messages. https://aimy-ui-lib.aimy.flairstech.com/components/a2ui-surface/
- **AG-UI** (`@aimy/ag-ui`): AG-UI (CopilotKit's open agent-to-app protocol) folded into the shapes the AI parts read: useAgUiRun / agUiReducer take every event (runs, text, reasoning, tool calls with streamed args, state snapshots and JSON Patch deltas, activities, steps, subagents, interrupts, custom events) and give messages, reasoning, tool calls, the agent's state (its plan), helpers and how the run ended. https://aimy-ui-lib.aimy.flairstech.com/components/ag-ui/

### Also in the registry

- **ThemeScript** (`@aimy/theme-script`): Put inside <head>.
- **ThemeToggle** (`@aimy/theme-toggle`): The one-click light/dark switch from the AiMY topnav.
- **Icon** (`@aimy/icon`): Renders a lucide-react glyph at an AiMY size (xs 12, sm 14, md 16, lg 20, xl 24), stroke 2, hidden from screen readers unless given a label.
- **AimyMark** (`@aimy/aimy-mark`): The AiMY logo: the mark alone (variant icon) or with the wordmark (variant lockup), path data verbatim from the canonical logo.
- **Input** (`@aimy/input`): A one-line text field.
- **Textarea** (`@aimy/textarea`): Several lines that grow with the text up to 12 lines, then scroll.
- **PasswordField** (`@aimy/password-field`): A secret (API key, token, password), masked, in the mono face, with a show/hide control inside the field that names what it will do.
- **Popover** (`@aimy/popover`): A small panel tied to a control, for a few fields or an explanation with a button.
- **Calendar** (`@aimy/calendar`): A month grid, single day or range, weeks from Monday: today outlined, the choice in the accent, a range on an accent wash.
- **VoiceStage** (`@aimy/voice-stage`): A voice conversation as a place: the page goes away, one orb stays with a line saying what it does (Listening, Thinking, Answering, You're muted, or the error in words), the session clock, and mute and end.
- **SourceList** (`@aimy/source-list`): The sources an answer stands on (Knowledge's sourceRow): number, kind, title, where it came from, trust state; a row opens the document.
- **Score** (`@aimy/score`): A rating out of 100 with a three-bar meter (Knowledge's ICP Fit badge): high from 75, medium from 50, low below.
- **SourceLine** (`@aimy/source-line`): Where an answer's facts came from, in one plain line under it (Sales' .s-ans-cite): 'From your last 3 calls'.
- **ConflictPair** (`@aimy/conflict-pair`): Two sources that disagree, side by side, each with trust state, what it says, how it is used and 'Make this the one' (a review action into ChangeReview).
- **MemoryPanel** (`@aimy/memory-panel`): What AiMY carries into this conversation from an earlier thread (Knowledge's memory panel), with Answer without it always present, and each line forgettable with Undo.
- **MemoryList** (`@aimy/memory-list`): Everything AiMY remembers about a person or account, with where each came from; forget one in a click with Undo, or all of it after one inline confirm.
- **Rail** (`@aimy/rail`): Sales' left column of standing facts, Knowledge's drawer below 1040 (scrim, Escape, focus in and back).
- **Deck** (`@aimy/deck`): The engine both presentation templates share: a fixed 1920x1080 stage scaled whole to its frame (letterboxed when presenting), keys (arrows, Space, Page Up and Down, Home, End), click to go on or back, Present full screen, a speaker view in its own window (each slide's notes, what comes next, a clock), words set smaller until they fit their room with deckProblems and onProblems saying what to cut, and the motion borrowed from the Chrome extension: the logo flying between the cover, the header and the close, the header mark's dots thinking between moments, drifting blooms and rising dust, figures counting up, titles word by word.
