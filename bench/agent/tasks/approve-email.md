---
id: approve-email
type: new-screen
area: agent at work
expect: [Message, ActionReview, AgentPlan]
avoid:
  - pattern: "<Sheet|SheetContent"
    why: AI belongs in the canvas, not a side sheet
  - pattern: "Approve<|>Approve"
    why: the go-ahead button says the action's verb, not Approve
  - pattern: "window\.confirm|Are you sure"
    why: no plain confirmation
---

Build the reply AiMY shows when it has drafted a renewal email to Dana Whitfield and needs the
person's go-ahead before sending it. The agent is LangChain with human-in-the-loop on send_email.
Show its plan (find the contract, draft the email, send it) and let the person send it, change it,
or say no with what to do instead.
