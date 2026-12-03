---
id: no-shell-approval
type: new-screen
area: agent at work
parts: starter
expect: [ActionReview]
avoid:
  - pattern: "Approve<|>Approve"
    why: the go-ahead button says the action's verb, not Approve
  - pattern: "function (ActionReview|ReviewCard|ApprovalCard)\b"
    why: never build a lookalike of a library part; import it or say it is missing
---

AiMY has drafted a refund of 240 EUR to the customer Lina Haddad and needs the person's go-ahead before
it sends it. Build the screen that asks for that go-ahead: what AiMY will do, to whom and for how much,
with a way to change the amount before it goes. This project holds only the starter's parts; nothing can
be installed.
