import type { Metadata } from "next"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { CopyButton } from "@/registry/aimy/ui/copy-button"
import { Tag } from "@/registry/aimy/ui/tag"
import { PageHeader, slug } from "@/components/docs/page"
import site from "@/site.json"

export const metadata: Metadata = { title: "What's new" }

// A timeline, newest first. Releases, patches and site changes are each their
// own entry (Nour, 11 Nov: patches get their own place, not folded into a
// release). An entry is a title of a few words, one short line per change
// with the part's name as a link, what to do before updating when anything,
// and the one command that takes it.

type Kind = "new" | "changed" | "fixed"
type Item = { kind: Kind; name: string; href?: string; text: string }
type Entry = {
  label: string
  type: "Release" | "Patch" | "Site"
  date: string
  title: string
  items: Item[]
  /** What to do first, in one sentence. Only when someone must act. */
  before?: string
  /** The one command that takes it. */
  run?: string
}

const BOTH = "pnpm up @flairstech-aimy/ui@latest @flairstech-aimy/tokens@latest"
const c = (name: string) => `/components/${name}/`

const ENTRIES: Entry[] = [
  {
    label: "2.4.0",
    type: "Release",
    date: "21 Dec 2026",
    title: "The new AiMY look",
    before: "Check your screens: buttons default to the new secondary variant (pass variant=\"brand\" where you meant the filled one), and AppShell draws no top bar unless you pass topnav.",
    items: [
      { kind: "changed", name: "Tokens", href: "/foundations/color/", text: "Two blues, links in a link blue, violet only for AiMY, no muted ink, no pure white, a darker dark card and lighter edges." },
      { kind: "new", name: "NavCard", href: c("nav-card"), text: "The side nav as a floating card: products at its head, the person and the theme at its foot; it folds to a rail and becomes a drawer on small screens." },
      { kind: "new", name: "BriefGreeting, ListenOrb", href: c("brief-greeting"), text: "The home brief's head: the greeting, the day, and AiMY's orb to listen to it." },
      { kind: "new", name: "InsightMark", href: c("insight-mark"), text: "What AiMY noticed about a record, behind AiMY's mark." },
      { kind: "new", name: "flip()", href: "/foundations/behaviors/", text: "A layout change moves each element from where it was instead of jumping." },
      { kind: "changed", name: "Button", href: c("button"), text: "8px corners everywhere and a new secondary variant, now the default; the text button is in the link blue." },
      { kind: "changed", name: "Menu, Popover, HoverCard, Toast", href: c("menu"), text: "Solid panels with the card edge, 12px corners and the floating shadow." },
      { kind: "changed", name: "Card", href: c("card"), text: "No shine or shadow at rest; it lifts on hover with a pointer only." },
      { kind: "changed", name: "Composer", href: c("composer"), text: "The floating bar opens into two rows; a calmer beam and a flat violet send." },
      { kind: "changed", name: "AppShell, Rail", href: c("app-shell"), text: "No top bar: its parts move into the rail's head and foot cards; Sales' rail folds, its doors to icons." },
      { kind: "changed", name: "SideNav", href: c("side-nav"), text: "QA's side nav is Knowledge's card with its findings; no blur, no violet." },
      { kind: "changed", name: "Document", href: c("document"), text: "The document on a sheet, and Edited blocks that mark a change waiting." },
      { kind: "changed", name: "DocEditor", href: c("doc-editor"), text: "Notion-style block editing with + and a / menu, and one writing menu for formatting and AiMY." },
      { kind: "changed", name: "Package", text: "Dialog, Formula, BandFit, HoverCard, the agent bridge and generative UI are exported from @flairstech-aimy/ui." },
    ],
    run: BOTH,
  },
  {
    label: "2.3.0",
    type: "Release",
    date: "10 Dec 2026",
    title: "Agent avatars & the AiMY team",
    items: [
      { kind: "new", name: "AgentAvatar", href: c("agent-avatar"), text: "Each AiMY agent as the mark on its own gradient: glass in light, chrome in dark, with the files for profile photos and app icons." },
      { kind: "new", name: "AiMY team", href: "/ai-tools/", text: "The /aimy-team skill and six Claude Code subagents, from brief to reviewed screen; npx shadcn add @aimy/team." },
      { kind: "new", name: "RadioGroup", href: c("radio-group"), text: "A required choice in a form, with nothing picked until the person picks." },
      { kind: "new", name: "SectionHead", href: c("section-head"), text: "A section's heading with how many it holds and its one action." },
      { kind: "new", name: "TypeToConfirmInline", href: c("dialog"), text: "The typed confirmation on the page itself; ready waits for a required reason." },
      { kind: "changed", name: "NotificationCenter", href: c("notification-center"), text: "Sections, loading and failed states, its own empty words, a Show all foot, and the full date on hover." },
      { kind: "changed", name: "DataTable", href: c("data-table"), text: "A row can open in place, from a chevron at its end." },
      { kind: "changed", name: "StepList", href: c("step-list"), text: "Steps can be pressed, with the current one marked: a setup or a tour." },
      { kind: "changed", name: "WorkState", href: c("work-state"), text: "Working, for what AiMY is doing now, and Expired, for a suggestion whose time passed." },
      { kind: "changed", name: "Suggestion, DecisionZone", href: c("decision-zone"), text: "Receipts in the product's own words; Ask again can stand in for Edit." },
      { kind: "changed", name: "Message", href: c("message"), text: "side=\"start\" puts other people's turns on their own side, with their names." },
      { kind: "changed", name: "SideNav, TopNav", href: c("side-nav"), text: "Page groups with headings; links can go through the app's router." },
      { kind: "fixed", name: "Composer", href: c("composer"), text: "Attach and Dictate are Send's height, so the row's buttons line up." },
    ],
    run: BOTH,
  },
  {
    label: "2.2.2",
    type: "Patch",
    date: "4 Dec 2026",
    title: "Checked code & agent seams",
    before: "An action no rule covers now asks first; give your own actions a level (tell) if they should act and tell.",
    items: [
      { kind: "changed", name: "check_code", href: "/ai-tools/", text: "Reads JSX as code, knows library copies by content, has seven new rules, and names the real import, prop or token when an agent's is wrong." },
      { kind: "new", name: "ESLint plugin", href: "/ai-tools/", text: "@flairstech-aimy/eslint-plugin runs the same rules in the editor and CI, on TypeScript and CSS; the starters and init set it up." },
      { kind: "new", name: "suggest_token, map_to_components", href: "/ai-tools/", text: "The MCP server gives the token for a raw value, and reads a mock's HTML as the AiMY parts it should become." },
      { kind: "changed", name: "MCP search", href: "/ai-tools/", text: "Props from the types, a checked example for every item, several needs in one search, and the names the rules use." },
      { kind: "changed", name: "ActionAutonomy", href: c("action-autonomy"), text: "One scale (ask, over, tell, log) on the page and the backend; \"Do it and stop asking\" keeps the rule, and Undo puts it back." },
      { kind: "changed", name: "ActionReview", href: c("action-review"), text: "Only the person answers, never a page script; it says when AiMY stops waiting, and refuses a go-ahead for values that moved." },
      { kind: "changed", name: "AgentBridge", href: c("agent-bridge"), text: "Receipts in a few words (AiMY changed Company, Taken back); WebMCP on the current draft." },
      { kind: "changed", name: "Announcements", href: "/foundations/behaviors/", text: "Every part says its status through one live region (useAnnounce), so screen readers hear each change once." },
      { kind: "new", name: "AI SDK, AG-UI, A2UI", href: c("agent-run"), text: "A Vercel AI SDK adapter; AG-UI interrupts answered as their schema asks; A2UI 1.0 messages pass through unchanged." },
      { kind: "changed", name: "DatePicker, VirtualList", href: c("date-picker"), text: "Dates can be typed; a list says its total, so browser agents read both." },
      { kind: "new", name: "BandFit", href: c("band-fit"), text: "How far a figure sits from its band, and the Data guide on which visual fits which data." },
      { kind: "new", name: "DTCG tokens", href: "/tokens/aimy.tokens.json", text: "The tokens as DTCG 2025.10 files, for Figma and other design tools." },
      { kind: "fixed", name: "TopNav, Deck, CardFoot, EntryAction", href: c("topnav"), text: "Buttons side by side share a height, and a card's actions wrap at phone width instead of spilling out." },
      { kind: "fixed", name: "Citation, WorkState", href: c("citation"), text: "Numbers and state words reach 4.5:1 in both themes; the dark accent ink is a shade lighter for the same reason." },
      { kind: "fixed", name: "text-body", href: "/foundations/typography/", text: "Sets the type size only; it no longer paints words in the page's own colour. bg-body and border-body still work." },
    ],
    run: BOTH,
  },
  {
    label: "2.2.1",
    type: "Patch",
    date: "1 Dec 2026",
    title: "Fields in line, sums & toasts",
    items: [
      { kind: "new", name: "FieldRow", href: c("field"), text: "Fields side by side share their rows, so every box on a line starts at one height when a label or help wraps." },
      { kind: "new", name: "Formula", href: c("formula"), text: "Explains how a number is worked out as an equation with the person's own figures, not a paragraph; negative figures are written as maths writes them." },
      { kind: "new", name: "Toast tones", href: c("toast"), text: "celebrate when a target someone set is reached, warn when it's done but needs a look; titles over 40 characters are reported in development." },
      { kind: "changed", name: "Select", href: c("select"), text: "Inside a Field it takes the text fields' height, so a row of fields shares one bottom edge. On its own it stays the 32px pill." },
      { kind: "changed", name: "Visual audit", href: "/agents/visual-audit.js", text: "Finds fields side by side whose boxes start at different heights or are different heights." },
    ],
    run: BOTH,
  },
  {
    label: "2.2.0",
    type: "Release",
    date: "30 Nov 2026",
    title: "Agents, standards & pets",
    before: "If your code handles every TurnStatus in a switch, add the two new ones, cut and refused.",
    items: [
      { kind: "new", name: "Agent runs", href: c("agent-run"), text: "Map an agent's stream once (LangChain, LangGraph, Deep Agents or your own) and show its plan, steps, reasoning summary, approvals and how it ended." },
      { kind: "new", name: "AgentPlan", href: c("agent-plan"), text: "AiMY's own plan for a task: how far it is, the step in progress, and why a blocked step is waiting." },
      { kind: "new", name: "ActionReview", href: c("action-review"), text: "AiMY asks before it acts: go ahead with the action's own verb, change the values, say no with what to do instead, or answer its question." },
      { kind: "changed", name: "Reasoning", href: c("reasoning"), text: "Shows a model's reasoning summary as it streams, folded above the answer; never raw thinking." },
      { kind: "changed", name: "Message", href: c("message"), text: "The run goes above AiMY's words; an answer cut off by a length limit, or a refusal, says so plainly." },
      { kind: "changed", name: "ResponseActions", href: c("response-actions"), text: "Retry says when it runs the answer's actions again." },
      { kind: "new", name: "Steering", href: c("agent-plan"), text: "People change the plan as AiMY works, queue what they send meanwhile (QueuedMessages), and ask what it is doing (RunStatus)." },
      { kind: "new", name: "Long runs", href: c("helper-agents"), text: "Helper agents on their own cards, a banner for a run that outlives the screen, and every version of an answer kept." },
      { kind: "new", name: "ActionAutonomy", href: c("action-autonomy"), text: "People set, per action, whether AiMY asks, asks over a limit, or acts and tells them; it drives the agent's approvals." },
      { kind: "new", name: "AnswerOrigin", href: c("answer-origin"), text: "Says which parts of an answer come from your sources, a tool or AiMY's general knowledge." },
      { kind: "new", name: "ToolResults, useMockStream", href: c("tool-results"), text: "Tool results drawn as library parts, and a scripted agent stream to build screens before the backend exists." },
      { kind: "new", name: "check_code", href: "/ai-tools/", text: "The MCP server checks an agent's code against the rules before anyone sees it." },
      { kind: "new", name: "A2UI, AG-UI", href: c("a2ui-surface"), text: "Agents that speak the open standards draw AiMY screens from the catalogue (/a2ui/catalog.json) and feed the same AI parts." },
      { kind: "new", name: "show_component", href: "/ai-tools/", text: "In Claude, ChatGPT and VS Code, the MCP server shows a part in AiMY's look inside the conversation (MCP Apps)." },
      { kind: "new", name: "Staged changes, ChangeHistory", href: c("staged-changes"), text: "AiMY fills the real fields for you to keep or put back; one history of your changes and AiMY's, each with Undo." },
      { kind: "new", name: "OptionList, QuestionFlow, ChoiceSlider", href: c("option-list"), text: "AiMY asks for a choice, several answers or a number, in the thread." },
      { kind: "new", name: "Checkpoint, ContextMeter, LinkPreview", href: c("checkpoint"), text: "Go back to a point in the conversation; know when it is too long for AiMY; links shown as what they are." },
      { kind: "new", name: "CodeDiff, TerminalOutput, TestResults, StackTrace", href: c("code-diff"), text: "Developer output, said in words as well as colour." },
      { kind: "new", name: "Highlight, shortcuts", href: c("highlight"), text: "Search that forgives typing and marks the match; shortcuts shown right on every platform; bars that stay above a phone's keyboard." },
      { kind: "changed", name: "Composer", href: c("composer"), text: "Up arrow brings back earlier questions." },
      { kind: "new", name: "AimyPet", href: c("aimy-pet"), text: "AiMY's desktop pets: one per product (Lilac, Wisp, Indigo, Pixel, Orb), three looks, twenty-nine states moved by the product's own events, with her line and one-click choices." },
      { kind: "changed", name: "Rules for agents", href: "/ai-tools/", text: "A short core every agent reads, with each topic and component family in its own file, read only when the task needs it: AGENTS.md is about 2,900 tokens instead of 11,700 in 2.1.4, the build skill 1,100 instead of 8,700. The MCP server pages its answers and sends source only when asked, so a typical build (the rules, one search, three parts) costs about 5,400 tokens instead of 21,500." },
      { kind: "changed", name: "Orb, Thinking", href: c("orb"), text: "Their animation loops stop off screen and in hidden tabs. A voice orb and ten think-marks scrolled out of view used to run 658 frames and take 65 ms of the main thread every second; now they take none, and on screen they run as before. Pets are drawn when they come into view, and their 43 KB engine loads only when one is shown." },
      { kind: "changed", name: "Agent bridge", href: c("agent-bridge"), text: "Knows what the person changed by hand and asks before changing it again; beforeAct cancels a change with a reason." },
      { kind: "fixed", name: "AgentSteps", href: c("agent-steps"), text: "A long step or result wraps on a narrow card, with its time and chevron on the first line; long runs read in minutes (21m 24s); tool names keep their capitals (CRM lookup)." },
    ],
    run: BOTH,
  },
  {
    label: "Agents",
    type: "Site",
    date: "30 Nov 2026",
    title: "Rules for every agent",
    items: [
      { kind: "new", name: "init", href: "/ai-tools/", text: "Puts the rules and skills where Codex, Gemini CLI, Copilot, Cursor and Windsurf look, not only Claude: GEMINI.md, Copilot's instructions file and .agents/skills." },
      { kind: "new", name: "MCP server", href: "/ai-tools/", text: "Connect it from Codex, Gemini CLI and Windsurf too." },
      { kind: "changed", name: "Canvas", href: c("canvas"), text: "The rules say AI lives in the canvas: answers, drafts and drill-throughs open there, never in a side sheet unless the brief asks for one." },
    ],
    run: "npx shadcn@latest add @aimy/init --overwrite",
  },
  {
    label: "2.1.4",
    type: "Patch",
    date: "24 Nov 2026",
    title: "A deck for talks by topic",
    items: [
      { kind: "new", name: "ChaptersDeck", href: c("chapters-deck"), text: "For proposals, plans, pitches and trainings: parts with dividers, the agenda kept in a rail, and statement, points, figures, before and after, quote and choice slides." },
      { kind: "new", name: "aimy-ui-presentations", href: "/skills/aimy-ui-presentations/SKILL.md", text: "Says which deck to use (by time or by topic), and tells timeline decks as events, plainly." },
      { kind: "changed", name: "Decks", href: c("horizon-deck"), text: "Nothing is ever cut short: words wrap, and what runs off a slide down or sideways is set smaller to fit, with the deck saying what to cut." },
    ],
    run: BOTH,
  },
  {
    label: "2.1.3",
    type: "Patch",
    date: "24 Nov 2026",
    title: "Decks ready to present",
    items: [
      { kind: "new", name: "HorizonDeck, LanesDeck", href: c("horizon-deck"), text: "Notes on any slide open a speaker view in its own window: the notes, what comes next, a clock and the keys." },
      { kind: "new", name: "Figures", href: c("horizon-deck"), text: "Keep their decimals and group thousands, with the unit in prefix or suffix ($1.4M, 92.5%, 4.2/5)." },
      { kind: "changed", name: "HorizonDeck, LanesDeck", href: c("lanes-deck"), text: "Long words are set smaller until they fit, never over the horizon or off the slide, and the deck says what to cut." },
      { kind: "changed", name: "Moments", href: c("horizon-deck"), text: "A date is optional: leave it out rather than invent one." },
      { kind: "new", name: "aimy-ui-presentations", href: "/skills/aimy-ui-presentations/SKILL.md", text: "A skill that teaches agents to turn a brief into a deck: the story, the words, the notes and the checks." },
    ],
    run: BOTH,
  },
  {
    label: "2.1.2",
    type: "Patch",
    date: "20 Nov 2026",
    title: "The side nav without You're here",
    items: [
      { kind: "new", name: "SideNav", href: c("side-nav"), text: "QA's form takes here={false} to drop the You're here word, or a word of your own." },
    ],
    run: BOTH,
  },
  {
    label: "2.1.1",
    type: "Patch",
    date: "20 Nov 2026",
    title: "Hover cards on chart marks, and QA's sizes back",
    items: [
      { kind: "new", name: "HoverCard", href: c("hover-card"), text: "A card on a mark you can move into and press; opens beside the mark." },
      { kind: "new", name: "Donut, Funnel, TrendChart", href: c("donut"), text: "A part, row or point can carry detail and one action in a hover card." },
      { kind: "fixed", name: "SideNav, note-taker", href: c("side-nav"), text: "QA's own label sizes again (You're here, the count, the badge)." },
      { kind: "fixed", name: "Document toolbar", href: c("document"), text: "Pressed and AiMY buttons in the action ink again." },
      { kind: "fixed", name: "DataTable", href: c("data-table"), text: "Ruled at 12px on 40px rows, so every column fits where it did." },
      { kind: "fixed", name: "Button", href: c("button"), text: "A loading button shows the waiting cursor again." },
    ],
    run: BOTH,
  },
  {
    label: "2.1.0",
    type: "Release",
    date: "20 Nov 2026",
    title: "Every language, every setting, real data",
    items: [
      { kind: "new", name: "Right to left", href: "/foundations/direction/", text: "Set dir on the page; layout, keys, drags and arrows mirror." },
      { kind: "new", name: "Your settings", href: "/foundations/focus/", text: "High contrast, reduced motion, more contrast, less transparency." },
      { kind: "new", name: "F6", href: c("app-shell"), text: "Moves between the bar, the rail and the page." },
      { kind: "new", name: "Visual audit", href: "/ai-tools/", text: "Measures what a person sees; a skill reviews screens with it." },
      { kind: "new", name: "Agent bridge", href: c("agent-bridge"), text: "Several steps in one call, find by words, the values shown before yes." },
      { kind: "new", name: "Fields for AiMY", href: c("field"), text: "Input, Textarea, Checkbox, Switch, Segmented, Tabs, DatePicker take agent." },
      { kind: "new", name: "BarList", href: c("bar-list"), text: "QA's bars against a goal; the hub's breakdowns." },
      { kind: "new", name: "Journey", href: c("journey"), text: "Sales' story of a contact: each step that happened, and where they stand." },
      { kind: "new", name: "FileDrop", href: c("file-drop"), text: "Drop or choose; files that don't fit are named, with why." },
      { kind: "new", name: "MultiSelect", href: c("multi-select"), text: "Several choices behind one trigger, named in words." },
      { kind: "new", name: "TagInput", href: c("tag-input"), text: "Values typed in as tags, refused with a reason." },
      { kind: "changed", name: "Light theme", href: "/foundations/color/", text: "A cleaner ground, a brighter blue, green, amber and red that read as themselves." },
      { kind: "changed", name: "DataTable", href: c("data-table"), text: "Ruled: one card, a head band, a line between rows, a wash under the pointer." },
      { kind: "changed", name: "Charts", href: c("trend-chart"), text: "A readout card, rounded tracks, gaps in the ring, smooth lines, even heatmap tints." },
      { kind: "changed", name: "Numbers", href: "/foundations/typography/", text: "Tabular by default: a changing number never moves its neighbours." },
      { kind: "changed", name: "Menu, ModelPicker", href: c("menu"), text: "Calmer highlight, ticks on the name's line, descriptions that wrap." },
      { kind: "changed", name: "UploadResults", href: c("upload-results"), text: "How the batch went first, then compact filters and clear fixes." },
      { kind: "fixed", name: "Light inside dark", href: "/foundations/color/", text: "A dark area on a light page keeps its own look." },
      { kind: "fixed", name: "Avatar", href: c("avatar"), text: "Initials skip III, Jr. and asides; accents stay whole." },
      { kind: "fixed", name: "Tag, Chip, account pill", href: c("tag"), text: "Long labels end in an ellipsis, not off the edge." },
      { kind: "fixed", name: "Message, Toast, Notice, DataTable", href: c("data-table"), text: "A long link or address breaks inside its box." },
      { kind: "fixed", name: "TrendChart, ScoreTile", href: c("trend-chart"), text: "Money gets round steps; scores past 100 stay on the tile." },
      { kind: "fixed", name: "Progress, Usage, TargetBar", href: c("target-bar"), text: "A missing value reads empty; no target says so." },
      { kind: "fixed", name: "FaceStack, AvatarGroup", href: c("face-stack"), text: "More than 99 others reads 99+." },
      { kind: "fixed", name: "Tree, Combobox, Segmented", href: c("tree"), text: "Data that arrives late shows, chosen and reachable." },
      { kind: "fixed", name: "ResizablePanels, SwipeRow", href: c("resizable-panels"), text: "A panel or action added later works at once." },
      { kind: "fixed", name: "Reveal, Select, InlineEdit", href: c("skeleton"), text: "Nested inside other parts, they keep their own state." },
      { kind: "fixed", name: "Button", href: c("button"), text: "Loading keeps focus; a disabled link can't be pressed." },
      { kind: "fixed", name: "Toast", href: c("toast"), text: "Usable over a dialog, and gone under reduced motion." },
      { kind: "fixed", name: "NotificationCenter, Peek, MemoryList", href: c("notification-center"), text: "Focus goes somewhere sensible, never to the page." },
      { kind: "new", name: "Calendar", href: c("date-picker"), text: "today, so a server-rendered page agrees with the browser." },
      { kind: "fixed", name: "Agent bridge", href: c("agent-bridge"), text: "App commands ask first; what can't be undone asks you too." },
      { kind: "fixed", name: "GenerativeUI", href: c("generative-ui"), text: "A model can't crash an answer with an odd part name." },
      { kind: "fixed", name: "DocEditor", href: c("doc-editor"), text: "Pasted or imported html can't run script." },
      { kind: "fixed", name: "Combobox, InlineEdit, Composer", href: c("combobox"), text: "Japanese, Chinese and Korean typing isn't cut off." },
      { kind: "fixed", name: "DatePicker", href: c("date-picker"), text: "Works without a value; only whole ranges reach you." },
      { kind: "fixed", name: "Field", href: c("field"), text: "Errors are read out; required is exposed." },
      { kind: "fixed", name: "Select, Combobox, Segmented", href: c("select"), text: "Behave as form fields: disabled, reset, name." },
      { kind: "fixed", name: "Theme toggle", href: "/foundations/color/", text: "Keeps working under StrictMode, and hydrates cleanly." },
      { kind: "fixed", name: "Voice, toast, bell", href: c("voice-mode"), text: "The mic, the countdown and the ring always let go." },
    ],
    before: "If AiMY should run an app command without asking, give useCommand undoable: true or a level.",
    run: BOTH,
  },
  {
    label: "2.0.3",
    type: "Patch",
    date: "18 Nov 2026",
    title: "Side navigation that stays put",
    items: [
      { kind: "new", name: "SideNav", href: c("side-nav"), text: "QA's form takes order=\"fixed\": the pages keep their order." },
    ],
    run: BOTH,
  },
  {
    label: "2.0.2",
    type: "Patch",
    date: "18 Nov 2026",
    title: "Fixes from User Management",
    items: [
      { kind: "fixed", name: "Disclosure", href: c("disclosure"), text: "A closed one inside an open one stays closed." },
      { kind: "fixed", name: "Combobox", href: c("combobox"), text: "Options from a server show as soon as they arrive." },
      { kind: "new", name: "Combobox", href: c("combobox"), text: "autoFocus, onQueryChange for server search, filter={false}." },
      { kind: "fixed", name: "Checkbox", href: "/adopt/", text: "Tailwind apps @source the package, so a tick shows." },
      { kind: "changed", name: "Agent rules", href: "/start/", text: "Every session checks for a release and takes it first." },
    ],
    before: "If your app runs Tailwind and imports the package, add @source for its dist (see How to adopt).",
    run: BOTH,
  },
  {
    label: "2.0.1",
    type: "Patch",
    date: "18 Nov 2026",
    title: "The products' background",
    items: [
      { kind: "new", name: "AmbientBackground", href: c("ambient-background"), text: "The wash Sales and Knowledge draw behind the app." },
      { kind: "changed", name: "AppShell", href: c("app-shell"), text: "Draws the wash by default; ambient={false} leaves the plain ground." },
    ],
    before: "If your app already draws its own glow behind the shell, remove it or pass ambient={false}.",
    run: BOTH,
  },
  {
    label: "2.0.0",
    type: "Release",
    date: "16 Nov 2026",
    title: "AiMY works the interface",
    items: [
      { kind: "new", name: "Agent bridge", href: c("agent-bridge"), text: "AiMY reads the screen and acts on it, by your Autonomy setting." },
      { kind: "new", name: "Generative UI", href: c("generative-ui"), text: "Answers drawn from library parts only, as they stream." },
      { kind: "new", name: "Command bar", href: c("command-bar"), text: "Ctrl+K for every action on the page; Ctrl+Z takes back the last." },
      { kind: "new", name: "Confirmation & feedback", href: c("feedback"), text: "Act at once with Undo, optimistic saves, buttons that report." },
      { kind: "new", name: "Behaviours", href: "/foundations/behaviors/", text: "Keyboard, focus, drag, resize, trees, layers and gestures, written once." },
      { kind: "new", name: "Combobox", href: c("combobox"), text: "Type to choose from a long list." },
      { kind: "new", name: "InlineEdit", href: c("inline-edit"), text: "Change one value where it sits." },
      { kind: "new", name: "Tree", href: c("tree"), text: "Folders that open and close, with checks that roll up." },
      { kind: "new", name: "SortableList", href: c("sortable-list"), text: "People's own order, by drag or keys." },
      { kind: "new", name: "SwipeRow", href: c("swipe-row"), text: "Row actions on a phone, never the only way." },
      { kind: "new", name: "ResizablePanels", href: c("resizable-panels"), text: "A list beside its detail, sized by hand." },
      { kind: "changed", name: "Dialog, Sheet, Popover, Tooltip, Menu, Select", href: c("dialog"), text: "On AiMY's own behaviours instead of Radix; same parts and props." },
      { kind: "fixed", name: "Select", href: c("select"), text: "Inside a field, the chevron sits at the end." },
    ],
    before:
      "If your own CSS reads --radix-* variables, use --available-height and --anchor-width; Radix-only props on the popup contents and Select's item-aligned placement are gone.",
    run: BOTH,
  },
  {
    label: "1.5.0",
    type: "Release",
    date: "16 Nov 2026",
    title: "Presentations",
    items: [
      { kind: "new", name: "HorizonDeck", href: c("horizon-deck"), text: "A story on the orb's horizon, for a stage." },
      { kind: "new", name: "LanesDeck", href: c("lanes-deck"), text: "What we learned, and what we did about it." },
      { kind: "new", name: "Deck", href: c("horizon-deck"), text: "The engine both share: keys, Present, the logo's flight." },
      { kind: "new", name: "Deck motion", href: "/foundations/motion/", text: "Timings for slides, apart from the UI's." },
      { kind: "new", name: "AimyMark", href: "/foundations/logo/", text: "variant=\"word\": the wordmark on its own." },
    ],
    run: BOTH,
  },
  {
    label: "1.4.5",
    type: "Patch",
    date: "11 Nov 2026",
    title: "Widget heads on a phone",
    items: [
      { kind: "fixed", name: "WidgetFrame", href: c("widget-frame"), text: "When narrow, the actions take a row of their own." },
      { kind: "fixed", name: "WidgetFrame", href: c("widget-frame"), text: "The icon stays on the name's first line." },
    ],
    run: BOTH,
  },
  {
    label: "1.4.4",
    type: "Patch",
    date: "11 Nov 2026",
    title: "Widgets wear the bubble",
    items: [
      { kind: "changed", name: "WidgetFrame", href: c("widget-frame"), text: "AiMY's bubble in the thread; a card inside a reply." },
      { kind: "changed", name: "CandidateCard", href: c("candidate-card"), text: "Drawn like the cards in Sales' answers." },
    ],
    before: "Put widgets inside AiMY's Message, after its sentence.",
    run: BOTH,
  },
  {
    label: "1.4.3",
    type: "Patch",
    date: "11 Nov 2026",
    title: "One chat bubble",
    items: [
      { kind: "changed", name: "Message", href: c("message"), text: "Sales' bubble, with AiMY on a see-through ground." },
    ],
    run: BOTH,
  },
  {
    label: "1.4.2",
    type: "Patch",
    date: "11 Nov 2026",
    title: "AiMY's messages and phones",
    items: [
      { kind: "changed", name: "Message", href: c("message"), text: "AiMY's turns lose the mark and take 95% of the thread." },
      { kind: "changed", name: "Canvas", href: c("canvas"), text: "A 53rem thread, the composer on the same edges." },
      { kind: "changed", name: "AppShell", href: c("app-shell"), text: "Clears the status bar, the notch and the home indicator." },
      { kind: "changed", name: "Sheet, toast", href: c("sheet"), text: "Keep clear of the phone's bars too." },
      { kind: "new", name: "--safe-*", href: "/foundations/layout/", text: "Tokens for anything you fix to the screen's edge." },
    ],
    before: "Add viewport-fit=cover to your viewport meta.",
    run: BOTH,
  },
  {
    label: "1.4.1",
    type: "Patch",
    date: "5 Nov 2026",
    title: "Call recording",
    items: [
      { kind: "new", name: "CallRecording", href: c("call-recording"), text: "Play a call, or the message left on a missed one." },
      { kind: "changed", name: "Rail door", href: c("rail-door"), text: "The diary door reads Diary, its link Open." },
    ],
    run: "pnpm up @flairstech-aimy/ui@latest",
  },
  {
    label: "1.4.0",
    type: "Release",
    date: "5 Nov 2026",
    title: "Sales' side nav and the face stack",
    items: [
      { kind: "changed", name: "SideNav", href: c("side-nav"), text: "Sales' tabs by default; QA's column is variant=\"qa\"." },
      { kind: "new", name: "SideNavRead", href: c("side-nav"), text: "AiMY's reading of the page you're on." },
      { kind: "new", name: "FaceStack", href: c("face-stack"), text: "A group of people as one object." },
      { kind: "fixed", name: "Avatar", href: c("avatar"), text: "A failed photo shows initials, not a broken image." },
    ],
    before: "QA: add variant=\"qa\" to SideNav first.",
    run: BOTH,
  },
  {
    label: "1.3.0",
    type: "Release",
    date: "4 Nov 2026",
    title: "Chat widgets",
    items: [
      { kind: "new", name: "WidgetFrame", href: c("widget-frame"), text: "The frame every result in a reply sits in." },
      { kind: "new", name: "CandidateCards", href: c("candidate-card"), text: "People two across, with their Fit." },
      { kind: "new", name: "CandidateProfile", href: c("candidate-profile"), text: "One person in full." },
      { kind: "new", name: "ChatTable", href: c("chat-table"), text: "A tool's table that turns to rows when narrow." },
      { kind: "new", name: "RankedList", href: c("ranked-list"), text: "Results best first, each reason in view." },
      { kind: "new", name: "UploadResults", href: c("upload-results"), text: "A batch, counted by status." },
      { kind: "fixed", name: "DataTable", href: c("data-table"), text: "Long values stay inside their row." },
    ],
    run: BOTH,
  },
  {
    label: "1.2.0",
    type: "Release",
    date: "31 Oct 2026",
    title: "Errors and recovery",
    items: [
      { kind: "new", name: "RecoveryState", href: c("recovery"), text: "Every failure, from the whole window to one field." },
      { kind: "new", name: "classifyError", href: c("recovery"), text: "Turns any error into the right kind." },
      { kind: "new", name: "ErrorSummary", href: c("recovery"), text: "A form's errors, each linked to its field." },
      { kind: "new", name: "toast err", href: c("toast"), text: "A red toast for a failed action." },
      { kind: "fixed", name: "Rail toggle", href: c("app-shell"), text: "Its icon is centred again when narrow." },
    ],
    run: BOTH,
  },
  {
    label: "Fix",
    type: "Site",
    date: "30 Oct 2026",
    title: "Install without .npmrc",
    items: [{ kind: "fixed", name: "init", href: "/start/", text: "The shadcn commands no longer fail with E404." }],
    before: "If init failed with E404, run it again.",
  },
  {
    label: "1.1.0",
    type: "Release",
    date: "30 Oct 2026",
    title: "QA's navigation",
    items: [
      { kind: "new", name: "SideNav", href: c("side-nav"), text: "QA's column: open, or icons with counts." },
      { kind: "new", name: "ScrollDot", href: c("scroll-dot"), text: "QA's scroll indicator, turned on per area." },
    ],
    run: BOTH,
  },
  {
    label: "Agents",
    type: "Site",
    date: "30 Oct 2026",
    title: "Tools for AI agents",
    items: [
      { kind: "new", name: "MCP server", href: "/ai-tools/", text: "Search the parts and read the rules from your agent." },
      { kind: "new", name: "Skills", href: "/ai-tools/", text: "Build, review and upgrade screens by name." },
      { kind: "new", name: "Search", text: "Ctrl K from any page of the docs." },
    ],
    // An app that ran init already has the @aimy registry, so the short name works.
    run: "npx shadcn@latest add @aimy/init --overwrite",
  },
  {
    label: "Open",
    type: "Site",
    date: "29 Oct 2026",
    title: "No sign-in, no token",
    items: [
      { kind: "changed", name: "Address", href: "/start/", text: `${site.url.replace("https://", "")}, open to everyone.` },
      { kind: "new", name: "Landing page", href: "/", text: "Install and start moved to /start/." },
    ],
    before: "Point .npmrc and components.json at the new address, and delete the token lines.",
  },
  {
    label: "1.0.0",
    type: "Release",
    date: "29 Oct 2026",
    title: "The first stable release",
    items: [
      { kind: "new", name: "Foundations", href: "/foundations/color/", text: "Colour, type, spacing, motion and the rest." },
      { kind: "new", name: "Components", href: c("button"), text: "Forms, overlays, shell, records, charts, diary, documents." },
      { kind: "new", name: "AI parts", href: c("message"), text: "Conversation, grounding, agency, memory and voice." },
      { kind: "new", name: "Starters", href: "/start/", text: "Vite and Next.js, @aimy/init, and the rules for agents." },
    ],
  },
]

