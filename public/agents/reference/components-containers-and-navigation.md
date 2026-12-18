<!-- Written by scripts/agent-files.mjs from agents/rules.md and registry.json. Edit those, not this. -->

# AiMY UI components: Containers & navigation

Install any with `npx shadcn@latest add @aimy/<name>` (or `https://aimy-ui-lib.aimy.flairstech.com/r/<name>.json`), or import it from `@flairstech-aimy/ui`. Each page is also Markdown: add .md to its address.

- **Card** (`@aimy/card`): The record card both products draw: an article with CardHead (a state Tag and CardType), CardTitle (a real button or link whose hit area covers the card), CardSummary, CardFacts, CardBody and CardFoot (stay clickable on their own). https://aimy-ui-lib.aimy.flairstech.com/components/card/
- **Tabs** (`@aimy/tabs`): A real tablist with arrow keys. https://aimy-ui-lib.aimy.flairstech.com/components/tabs/
- **Menu** (`@aimy/menu`): A menu of actions or choices from a control: MenuItem (acts and closes; danger for destructive), MenuRadioGroup and MenuRadioItem (one answer), MenuCheckboxItem (several answers; stays open), MenuLabel, MenuSeparator, MenuSearch (filters long lists). https://aimy-ui-lib.aimy.flairstech.com/components/menu/
- **Command bar** (`@aimy/command-bar`): Ctrl+K opens one bar for every action the page's parts offer (through the agent bridge) and every command the app adds with useCommand; the same set AiMY uses as tools. https://aimy-ui-lib.aimy.flairstech.com/components/command-bar/
- **Tooltip & popover** (`@aimy/tooltip`): A short hint on hover or keyboard focus, after 80ms (transitions.dev tooltip, 17). https://aimy-ui-lib.aimy.flairstech.com/components/tooltip/
- **Hover card** (`@aimy/hover-card`): A card on a chart mark that you can reach: it opens beside the mark after a short rest, stays open while the pointer travels into it, and closes a moment after it leaves, so an action inside can be pressed. https://aimy-ui-lib.aimy.flairstech.com/components/hover-card/
- **Insight mark** (`@aimy/insight-mark`): AiMY's line about a record behind AiMY's mark: a 28px round chip in AiMY's two colours, named What AiMY noticed, that shows the line on hover, focus or a tap and puts it away on leave, Escape or a tap elsewhere. https://aimy-ui-lib.aimy.flairstech.com/components/insight-mark/
- **Disclosure** (`@aimy/disclosure`): Show or hide one section in place: a header with an optional count and a chevron, the body sliding open with transitions.dev accordion (21). https://aimy-ui-lib.aimy.flairstech.com/components/disclosure/
- **Pager** (`@aimy/pager`): Paging in words: 1–15 of 134 contacts, page 1 of 9, with Back and Next text actions that say how many. https://aimy-ui-lib.aimy.flairstech.com/components/pager/
- **Resizable panels** (`@aimy/resizable-panels`): Side-by-side or stacked panels with a handle between each pair: a hairline that turns brand on hover, drag and focus. https://aimy-ui-lib.aimy.flairstech.com/components/resizable-panels/
