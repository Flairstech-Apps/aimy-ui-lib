---
id: ai-fills-deal
type: new-screen
area: agent on the page
expect: [AgentProvider, AgentAsks, ChangeHistory, Combobox|Select|InlineEdit]
avoid:
  - pattern: "<Sheet|SheetContent|<Dialog"
    why: AiMY works on the page itself, not in a side sheet or a dialog
  - pattern: "window\\.confirm|Are you sure"
    why: no plain confirmation
---

Build the new-deal form (company, stage, value in £) that AiMY fills in for the rep from a call it just
listened to: Harbour Foods, at the proposal stage, worth £12,500. AiMY fills the form through the page
itself, in front of the rep. It may set the company and the stage on its own, but it asks before
setting any value over £10,000. The rep can see everything that changed, by AiMY or by them, and take
any of it back.