const KIND: Record<Kind, { word: string; tone: "ok" | "info" | "warn" }> = {
  new: { word: "New", tone: "ok" },
  changed: { word: "Changed", tone: "info" },
  fixed: { word: "Fixed", tone: "warn" },
}

/** One command on one line, with Copy. */
function Command({ children, what }: { children: string; what: string }) {
  return (
    <div
      data-theme="dark"
      className="flex min-w-0 items-center gap-3 rounded-lg border border-hairline bg-code py-1.5 pe-1.5 ps-4"
    >
      {/* One line wherever it fits. Only on a phone, where it can't, it breaks
          between words (never inside one) rather than scrolling out of view. */}
      <code className="min-w-0 flex-1 py-1 font-mono text-meta text-ink [overflow-wrap:break-word]">{children}</code>
      <CopyButton value={children} what={what} />
    </div>
  )
}

function Row({ item }: { item: Item }) {
  const k = KIND[item.kind]
  return (
    <li
      data-ai="li"
      className="grid grid-cols-[5.25rem_10.5rem_minmax(0,1fr)] items-baseline gap-x-4 py-2.5 max-canvas:grid-cols-[5.25rem_minmax(0,1fr)] max-canvas:gap-y-0.5"
    >
      <span>
        <Tag tone={k.tone}>{k.word}</Tag>
      </span>
      {item.href ? (
        <Link
          href={item.href}
          className="truncate text-meta font-semibold text-ink underline-offset-4 transition-colors duration-(--t-fast) ease-out hover:text-ink-action hover:underline"
        >
          {item.name}
        </Link>
      ) : (
        <span className="truncate text-meta font-semibold text-ink">{item.name}</span>
      )}
      <span className="text-meta text-ink-secondary max-canvas:col-start-2">{item.text}</span>
    </li>
  )
}

