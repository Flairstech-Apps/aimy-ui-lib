<!-- Written by scripts/agent-files.mjs from agents/rules.md and registry.json. Edit those, not this. -->

# AiMY UI components: AI: memory

Install any with `npx shadcn@latest add @aimy/<name>` (or `https://aimy-ui-lib.aimy.flairstech.com/r/<name>.json`), or import it from `@flairstech-aimy/ui`. Each page is also Markdown: add .md to its address.

- **Brief** (`@aimy/brief`): What AiMY has to say at the top of a page, from parts: Brief (wash, accent or plain ground), BriefHead (Sales' large Today title, or the small AiMY label with a work state), BriefLines with BriefLink numbers, BriefFigure (one large figure and its sentence), BriefDeck, BriefActions, BriefStarts (ways to start with counts and reasons), BriefNext (Knowledge's 'Worth asking'). https://aimy-ui-lib.aimy.flairstech.com/components/brief/
- **Memory**: https://aimy-ui-lib.aimy.flairstech.com/components/memory/
- **AiMY note** (`@aimy/aimy-note`): A sentence from AiMY on a record or card with where it came from (Sales' .b-aimy): the mark, one useful sentence, the source line, one optional control. https://aimy-ui-lib.aimy.flairstech.com/components/aimy-note/
- **Briefing** (`@aimy/briefing`): A briefing item's Acknowledge, and Dismiss with one-click reasons in place, each with Undo (doctrine §5.9; design system spec). https://aimy-ui-lib.aimy.flairstech.com/components/briefing/
- **Autonomy** (`@aimy/autonomy`): How much AiMY may do without asking, per kind of work, with the evidence it has earned it: Ask me first / Do it, then tell me / Do it, keep a log. https://aimy-ui-lib.aimy.flairstech.com/components/autonomy/
- **Agent bridge** (`@aimy/agent-bridge`): AgentProvider lets AiMY see and work the parts on a page that have an agent id (Combobox, Select, InlineEdit, Tree, SortableList): bridge.tools() hands their actions to a model as tools, bridge.act runs the calls. https://aimy-ui-lib.aimy.flairstech.com/components/agent-bridge/
- **Usage** (`@aimy/usage`): How much of AiMY a person has used (Knowledge's usage popover): groups by period, rows 'N of M' with a meter and what it means. https://aimy-ui-lib.aimy.flairstech.com/components/usage/
- **Usage limits** (`@aimy/usage-limit`): What a person is told at a usage limit, in the products' words: past your share (You can keep going), limit reached (when it starts again), stopped by an admin (who can turn it back on); always what still works. https://aimy-ui-lib.aimy.flairstech.com/components/usage-limit/
- **Model picker** (`@aimy/model-picker`): Which AiMY model answers (design system spec): the AI dot, the name and tag, and a menu where each model says what it is for. https://aimy-ui-lib.aimy.flairstech.com/components/model-picker/
