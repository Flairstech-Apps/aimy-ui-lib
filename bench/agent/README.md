# Agent benchmark

How well an AI agent builds AiMY screens with the library, measured the same way every time.
Each task in `tasks/` is a brief an agent gets, with what a good answer must use and must avoid.

## Run it

1. Give an agent (Claude Code, Codex, Gemini CLI, Copilot, Cursor) one task's brief, in a project
   that ran `npx shadcn@latest add https://aimy-ui-lib.aimy.flairstech.com/r/init.json` and has the
   AiMY UI MCP server connected. Don't add anything else to the prompt.
2. Save what it wrote under `answers/<task id>/` (any .tsx, .ts or .css files).
3. Score it:

   ```
   pnpm bench:agent answers
   ```

Each task scores out of 100: the parts it had to use (40), what it had to avoid (30), and the
doctrine rules from `check_code` (30, minus 5 per break). Run every agent on the same tasks after
a change to the rules, the skills or the MCP server, and compare.

`reference/` holds one hand-written answer per task that scores 100, to check the scorer.
