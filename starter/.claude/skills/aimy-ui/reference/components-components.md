<!-- Written by scripts/agent-files.mjs from agents/rules.md and registry.json. Edit those, not this. -->

# AiMY UI components: Components

Install any with `npx shadcn@latest add @aimy/<name>` (or `https://aimy-ui-lib.aimy.flairstech.com/r/<name>.json`), or import it from `@flairstech-aimy/ui`. Each page is also Markdown: add .md to its address.

- **Button** (`@aimy/button`): The AiMY button, a pill as both products draw it. https://aimy-ui-lib.aimy.flairstech.com/components/button/
- **Icon button** (`@aimy/icon-button`): A square control for an icon alone, with a required label that becomes its accessible name and tooltip. https://aimy-ui-lib.aimy.flairstech.com/components/icon-button/
- **Link** (`@aimy/link`): Coloured words for going somewhere: brand ink, underline on hover, or always underlined inside a sentence (variant inline). https://aimy-ui-lib.aimy.flairstech.com/components/link/
- **Tag** (`@aimy/tag`): A label for a state: a soft ground of the hue and the word in the readable ink, no edge (a label has a fill, a control has an edge). https://aimy-ui-lib.aimy.flairstech.com/components/tag/
- **Chip** (`@aimy/chip`): A toggle for filtering, with an edge because you can press it. https://aimy-ui-lib.aimy.flairstech.com/components/chip/
- **Count badge** (`@aimy/count-badge`): An unread count pinned to the top right of a control (put it in a relative parent). https://aimy-ui-lib.aimy.flairstech.com/components/count-badge/
- **Status** (`@aimy/status`): Presence in words with a coloured dot: online, busy, away, offline. https://aimy-ui-lib.aimy.flairstech.com/components/status/
- **Kbd** (`@aimy/kbd`): Key caps for a keyboard shortcut: <Kbd keys={["Ctrl", "K"]} />. https://aimy-ui-lib.aimy.flairstech.com/components/kbd/
- **Divider** (`@aimy/divider`): A 1px rule in the edge colour, horizontal or vertical. https://aimy-ui-lib.aimy.flairstech.com/components/divider/
- **Section head** (`@aimy/section-head`): A page section's heading: a real h2 (or h3, h4) at the title step, how many it holds in words after it ("Needs you · 8"), an optional line under it and the section's one action at the end. https://aimy-ui-lib.aimy.flairstech.com/components/section-head/
- **Avatar** (`@aimy/avatar`): A person as their photo (with the face ring) or initials on the avatar gradient; AiMY as its mark on the AiMY tile, so AiMY is never shown with a person's face. https://aimy-ui-lib.aimy.flairstech.com/components/avatar/
- **Agent avatar** (`@aimy/agent-avatar`): AiMY's agents (AiMY, Sales, Talent, Knowledge, QA, Voice), each the AiMY mark on its own gradient: liquid glass in the light theme, holographic chrome in the dark one, following the nearest theme. https://aimy-ui-lib.aimy.flairstech.com/components/agent-avatar/
- **Face stack** (`@aimy/face-stack`): Sales' face stack: faces over each other as one group, the first on top, each ringed in the ground colour, the rest past four as one more circle with the count. https://aimy-ui-lib.aimy.flairstech.com/components/face-stack/
- **Call recording** (`@aimy/call-recording`): Sales' recording strip from the call log: the recording of a call, or the message left on a missed one, as a voice note. https://aimy-ui-lib.aimy.flairstech.com/components/call-recording/
- **Search highlighting** (`@aimy/highlight`): The letters of a result that matched the search, marked in the text's own ink on the brand's dim ground, so nothing gets fainter. https://aimy-ui-lib.aimy.flairstech.com/components/highlight/
- **Shortcuts** (`@aimy/shortcuts`): Keyboard shortcuts written once and shown right on every platform: formatShortcut ("Ctrl K", "⌘K"), ariaKeyshortcuts, matchesShortcut, useShortcut (skips unmodified keys while typing), and useAvoidKeyboard, which keeps bottom bars above a phone's on-screen keyboard through --keyboard-inset. https://aimy-ui-lib.aimy.flairstech.com/components/shortcuts/
