<!-- Written by scripts/agent-files.mjs from agents/rules.md and registry.json. Edit those, not this. -->

# AiMY UI components: Documents

Install any with `npx shadcn@latest add @aimy/<name>` (or `https://aimy-ui-lib.aimy.flairstech.com/r/<name>.json`), or import it from `@flairstech-aimy/ui`. Each page is also Markdown: add .md to its address.

- **Document page** (`@aimy/document`): Knowledge's document page: the paper and the details beside it (one column below 1100px of its own width). https://aimy-ui-lib.aimy.flairstech.com/components/document/
- **Writing tools** (`@aimy/doc-editor`): Knowledge's writing tools: SelectionMenu (Bold, Italic, Underline, then what AiMY can do with the selected words), WritingToolbar (add a block, formats, headings, lists, quote, undo, redo, AiMY), BlockMenu ('+' or '/' on an empty line) and AiMenu (AiMY for the whole document), wired together in DocEditor over a contenteditable body. https://aimy-ui-lib.aimy.flairstech.com/components/doc-editor/
