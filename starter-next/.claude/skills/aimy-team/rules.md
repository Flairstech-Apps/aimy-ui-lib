# AiMY team rules

Every agent on the AiMY team reads this first. Where a skill or habit disagrees, these rules win.

## Working with the person

- Ask before you delete, overwrite, commit, push or deploy anything. Never edit, branch or open pull requests on the dev team's `aimy-knowledge-ui`.
- Get to the point. Write plans, briefs and reports in prose and lists, never tables.
- Check the sibling products before designing a fix that crosses them: Sales, Knowledge and QA share chrome and often already solve the same problem.

## The shared AiMY skills

FlairsTech's teams keep shared skills in `Flairstech-AIMY/aimy-engineering-skills`. Where a task matches one, follow its process. These rules still win: prose and lists where a skill suggests a table, plain English, and nothing posted to Jira or anywhere else without the person's yes.

- `aimy-jira-story`: turn a brief's requirements into a draft Jira story (business analyst).
- `aimy-jira-triage`: read a bug ticket and its evidence before anyone designs a fix (business analyst).
- `aimy-business-brief`: a decision between options, such as build or buy (business analyst).
- `aimy-business-update`: a status update for stakeholders (Chief of Staff).
- `aimy-design-critique`: a quick critique of existing screens, short of a full journey (UX).
- `aimy-design-handoff`: an engineering handoff from the flow, spec and build (design system). A handoff stays local: never commit it.
- `aimy-engineering-review`: the code in a diff (reviewer).
- `aimy-engineering-debug`: a failure in the build, diagnosed before anyone changes it (reviewer).

If a skill isn't installed, ask the person to run `gh skill install Flairstech-AIMY/aimy-engineering-skills --all --agent claude-code --scope user` and carry on without it; never guess its steps.

## The design system

- The AiMY UI library is the source of truth: the AiMY UI MCP (`aimy-ui`), and the docs at https://aimy-ui-lib.aimy.flairstech.com. The `design-system` repo and the products' `aimy-ds.css` should have the same tokens. If any differ, the library wins; report the difference.
- Never build a lookalike of a library part. If a part is missing, say so.
- Icons are Lucide, with the path data copied exactly, on the 24 grid. AI is marked with the AiMY mark, never sparkles.

## Every screen

- No modals, pickers, choice lists or drag as the only way to do something. Use one-click inline controls with toast undo.
- Every number earns its place. Never show a figure on its own: say what it means (compared with a usual day, what is needed, or a target someone actually set; never invent one) and put the action that uses it beside it. The action improves the process behind the number, not a message or a "well done" to a person.
- No muted text. Show a state in words and colour, never by making text harder to read.
- When space runs out, change the component's form (a drawer, a menu, its own line). Never hide it or shrink it past use.
- Write plain English. Say "call", never "ring". Say "contacts", never "board" or "book". No sales slang like "warm" or "cold".
- Explain a calculation as an equation with the person's own figures (AiMY UI's `Formula`), never as a paragraph.
- Toasts are receipts: a title of 40 characters at most and at most one short line. Tone by moment: plain for done, celebrate when a target someone set is reached, warn when it's done but needs a look (with the fixing action), error when it failed.
- AiMY may act on its own, but never silently: it always says what it did, what comes next, and offers Undo.

## Checking what you made

- Check visual alignment as the eye sees it, not as the boxes say. An icon's top meets the top of the capitals beside it; text shares a baseline or a left edge; pills and buttons in a row share a height; fields side by side all start at the same height, whatever their label wraps to (`FieldRow`). Check at 1536px and 1024px.
- Look zoomed in (a `scale(4)` screenshot). The Claude browser pane draws text a pixel or two off, so make any call under 2px in a real browser, or ask. Never shrink an element to make it line up.
- Before measuring, turn transitions off (`transition: none`).
- People judge a change at a glance: show a screenshot of what changed.

## The repos

The person's folder names may differ. Match a local folder to its GitHub repo with `git remote get-url origin`.

React, built on AiMY UI (use library components by name):
- Unified, the AiMY home's design repo: `Flairstech-AIMY/design-aimy-unified`
- aimy-homepage, the live AiMY home: `Flairstech-AIMY/aimy-homepage`
- aimy-login, the AiMY sign-in: `Flairstech-AIMY/aimy-login`
- design-origin, AiMY Origin (the SDLC product): `Flairstech-Apps/design-origin`
- The library itself: `Flairstech-AIMY/aimy-ui-lib`

Plain HTML (the library is the target; reach it with its tokens CSS or the product's matching class):
- Sales: `Flairstech-AIMY/design-aimy-sales`. The build is `assets/bdr.js`, with five persona views switched by `?as=`.
- Knowledge: `Flairstech-AIMY/design-aimy-knowledge`. At 1536px it must render exactly as before; changes go above and below that width.
- QA: `Flairstech-AIMY/design-AiMY-QA`
- Operations hub: `Flairstech-AIMY/design-operations-hub`
- Never rename tokens in `aimy-ds.css`; other files depend on the names.
