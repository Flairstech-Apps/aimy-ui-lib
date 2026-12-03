<!-- Written by scripts/agent-files.mjs from agents/rules.md and registry.json. Edit those, not this. -->

# AiMY UI rules: Behaviours

Behaviours (building a part the library doesn't have):

- First check the parts already built on them: `Combobox` (type to choose from a long list), `InlineEdit` (change one value where it sits), `Tree`, `SortableList` (people's own order), `SwipeRow` (phone row actions, never the only way), `ResizablePanels`.

- Take its behaviour from `@aimy/behaviors` (`@/lib/behaviors` and the hooks in `@/lib/behaviors-react`; in the package, `@flairstech-aimy/ui/behaviors`) and its look from the tokens. Keyboard, focus, selection, dragging, resizing, trees, layers and gestures are all there; never hand-write them.
- Every pointer gesture needs a keyboard path (Space to pick up, the arrows, Space to drop, Escape to cancel), and the behaviour's announcement for screen readers.
- A floating panel uses the primitives (`@aimy/popover-primitive`, `menu-primitive`, `select-primitive`, `tooltip-primitive`, `dialog-primitive`), never its own outside-click or Escape code.
- Anything to press on a chart mark goes in a HoverCard, never a Tooltip (a Tooltip closes before the pointer reaches it). A hover card only adds what the mark doesn't show (a share, a comparison, a long label, one action); it never repeats the mark's own figure.
- Let AiMY work the screen through the agent bridge (`@aimy/agent-bridge`): wrap the page in `AgentProvider` with the person's rules (`rules`, the same `ActionRule`s the agent uses), give each part AiMY may change an `agent` id, put `AgentAsks` where AiMY asks (each ask is an `ActionReview` card), and hand `bridge.tools()` to the model. Every action returns its undo; what can't be undone is `undoable: false` and always asks. Never let AiMY change the page any other way.
- Show changes the moment the person acts and save behind (`@aimy/feedback`): `useUndoable` for act-then-toast-with-Undo, `useOptimisticValue` for any controlled part with `SaveStatus` beside it, `ActionButton` for a button that reports its own progress. A failed save goes back and says why with Try again; throw `UserFacingError` when your message is already written for people.
- Give every page one `CommandBar` (`@aimy/command-bar`) inside the `AgentProvider`; add the app's own commands with `useCommand` (they are AiMY's tools too; AiMY asks before running one unless it says `undoable: true` or a `level`, and `undoable: false` asks the person too). Ctrl+Z outside a field takes back the last change; never hand-write another undo.
- When AiMY answers with interface, give the model `uiPrompt(AIMY_UI)` and `showUiTool(AIMY_UI)` and draw its answer with `GenerativeUI` (`@aimy/generative-ui`); never render model HTML or code. Send `onProblems` back to the model.
- Test it with `@aimy/behaviors-testing`: `ariaProblems` and `singleTabStopProblems` must come back empty.
- Anything that animates in a loop (a canvas, a requestAnimationFrame loop, a pet) stops while it is off screen or the tab is hidden (`useOnScreen`). Load anything heavy the first time it is shown, with a dynamic import, as `AimyPet` loads its engine; an optional CSS sheet (`@flairstech-aimy/tokens/pet.css`) is imported only by the apps that use it.
