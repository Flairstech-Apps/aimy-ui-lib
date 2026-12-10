<!-- Written by scripts/agent-files.mjs from agents/rules.md and registry.json. Edit those, not this. -->

# AiMY UI components: Forms

Install any with `npx shadcn@latest add @aimy/<name>` (or `https://aimy-ui-lib.aimy.flairstech.com/r/<name>.json`), or import it from `@flairstech-aimy/ui`. Each page is also Markdown: add .md to its address.

- **Inputs** (`@aimy/field`): Wraps a form control with its label above and help or an error below, and wires them up: the control gets the id, aria-describedby and aria-invalid. https://aimy-ui-lib.aimy.flairstech.com/components/field/
- **Search field** (`@aimy/search-field`): Find-as-you-type with a search icon, a clear button that appears only when there is text, and Escape to clear. https://aimy-ui-lib.aimy.flairstech.com/components/search-field/
- **Select** (`@aimy/select`): The only select control; never a native <select>. https://aimy-ui-lib.aimy.flairstech.com/components/select/
- **Combobox** (`@aimy/combobox`): Choose one option by typing to narrow a long list (an owner, a company, a product). https://aimy-ui-lib.aimy.flairstech.com/components/combobox/
- **Multi-select** (`@aimy/multi-select`): Several choices behind one trigger: Knowledge's .k-multi. https://aimy-ui-lib.aimy.flairstech.com/components/multi-select/
- **Tag input** (`@aimy/tag-input`): Values typed in as tags: Knowledge's .tag-input. https://aimy-ui-lib.aimy.flairstech.com/components/tag-input/
- **Inline edit** (`@aimy/inline-edit`): Rename or change one value where it sits: at rest it reads as its text with a pencil on hover and focus; pressed, it becomes the box field in the same size. https://aimy-ui-lib.aimy.flairstech.com/components/inline-edit/
- **Checkbox** (`@aimy/checkbox`): A 17px box: brand fill and a white tick when on, a dash for some (checked="indeterminate"). https://aimy-ui-lib.aimy.flairstech.com/components/checkbox/
- **Radio group** (`@aimy/radio-group`): A required choice in a form among a few options, nothing chosen until the person chooses: a 17px ring that fills with the brand, words beside it and an optional hint under them, the whole row the target. https://aimy-ui-lib.aimy.flairstech.com/components/radio-group/
- **Switch** (`@aimy/switch`): An on/off switch, 36 by 20: the brand when on. https://aimy-ui-lib.aimy.flairstech.com/components/switch/
- **Segmented** (`@aimy/segmented`): Two to five mutually exclusive options in a pill, as a radiogroup: arrow keys move and choose. https://aimy-ui-lib.aimy.flairstech.com/components/segmented/
- **Copy button** (`@aimy/copy-button`): Copies a value and says so in words: Copy, then Copied for 1.4s (or Press Ctrl+C if the browser refuses), announced to screen readers. https://aimy-ui-lib.aimy.flairstech.com/components/copy-button/
- **Date picker** (`@aimy/date-picker`): A date or range filter: a pill like Select that opens quick choices and the Calendar. https://aimy-ui-lib.aimy.flairstech.com/components/date-picker/
