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

Showing data (the Data page, /foundations/data/):

- Every number says what it is against: a target, band or limit someone actually set, the last period, or a usual day. Never invent a target or a plan to compare with; with nothing set, say so in words (`No band set`, `No target set`), never 0 or a blank. Put the action that uses the number beside it.
- Pick the visual by the question the reader asks: a state is a `Tag`; a value against a band or range is `BandFit`; progress to a target is `TargetBar`; one headline figure is `StatTile` or `KpiWidget`; movement is `Sparkline` (in a row or tile) or `TrendChart` (when the shape is the point); parts of a whole are `Donut` (two to five) or `BarList` (more, sorted); a ranking is `Leaderboard` (people), `RankedList` (in a reply, when the reason matters) or `BarList`; drop-off is `Funnel`; when it happens is `Heatmap`; exact values to look up are a `DataTable`. A chart only when its shape tells more than the figure; one or two values are words or a tag.
- A state is words and colour, never colour alone; its tone says whether it is a problem for us. A direction is an arrow and words that agree ("↑ 5% above band", "↓ 3 fewer than last week"), never an arrow, a colour or a bare "+5%" on its own.
- Whatever explains a number opens on hover, keyboard focus and tap alike (`HoverCard`), never on hover only; a `Tooltip` holds only read-only words on a control that takes focus. How the number is worked out goes in the card as a `Formula`.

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

An agent at work (AiMY running tools, from LangChain or any agent backend; map the stream once: `@aimy/agent-run` for LangChain and LangGraph, `@aimy/ag-ui` for AG-UI, `@aimy/ai-sdk` for the Vercel AI SDK, all onto one tool-call lifecycle):

