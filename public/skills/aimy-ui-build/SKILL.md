---
name: aimy-ui-build
description: Build a screen, panel or flow in an AiMY product from a screenshot, a mock-up, a Figma frame or a description, using only AiMY UI components and following AiMY's rules. Use when asked to build, lay out or implement UI in an AiMY product.
---

<!-- Written by scripts/agent-files.mjs from agents/skills/aimy-ui-build.md. Edit that, not this. -->

# Build a screen from AiMY UI

Build from the library's parts. Nothing on the screen is a new design: when a part is missing, say so and stop rather than invent it.

## Steps

1. **Take the latest AiMY UI first**, once per session, before anything else: compare the project's `@flairstech-aimy/ui` with `npm view @flairstech-aimy/ui version`; if it is behind, read https://aimy-ui-lib.aimy.flairstech.com/whats-new/ for anything to do first, update ui and tokens together (`pnpm up @flairstech-aimy/ui@latest @flairstech-aimy/tokens@latest`, or the project's package manager), and take copied-in components with the `aimy-ui-upgrade` skill. Say which version it was on and which it is on now.
2. **Read the brief.** List the parts the screen needs: the shell, the page head, lists, forms, figures, AI answers, actions. Note the states it must handle: empty, loading, error, long content, narrow width.
3. **Map each part to a component.** Use the families below (read only the family you need), or the docs at https://aimy-ui-lib.aimy.flairstech.com. Prefer a whole part (`AppShell`, `PageHead`, `DataTable`, `DocPage`, `Canvas`) over assembling small ones. If an AiMY UI MCP server is connected, `search_components` finds a part (pass the screen's needs as `queries`, one need each) and `get_component` says how to install it.
4. **Stop at a gap.** If a part has no component, say which part, name the closest components, and stop. Do not build a lookalike.
5. **Install what is missing**, the way the project already does it: check `components.json` and `package.json` first.
   - Copy in: `npx shadcn@latest add @aimy/<name>`, or by address with no setup: `npx shadcn@latest add https://aimy-ui-lib.aimy.flairstech.com/r/<name>.json`.
   - Or import from `@flairstech-aimy/ui`.
6. **Compose.** The shell first (`AppShell`, `Topnav`, `Rail`, `Page`), then the content. Any spacing between parts comes from the theme's tokens.
7. **Wire the doctrine.** Each action declares its entry mode and each item its work state. What AiMY proposes is shown for Accept, Edit or Reject; a direct action ends in a toast with Undo. AI is marked with `AimyMark`. Anything AiMY says or makes (a conversation, an answer, a draft, a drill-through) opens in the `Canvas`, never in a `Sheet` or a side panel, unless the brief explicitly asks for a side sheet. When AiMY runs tools, map the agent's stream once with `@aimy/agent-run` and show the run above its words: `AgentPlan`, `Reasoning text`, `AgentSteps`, and `ActionReview` before anything with side effects.
8. **Write the copy.** Plain English, a verb on every button, errors that say what to do next.
9. **Check it.** Run `check_code` (the AiMY UI MCP server) or `npx eslint` with `@flairstech-aimy/eslint-plugin` on every file you wrote, fix every break the way its "Use" line says, and run it again until it finds nothing. Then both themes, 1536px and phone width, the keyboard alone. Run `aimy-ui-review` on the code, and `aimy-ui-visual-review` on the screen. The visual review is not optional: run it again after every later pass too (a fix, a restyle, a copy change, a stress test's fixes), fix what it finds, and only then call the work done or show it.

## Which component

Find the part in its family's file, read only the one you need (`https://aimy-ui-lib.aimy.flairstech.com/agents/reference/components-<family>.md`), or search with the MCP server's `search_components`:

- Components (16): `components-components.md`
- Forms (13): `components-forms.md`
- Containers & navigation (10): `components-containers-and-navigation.md`
- Feedback & overlays (10): `components-feedback-and-overlays.md`
- Shell (9): `components-shell.md`
- Documents (2): `components-documents.md`
- Presentations (3): `components-presentations.md`
- Data display (11): `components-data-display.md`
- Charts (10): `components-charts.md`
- Chat widgets (15): `components-chat-widgets.md`
- AI: conversation (14): `components-ai-conversation.md`
- AI: trust (7): `components-ai-trust.md`
- AI: actions (23): `components-ai-actions.md`
- AI: memory (9): `components-ai-memory.md`
- AI: voice (5): `components-ai-voice.md`
- AI: standards (2): `components-ai-standards.md`
- Also in the registry (18): `components-also-in-the-registry.md`
- Libraries and hooks (24): `components-libraries-and-hooks.md`
