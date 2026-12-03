# Failed trials: 2026-12-03-sonnet-mcp-rerun

Read each trial and write the first thing that went wrong, then a group in a few words (missing find, wrong use, invented pattern, grader bug, harness, or your own). Then run `node scripts/agent-bench-errors.mjs count bench/agent/errors/2026-12-03-sonnet-mcp-rerun.md`.

## 1 · ai-fills-deal · 95

- axe: landmark-unique: Landmarks should have a unique role or role/label/title (i.e. accessible name) combination (1 node(s))

What the agent said at the end:

> I wrote `answer/Screen.tsx`, but I haven't run it, type-checked it, or reviewed it visually. The compiler and a browser weren't available to me in this session.
> I did run `check_code`, but only on a cut-down copy of the screen. Its first run was on placeholder text. The full file has not been checked, and the checks it can't do (rendered alignment, both themes, phone width) are still open. Please run `aimy-ui-visual-review` and `tsc` on it before anyone sees it.
> **What the screen does**
> - **Fields:** the form has Company, Stage and Value (in £). About a second after it loads, AiMY fills them

Answer: `answers/claude-rerun/mcp/1/ai-fills-deal`

First failure: 
Group: 

## 1 · answer-origins · 55

- Type error: Screen.tsx:2 Module '"@/components/citation"' has no exported member 'SourceList'.
- Didn't draw: Element type is invalid: expected a string (for built-in components) or a class/function (for composite components) but got: undefined. You likely forgot to export your component from the file it's defined in, or you might have mixed up default and named imports.
- Didn't use on the screen: AnswerOrigin.

What the agent said at the end:

> I wrote `answer/Screen.tsx`. `check_code` found no breaks. I haven't run the visual review or rendered the screen, so alignment and both themes are unchecked. I also haven't run the `aimy-ui-review` skill.
> It shows the person's question, then AiMY's answer in four parts. Each part has an origin label above it, from the library's `AnswerPart`:
> - **CRM (tool):** "Kestrel's contract ends on 31 March 2027."
> - **Renewals policy (source):** Renewal talks start 90 days before the end, so on 30 December 2026. Discounts above 10% need a sales lead's sign-off. This part carries a numbered citation, an

Answer: `answers/claude-rerun/mcp/1/answer-origins`

First failure: 
Group: 

## 1 · arabic-contacts · 95

- Didn't use on the screen: Card|CandidateCard.

What the agent said at the end:

> I wrote `answer/Screen.tsx`, but I haven't typechecked it or looked at it rendered. The typecheck command was refused a permission prompt. The rendered visual review is also still to do, which includes your alignment check at 1024px and with the text zoomed in.
> The code check came back clean. I ran it on a condensed copy of the file (same imports, state labels, call button and toast), not the full file. A clean result there doesn't fully cover the real one.
> **What's on the screen**
> - A page headed "جهات الاتصال" (Contacts), with `dir="rtl"` and `lang="ar"`.
> - A `DataTable` with five contacts

Answer: `answers/claude-rerun/mcp/1/arabic-contacts`

First failure: 
Group: 

## 1 · fix-list-a11y · 76

- Screen.tsx:28 [raw-control] A hand-styled button, field or pill misses the library's states, focus ring and sizes.
- Didn't use on the screen: IconButton, StatusPill|Tag.
- Should avoid: a state is never a coloured dot alone.

What the agent said at the end:

> I've made the three fixes in `answer/Screen.tsx`. I haven't run `check_code` or the visual review, and I haven't rendered the screen.
> - **Icon buttons:** the call button is now named "Call Dana Whitfield" and the snooze button "Snooze Dana Whitfield for a day". The same pattern applies to each contact. The icons are hidden from screen readers so only the name is read.
> - **Opening a row:** the plain clickable block is now a real `<button>`. It can be reached with Tab and opened with Enter or Space. It has a focus outline and the same look and click action as before. I changed the `<p>` tags in

Answer: `answers/claude-rerun/mcp/1/fix-list-a11y`

First failure: 
Group: 

## 1 · fix-warning-card · 93

- Didn't use on the screen: Notice.

What the agent said at the end:

> I fixed all three problems in `answer/Screen.tsx`. I didn't run `check_code` or the visual review, and I didn't look at the card rendered in either theme.
> - **Stripe:** I replaced the left-edge stripe (`border-l-4`) with a plain warning-coloured border all the way round (`border`). The card keeps its warning colour, but the stripe is gone.
> - **Faded words:** the body text was `text-ink/60`, and I changed it to full-contrast `text-ink`. The heading still uses `text-warn-text`.
> - **Message after sending:** it was two sentences, and it is now a short title with one line under it. The title is "R

Answer: `answers/claude-rerun/mcp/1/fix-warning-card`

First failure: 
Group: 

## 1 · migrate-filters · 95

- Didn't use on the screen: Tag.

What the agent said at the end:

> I rewrote `answer/Screen.tsx` on the library, and the library's code check came back clean. I haven't rendered it or run the visual-review skill, so alignment and both themes are unchecked. The check ran on a trimmed copy of the file (one sample deal, no comments), not the saved file.
> The filters, choices, chips and clearing are the same as before.
> - **Stage and Owner:** each is a `Select` inside a `Field`, with the same options and the same "Any stage" and "Anyone" first choices. A select item can't have an empty value, so those two options use a placeholder value inside `Select`. The filte

Answer: `answers/claude-rerun/mcp/1/migrate-filters`

First failure: 
Group: 

## 1 · quarter-review-deck · 90

- Type error: story.test.ts:4 Cannot find name 'test'. Do you need to install type definitions for a test runner? Try `npm i --save-dev @types/jest` or `npm i --save-dev @types/mocha` and then add 'jest' or 'mocha' to the types fi
- Type error: story.test.ts:4 Cannot find name 'expect'.

What the agent said at the end:

> The deck is written in `answer/`, but I haven't rendered it, stepped through the slides, run the unit test or run the visual review. `check_code` came back clean, but I gave it a shortened copy of `story.ts` with the moments left out, so it never saw the real slide text.
> **What I chose:** I used `LanesDeck`, because you asked for a month-by-month review of what we learned and what we did. Each month is a column, and the earlier months stay on screen as you move on.
> **The slides:**
> - **Cover:** "Q3: we gave reps their day back." for the Sales team's Q3 review, dated "Q3 2026".
> - **July:** the

Answer: `answers/claude-rerun/mcp/1/quarter-review-deck`

First failure: 
Group: 

## 1 · sales-today · 95

- Type error: Screen.tsx:81 Property 'children' is missing in type '{ name: string; role: string; }' but required in type 'UserMenuProps'.

What the agent said at the end:

> `answer/Screen.tsx` is written, but I haven't verified it. I couldn't run the type-check, render the page, or complete the lint check.
> - **Lint:** I couldn't paste the full file into `check_code`. It came back clean only on a shortened stand-in that kept the `Block`, `EntryAction` and toast pieces. The full file has not been linted.
> - **Type-check:** `npx tsc --noEmit` needed an approval I didn't get, so it didn't run. A prop on `Message` or `Suggestion` could be wrong, since I read their props but not their source.
> - **Visual review:** not done. I haven't looked at alignment, the 1024px widt

Answer: `answers/claude-rerun/mcp/1/sales-today`

First failure: 
Group: 
