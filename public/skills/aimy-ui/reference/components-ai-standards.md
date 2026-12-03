<!-- Written by scripts/agent-files.mjs from agents/rules.md and registry.json. Edit those, not this. -->

# AiMY UI components: AI: standards

Install any with `npx shadcn@latest add @aimy/<name>` (or `https://aimy-ui-lib.aimy.flairstech.com/r/<name>.json`), or import it from `@flairstech-aimy/ui`. Each page is also Markdown: add .md to its address.

- **A2UI** (`@aimy/a2ui-surface`): An A2UI surface drawn with AiMY's own parts: useA2ui folds the agent's messages (1.0, or 0.9 and 0.8 upgraded) and answers its function calls with the functions you offer, A2uiSurfaceView draws a surface through GenerativeUI (catalogue parts only, anything else dropped and named), writes the person's answers into the data model (onDataChange) and sends their actions back as A2UI action messages, with the data model when the surface asked. https://aimy-ui-lib.aimy.flairstech.com/components/a2ui-surface/
- **AG-UI** (`@aimy/ag-ui`): AG-UI (CopilotKit's open agent-to-app protocol, 1.0) folded into the shapes the AI parts read: useAgUiRun / agUiReducer take every event (runs, text, reasoning, tool calls with streamed args on the shared lifecycle, state snapshots and JSON Patch deltas, activities, steps, subagents, interrupts, pendingToolCallIds, custom events) and give messages, reasoning, tool calls, the agent's state (its plan), helpers and how the run ended. https://aimy-ui-lib.aimy.flairstech.com/components/ag-ui/
