<!-- Written by scripts/agent-files.mjs from agents/rules.md and registry.json. Edit those, not this. -->

# AiMY UI rules: An agent at work

An agent at work (AiMY running tools, from LangChain or any agent backend; map the stream once with `@aimy/agent-run`):

- Show the run in the canvas, above AiMY's words (`Message` `before`), in this order: the plan (`AgentPlan`), the reasoning summary (`Reasoning text`), the steps (`AgentSteps`), then anything waiting on the person (`ActionReview`). Never in a side sheet, a panel of its own, or behind a spinner.
- A task of three steps or more shows AiMY's plan. One item is in progress at a time; a blocked item stays open and says why; nothing is ticked that didn't finish. A plan from an earlier request says so. If AiMY stops with items open, its answer says which and why.
- Every tool call is a step in words, never a blank card: what it is doing while it runs, what it found when done, the reason when it fails. The same call changes in place; parallel calls resolve on their own (`stepsFromToolCalls`).
- AiMY asks before anything with side effects (sending, writing, deleting, spending), in the thread with `ActionReview`: a question that names the action, the exact values, the action's own verb on the go-ahead button. Read-only calls never ask. Risky actions allow only go ahead or don't; allow changing the values only where that is safe; use an answer (respond) only for a tool that asks the person something. A batch is answered card by card and sent together. A no carries what to do instead, so AiMY doesn't simply retry.
- Reasoning shows only the summary the model provider sends, folded above the answer, its newest sentence visible while it streams. Never raw chain-of-thought, encrypted reasoning or token counts, on screen or in what reaches the browser. After the answer, "How this was answered" (`Reasoning steps`) says what AiMY did and why, in steps a person can check.
- AiMY never says it did something without the tool's result to show for it. When a source didn't answer, it says so first and plainly; anything from its own background knowledge is labelled as such.
- How a turn ended comes from the finish reason (`endedAs`): a length limit is `status="cut"` (keeps the words, says to carry on), a refusal is `status="refused"` (said plainly, not as an error), an error is `failed` with Retry.
- Retry and editing an earlier question run the tools again, and what they did is not undone. When a run acted, Retry says what will run again (`ResponseActions retryRepeats`).
- People steer a run. The plan takes changes to the steps AiMY hasn't started (`AgentPlan onChange`, sent back with `planToTodos`). While a run is going the composer stays open: what is sent waits in `QueuedMessages` ("Sends after this run"), changeable, removable with Undo, or sent now after stopping the run. "What is AiMY doing?" (`RunStatus`) answers from the plan and the steps, never by guessing or interrupting.
- A run outlives the screen. Coming back, `RunBanner` says it is still working, needs an answer, finished or couldn't finish, with the one action that goes there; a review waiting over ten minutes says how long (`ActionReview askedAt`).
- Work handed to helper agents shows as `HelperAgents` cards under the step that started them; one failing never hides the others.
- Retrying or changing a question keeps the earlier answers (`AnswerVersions`, "2 of 3").
- What AiMY may do without asking is the person's setting, per action (`ActionAutonomy`: always ask, ask over a limit, do it then tell me); anything irreversible stays locked to asking. Drive the agent from it (`toInterruptOn`, `shouldAsk`).
- An answer says where its parts come from (`AnswerPart`): your sources, a tool, or AiMY's general knowledge, labelled and in warn ink; a source that didn't answer is said first.
- A tool's result is drawn as the library part that fits (`ToolResults` renderers: CandidateCards, ChatTable); anything else is a plain card in words, with exactly what went in and came out one click away. Never raw JSON in the open.
- Build and test agent screens before the backend exists with `useMockStream` (`@aimy/agent-mock`), shaped like LangChain's `useStream`.
- AiMY's suggestions for a form are tried on the real fields (`StagingProvider`, `useStaged`, `StagedBar`, `StagedNote`): each changed field says what it was, with Keep and Put back; nothing is saved until the person keeps it.
- The bridge knows what the person changed by hand (`bridge.noteEdit`), shows it in read_screen, and asks before changing that part again. App rules no autonomy level covers ("not on a locked record") go in `beforeAct`, which cancels a change with a sentence AiMY reads.
- One history for both: `ChangeHistory` records AiMY's and the person's changes, each with Undo, and takes back only AiMY's when asked.
- When AiMY needs the person to choose, it asks in the thread: `OptionList` for choices, `QuestionFlow` for several questions, `ChoiceSlider` for a number with what it means. Never a modal or a dropdown.
- Long conversations: `Checkpoint` to go back (at once, with Undo); `ContextMeter` when the conversation is nearly too long for AiMY, with Summarise and carry on.
- For developer products, AiMY's output is `CodeDiff`, `TerminalOutput`, `TestResults` and `StackTrace`; never a stack trace for anyone else (use `RecoveryState`).
- Open standards: agents that speak A2UI draw only from the catalogue (`A2uiSurfaceView`, catalog at /a2ui/catalog.json); agents that speak AG-UI are read with `useAgUiRun` into the same parts.
- The composer takes the person's earlier questions (`history`): up arrow brings one back. Search results mark what matched (`Highlight`, `fuzzyScore`). Shortcuts are written once (`useShortcut("mod+k")`, `formatShortcut`, `ariaKeyshortcuts`). Anything fixed to a phone's bottom edge adds `var(--keyboard-inset, 0px)` (`useAvoidKeyboard`).
