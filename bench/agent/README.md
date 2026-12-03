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

A test file the agent writes beside the screen (`*.test.ts`) isn't type-checked: it isn't the screen.

Gates, reported beside the score as pass^k (the share of tasks that passed in every one of their k
trials): it type-checks, it invents no AiMY name (an import that doesn't exist), it draws, axe finds
nothing, and, with `--look`, the visual audit finds nothing to fix.

## How it looks

`--look` draws every answer in Chrome (the installed one, through `playwright-core`) at 375, 1024 and
1536px in both themes, waits for the fonts, turns transitions off, runs the visual audit
(`registry/aimy/lib/visual-audit.ts`) and keeps a screenshot of each view in `<answer>/look/`. Its
findings are a gate, not points, so scores stay comparable with runs before it. On its own:
`node scripts/agent-bench-browser.mjs answers/claude/mcp/1`.

A model judge can then answer `judge.json`'s checklist about each screenshot: yes-or-no questions about
visible things, one per call, Unknown allowed, from a model of another family than the agent's. Its
items count only after calibration on 30 to 50 screenshots a person labelled (kappa 0.6 or more):
`node scripts/agent-bench-judge.mjs prepare|ask|calibrate`. Not run yet: it needs that judge and the labels.

## Run it

Answers live inside this repo, in `answers/` (ignored by git), so their imports resolve.

1. Smoke-test first: one task per condition, and read what the agent said at the end (`meta.json`'s
   `said`). A harness flaw costs more than a model difference.

2. Let an agent do the tasks (this spends model tokens):

   ```
   node scripts/agent-bench-run.mjs --condition mcp --runs 3
   ```

   Each task runs in a fresh copy of `starter/` with one layer of help: `bare` (nothing), `rules`
   (AGENTS.md and the skills), `mcp` (and the MCP server), `loop` (and told to run `check_code` until
   clean), `review` (and `look_at_screen`, `bench/agent/look-mcp.mjs`: the screen drawn in Chrome and
   audited, three looks at most). Run three trials per condition, on Sonnet and on Opus. Switch harnesses
   with `--harness codex` (not tried yet); the harness alone can move a score by about 10.

3. Score them, and keep the result with its date:

   ```
   pnpm bench:agent answers/claude --save sonnet --look
   ```

   Per condition it reports the task as the unit (trials averaged per task, then the mean across tasks
   with its 95% interval), the gates as pass^k, and every condition against the first as a paired
   difference on the same tasks. With 20 tasks a paired difference carries about ±5 to ±11 points; only a
   difference whose interval leaves out 0 is one.

4. Read the failures: `node scripts/agent-bench-errors.mjs sheet <results.json> <answers tree>` writes
   `errors/<label>.md`. Write the first thing that went wrong in each trial and a group, then `count`
   tallies the groups with the cheapest fix for each kind. `graduate` moves tasks at 100 in every trial
   into `regression.json`.

Results are in `results/`, one file per date and label.
