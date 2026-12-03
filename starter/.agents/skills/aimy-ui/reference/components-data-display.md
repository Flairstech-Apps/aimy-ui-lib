<!-- Written by scripts/agent-files.mjs from agents/rules.md and registry.json. Edit those, not this. -->

# AiMY UI components: Data display

Install any with `npx shadcn@latest add @aimy/<name>` (or `https://aimy-ui-lib.aimy.flairstech.com/r/<name>.json`), or import it from `@flairstech-aimy/ui`. Each page is also Markdown: add .md to its address.

- **Stat tiles** (`@aimy/stat-tile`): Sales' figure strip: a caption, one figure, and a sub-line that says what it means, divided by a hairline above, never boxed. https://aimy-ui-lib.aimy.flairstech.com/components/stat-tile/
- **Description list** (`@aimy/description-list`): Label and value pairs in the products' two shapes: beside (Sales' record facts, the label in an 8rem column; stacks when narrow) and stacked (Knowledge's facts, a small upper-case label over the value, a note, a hairline between rows, one control on the right). https://aimy-ui-lib.aimy.flairstech.com/components/description-list/
- **Formula** (`@aimy/formula`): How a number is worked out, as an equation instead of a paragraph: the result, =, then each quantity with its label above its figure and the operators between (−, ×, ÷, brackets). https://aimy-ui-lib.aimy.flairstech.com/components/formula/
- **Band fit** (`@aimy/band-fit`): Where a value sits against a band someone set (a salary band, an agreed range): one pill in the Tag's shape with the state in words and colour, an arrow for the direction and the share past the edge it passed: ↑ 5% above band, ↓ 3% below band, ✓ In band, No band set. https://aimy-ui-lib.aimy.flairstech.com/components/band-fit/
- **Timeline** (`@aimy/timeline`): Sales' history of one record on a rail: a dot per touchpoint in the tone of how it went, a larger accent node where a step was climbed, month headings, an end cap saying where it began. https://aimy-ui-lib.aimy.flairstech.com/components/timeline/
- **Journey** (`@aimy/journey`): Sales' story of a contact, left to right: a filled dot in the tone of how each step went, joined by a line, and the last step an open ring with a halo, where they stand now. https://aimy-ui-lib.aimy.flairstech.com/components/journey/
- **Data table** (`@aimy/data-table`): Records in columns, in Knowledge's two forms: rows (each row a card, one height, the first column takes its own line below 46rem) and table (a real table in one card: a head band, a hairline between rows, a wash on hover, sub-labels, scrolls sideways). https://aimy-ui-lib.aimy.flairstech.com/components/data-table/
- **Windowed list** (`@aimy/virtual-list`): Sales' windowed list for long lists: only the rows near the view exist, about thirty at a time. https://aimy-ui-lib.aimy.flairstech.com/components/virtual-list/
- **Tree** (`@aimy/tree`): Nested items you open and close (folders, teams, collections). https://aimy-ui-lib.aimy.flairstech.com/components/tree/
- **Sortable list** (`@aimy/sortable-list`): A list people put in their own order. https://aimy-ui-lib.aimy.flairstech.com/components/sortable-list/
- **Swipe row** (`@aimy/swipe-row`): A row on a phone that slides to show an action behind it (archive, snooze), with fullSwipe to run it in one move. https://aimy-ui-lib.aimy.flairstech.com/components/swipe-row/