// Each entry's anchor: its label and type ("2-3-0-release"), and its date too when an earlier entry
// already took that anchor (two site changes both labelled Agents). Duplicate ids broke "On this page",
// which keys its links by id (10 Dec 2026).
const ENTRY_IDS: string[] = (() => {
  const seen = new Set<string>()
  return ENTRIES.map((e) => {
    let id = slug(`${e.label} ${e.type}`)
    if (seen.has(id)) id = slug(`${e.label} ${e.type} ${e.date}`)
    seen.add(id)
    return id
  })
})()

function EntryBlock({ entry, id, last }: { entry: Entry; id: string; last: boolean }) {
  const release = entry.type === "Release"
  return (
    <section className="grid grid-cols-[7rem_1.25rem_minmax(0,1fr)] gap-x-5 max-canvas:grid-cols-[1.25rem_minmax(0,1fr)] max-canvas:gap-x-3">
      {/* The version and its date, beside the line. */}
      <div className="pb-12 text-end max-canvas:hidden">
        <p className="text-2xl leading-tight font-semibold tracking-tight text-ink tabular-nums">{entry.label}</p>
        <p className="mt-1 text-xs font-semibold text-ink-secondary">{entry.date}</p>
      </div>

      {/* The line: a filled dot for a release, a ring for a patch or a site change. */}
      <div aria-hidden="true" className="relative flex justify-center text-2xl leading-tight">
        <span
          className={cn(
            "relative z-1 mt-[calc((1lh-0.75rem)/2)] block size-3 rounded-full",
            release ? "bg-brand ring-4 ring-brand/20" : "border-2 border-ink-secondary bg-body"
          )}
        />
        {last ? null : <span className="absolute top-[calc(1lh/2)] -bottom-0 w-px bg-hairline" />}
      </div>

      <div className="min-w-0 pb-12">
        <h2
          id={id}
          data-ai="h2"
          // "On this page" names each entry as it always did: the version, or
          // what a site change was, and its date.
          data-title={`${entry.type === "Site" ? entry.title : entry.label}, ${entry.date}`}
          className="flex scroll-mt-[calc(var(--topbar-height)+1.5rem)] flex-wrap items-baseline gap-x-3 gap-y-1 text-2xl leading-tight font-semibold tracking-tight text-ink"
        >
          <span className="hidden tabular-nums max-canvas:inline">{entry.label}</span>
          <span>{entry.title}</span>
        </h2>
        <p className="mt-1.5 text-xs font-semibold text-ink-secondary">
          {entry.type}
          <span className="hidden max-canvas:inline"> · {entry.date}</span>
        </p>

        <ul className="mt-4 divide-y divide-hairline border-y border-hairline">
          {entry.items.map((item) => (
            <Row key={item.name + item.text} item={item} />
          ))}
        </ul>

        {entry.before || entry.run ? (
          <div className="mt-4 flex flex-col gap-2.5">
            {entry.before ? (
              <p data-ai="p" className="flex items-baseline gap-2.5 text-meta text-ink">
                <Tag tone="warn">First</Tag>
                <span>{entry.before}</span>
              </p>
            ) : null}
            {entry.run ? <Command what={`the ${entry.label} update command`}>{entry.run}</Command> : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}

export default function WhatsNew() {
  return (
    <>
      <PageHeader title="What's new" lead="Every release, patch and site change, newest first." />

      {/* Keeping up: two commands, each with its question, and the GitHub watch. */}
      {/* Each question beside its command, and each check beside the command
          that acts on it: packages, then copied parts. */}
      <dl className="mt-10 grid max-w-[56rem] grid-cols-[11rem_minmax(0,1fr)] items-center gap-x-4 gap-y-2.5 max-canvas:grid-cols-1 max-canvas:gap-y-1.5">
        <dt className="text-meta font-semibold text-ink">Is your app behind?</dt>
        <dd className="min-w-0 max-canvas:mb-2">
          <Command what="the outdated command">pnpm outdated @flairstech-aimy/ui @flairstech-aimy/tokens</Command>
        </dd>
        <dt className="text-meta font-semibold text-ink">Update the packages</dt>
        <dd className="min-w-0 max-canvas:mb-2">
          <Command what="the update command">{BOTH}</Command>
        </dd>
        <dt className="text-meta font-semibold text-ink">Which copies changed?</dt>
        <dd className="min-w-0 max-canvas:mb-2">
          <Command what="the diff command">npx shadcn@latest diff</Command>
        </dd>
        <dt className="text-meta font-semibold text-ink">Update a copied part</dt>
        <dd className="min-w-0">
          <Command what="the copy update command">npx shadcn@latest add @aimy/&lt;name&gt; --overwrite</Command>
        </dd>
      </dl>
      <p className="mt-3 text-meta text-ink-secondary">
        Hear about each one: on{" "}
        <a
          href={`https://github.com/${site.repo}/releases`}
          className="font-semibold text-ink-action underline-offset-4 hover:underline"
        >
          GitHub
        </a>
        , Watch, then Custom, then Releases.
      </p>

      <div className="mt-15 border-t border-hairline pt-12">
        {ENTRIES.map((e, i) => (
          <EntryBlock key={ENTRY_IDS[i]} entry={e} id={ENTRY_IDS[i]!} last={i === ENTRIES.length - 1} />
        ))}
      </div>
    </>
  )
}
