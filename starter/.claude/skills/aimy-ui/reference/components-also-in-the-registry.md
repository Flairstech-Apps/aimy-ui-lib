<!-- Written by scripts/agent-files.mjs from agents/rules.md and registry.json. Edit those, not this. -->

# AiMY UI components: Also in the registry

Install any with `npx shadcn@latest add @aimy/<name>` (or `https://aimy-ui-lib.aimy.flairstech.com/r/<name>.json`), or import it from `@flairstech-aimy/ui`. Each page is also Markdown: add .md to its address.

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
