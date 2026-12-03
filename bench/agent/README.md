# Agent benchmark

How well an AI agent builds AiMY screens with the library, measured the same way every time. It judges
what the agent built, not the names it imported: the answer has to type-check, draw, pass axe and
`check_code`, and use the parts the job calls for on the screen.

## The tasks

`tasks/` holds 21 jobs, written as a product person would ask, never naming a component: new screens
(forms, tables, a dashboard, the shell, a deck, agents at work, A2UI, right to left, errors, toasts),
a migration from raw HTML, two fixes (`start/` holds the broken files the agent starts from), and a
part rebuilt after its file was deleted. Each task's front matter says what a good answer uses
(`expect`, hidden from the agent) and what it must avoid. A task marked `parts: starter` runs with only
the starter's own parts and no way to install more, so the rules' no-shell fallback (import from the
package, or say which part is missing) stays tested; every other task gets every library part.

`BRIEF.md` is what every agent is told before the task: work in `answer/`, and export a `Screen` that
draws the finished screen with sample data.

`reference/` holds one hand-written answer per task that scores 100, to check the scorer. A stub that
imports the right parts and draws nothing scores at most 50.

## Score

Per task, out of 100:

- type-checks, with imports resolved as an app that copied AiMY UI in (20, minus 5 per error)
- draws without throwing, in jsdom (20)
- axe finds nothing (15, minus 5 per violation)
- `check_code` finds nothing (20, minus 4 per break)
- the parts the job calls for are drawn or called, imported from AiMY UI (15, by share)
- nothing from its avoid list (10, by share)

Not measured here: how the screen looks in a real browser (alignment, overflow, both themes). The
render step runs in jsdom, which has no layout; run the `aimy-ui-visual-review` skill on a real app for that.

## Run it

Answers live inside this repo, in `answers/` (ignored by git), so their imports resolve.

1. Let an agent do the tasks (this spends model tokens):

   ```
   node scripts/agent-bench-run.mjs --condition mcp --runs 3
   ```

   Each task runs in a fresh copy of `starter/` with one layer of help: `bare` (nothing), `rules`
   (AGENTS.md and the skills), `mcp` (and the MCP server), `loop` (and told to run `check_code` until
   clean). Run at least three times per condition: one run moves by several points on its own. Switch
   harnesses with `--harness codex` (not tried yet); the harness alone can move a score by about 10.

2. Score them, and keep the result with its date:

   ```
   pnpm bench:agent answers/claude/mcp --save claude-mcp
   ```

   A tree of runs prints each run and, per condition, the mean and the spread. `--no-render` skips the
   render step for a quick static score.

Compare conditions to see which layer helps: if `rules` beats `bare` but `mcp` doesn't beat `rules`,
the MCP server isn't earning its tokens. Results are in `results/`, one file per date and label.