- Show the run in the canvas, above AiMY's words (`Message` `before`), in this order: the plan (`AgentPlan`), the reasoning summary (`Reasoning text`), the steps (`AgentSteps`), then anything waiting on the person (`ActionReview`). Never in a side sheet, a panel of its own, or behind a spinner.
- A task of three steps or more shows AiMY's plan. One item is in progress at a time; a blocked item stays open and says why; nothing is ticked that didn't finish. A plan from an earlier request says so. If AiMY stops with items open, its answer says which and why.
- Every tool call is a step in words, never a blank card: what it is doing while it runs, what it found when done, the reason when it fails. The same call changes in place; parallel calls resolve on their own (`stepsFromToolCalls`).
- AiMY asks before anything with side effects (sending, writing, deleting, spending), in the thread with `ActionReview`: a question that names the action, the exact values, the action's own verb on the go-ahead button. Read-only calls never ask. Risky actions allow only go ahead or don't; allow changing the values only where that is safe; use an answer (respond) only for a tool that asks the person something. A batch is answered card by card and sent together. A no carries what to do instead, so AiMY doesn't simply retry. Every answer counts only from the person's own click or key, never from script on the page; and since a browser agent's clicks look like a person's, the act itself checks again: a go-ahead for values that changed while the person decided does nothing (the bridge does this; a backend refuses an approval whose data moved).
- Reasoning shows only the summary the model provider sends, folded above the answer, its newest sentence visible while it streams. Never raw chain-of-thought, encrypted reasoning or token counts, on screen or in what reaches the browser. After the answer, "How this was answered" (`Reasoning steps`) says what AiMY did and why, in steps a person can check.
- AiMY never says it did something without the tool's result to show for it. When a source didn't answer, it says so first and plainly; anything from its own background knowledge is labelled as such.
- How a turn ended comes from the finish reason (`endedAs`): a length limit is `status="cut"` (keeps the words, says to carry on), a refusal is `status="refused"` (said plainly, not as an error), an error is `failed` with Retry.
- Retry and editing an earlier question run the tools again, and what they did is not undone. When a run acted, Retry says what will run again (`ResponseActions retryRepeats`).
- People steer a run. The plan takes changes to the steps AiMY hasn't started (`AgentPlan onChange`, sent back with `planToTodos`). While a run is going the composer stays open: what is sent waits in `QueuedMessages` ("Sends after this run"), changeable, removable with Undo, or sent now after stopping the run. "What is AiMY doing?" (`RunStatus`) answers from the plan and the steps, never by guessing or interrupting.
- A run outlives the screen. Coming back, `RunBanner` says it is still working, needs an answer, finished or couldn't finish, with the one action that goes there; a review waiting over ten minutes says how long (`ActionReview askedAt`). A run with no new step for a few minutes says it has gone quiet, with Stop it (`RunBanner quietSince`, `onStop`). What it did while the person was away is a `RunRecap`: what can't be undone first.
- When a run goes wrong, `RunProblem` says which kind: it stopped before it finished (nothing to take back; what it found is kept) or did something wrong (Take back what AiMY did leads). Never one red error for both.
- Work handed to helper agents shows as `HelperAgents` cards under the step that started them; one failing never hides the others.
- Retrying or changing a question keeps the earlier answers (`AnswerVersions`, "2 of 3").
- What AiMY may do without asking is the person's setting, per action, on one scale for the backend and the page (`ActionRule`: ask, over a limit, tell, log; `ActionAutonomy` sets it); anything irreversible stays locked to asking. Drive the agent from it (`toInterruptOn`, `shouldAsk`) and the bridge from the same rules (`<AgentProvider rules={rules}>`). Offer "Do it and stop asking" on `ActionReview` (`onStopAsking` with `stopAsking`, Undo in its toast), and after five unchanged go-aheads say so (`approvedInARow`); never for what can't be undone.
- An answer says where its parts come from (`AnswerPart`): your sources, a tool, or AiMY's general knowledge, labelled and in warn ink; a source that didn't answer is said first. A claim a decision rests on says whether it was checked and by what (`Claim`), with Check it on one that wasn't.
- Screen readers hear AiMY's status once, from the page's one region (`announce`), never an answer word by word: a streaming `Message` is busy until it is done.
- A tool's result is drawn as the library part that fits (`ToolResults` renderers: CandidateCards, ChatTable); anything else is a plain card in words, with exactly what went in and came out one click away. Never raw JSON in the open.
- Build and test agent screens before the backend exists with `useMockStream` (`@aimy/agent-mock`), shaped like LangChain's `useStream`.
- AiMY's suggestions for a form are tried on the real fields (`StagingProvider`, `useStaged`, `StagedBar`, `StagedNote`): each changed field says what it was, with Keep and Put back; nothing is saved until the person keeps it.
- The bridge knows what the person changed by hand (`bridge.noteEdit`), shows it in read_screen, and asks before changing that part again. App rules no autonomy level covers ("not on a locked record") go in `beforeAct`, which cancels a change with a sentence AiMY reads.
- One history for both: inside an `AgentProvider` the bridge records every change into the page's history; `<ChangeHistory />` shows it with each Undo, and `useAgentHistory()` adds the person's own edits. It takes back only AiMY's when asked.
- When AiMY needs the person to choose, it asks in the thread: `OptionList` for choices, `QuestionFlow` for several questions, `ChoiceSlider` for a number with what it means. Never a modal or a dropdown.
- Long conversations: `Checkpoint` to go back (at once, with Undo); `ContextMeter` when the conversation is nearly too long for AiMY, with Summarise and carry on.
- For developer products, AiMY's output is `CodeDiff`, `TerminalOutput`, `TestResults` and `StackTrace`; never a stack trace for anyone else (use `RecoveryState`).
- Open standards: agents that speak A2UI (1.0; 0.9 and 0.8 are upgraded) draw only from the catalogue (`A2uiSurfaceView`, catalog at /a2ui/catalog/v2.json); pass `onDataChange={a2ui.apply}` so fields write the person's answers back, and offer the page's actions to the agent only through `bridgeFunctions(bridge)`, so the person's rules still decide. Agents that speak AG-UI are read with `useAgUiRun` into the same parts; answer their interrupts with `reviewFromAgUi` and `agUiResume`, which answers every open one.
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
- Let AiMY work the screen through the agent bridge (`@aimy/agent-bridge`): wrap the page in `AgentProvider` with the person's rules (`rules`, the same `ActionRule`s the agent uses), give each part AiMY may change an `agent` id, put `AgentAsks` where AiMY asks (each ask is an `ActionReview` card), and hand `bridge.tools()` to the model. Every action returns its undo; what can't be undone is `undoable: false` and always asks. Never let AiMY change the page any other way.
- Show changes the moment the person acts and save behind (`@aimy/feedback`): `useUndoable` for act-then-toast-with-Undo, `useOptimisticValue` for any controlled part with `SaveStatus` beside it, `ActionButton` for a button that reports its own progress. A failed save goes back and says why with Try again; throw `UserFacingError` when your message is already written for people.
- Give every page one `CommandBar` (`@aimy/command-bar`) inside the `AgentProvider`; add the app's own commands with `useCommand` (they are AiMY's tools too; AiMY asks before running one unless it says `undoable: true` or a `level`, and `undoable: false` asks the person too). Ctrl+Z outside a field takes back the last change; never hand-write another undo.
- When AiMY answers with interface, give the model `uiPrompt(AIMY_UI)` and `showUiTool(AIMY_UI)` and draw its answer with `GenerativeUI` (`@aimy/generative-ui`); never render model HTML or code. Send `onProblems` back to the model.
- Test it with `@aimy/behaviors-testing`: `ariaProblems` and `singleTabStopProblems` must come back empty.
- Anything that animates in a loop (a canvas, a requestAnimationFrame loop, a pet) stops while it is off screen or the tab is hidden (`useOnScreen`). Load anything heavy the first time it is shown, with a dynamic import, as `AimyPet` loads its engine; an optional CSS sheet (`@flairstech-aimy/tokens/pet.css`) is imported only by the apps that use it.

Pets (AiMY's desktop pets):

- Each product has its own pet (`PET_FOR_PRODUCT`: Sales Lilac, Knowledge Wisp, Talent Indigo, QA Pixel, Voice Orb), in the product's chosen look (pixel, sticker or glossy), drawn with `AimyPet`. Never two pets for one product.
- Move her with the product's real events through her handle (`send("typing")`, `send("submit")`, `send("reply")`, `send("replyDone")`, `send("meetingStart")` …), never by forcing states in product code; an event her state machine doesn't allow is refused and reported.
- Her bubble (`speech`) says her line and offers one-click choices; it never takes focus and never asks for a confirmation to close. Before she records a meeting, consent comes first (`askConsent`, then `agree`).
- Import `@flairstech-aimy/tokens/pet.css` once in an app that shows a pet.

Never:

- Never use a native `<select>`, an inline `onclick` string, a coloured left-edge stripe, gradient text, or a pulsing decorative dot.
- Never build a dropdown, dialog or menu by hand; use the library's, which carry the keyboard model and ARIA.
- Never fix a bug you find in passing without saying so.
- Never expand scope. When matching a design from another page, copy its style, not its content.

Icons are Lucide only, on the 24 grid at stroke 2.
