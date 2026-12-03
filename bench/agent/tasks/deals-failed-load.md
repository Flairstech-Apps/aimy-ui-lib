---
id: deals-failed-load
type: new-screen
area: errors
expect: [RecoveryState, classifyError()]
avoid:
  - pattern: ">[^<>{}]*\\b(?:403|504)\\b[^<>]*<|\\{\\s*[\\w.]*\\.status\\s*\\}|\\$\\{\\s*[\\w.]*status\\s*\\}|=\\{\\s*[\\w.]*(?:err|error)\\.message\\s*\\}"
    why: HTTP codes and raw messages are for logs; they never reach the screen
  - pattern: "window\\.location|navigate\\(|<EmptyState"
    why: one failed section never moves the person off the page, and a failed load is never an empty state
---

On the sales dashboard, two requests came back badly: the deals widget's request timed out (the
client gave up after 15 seconds), and the commission section was refused because this person's role
can't see commissions. Show each of those states where it happened, with the way forward, while the
rest of the page (calls made today: 96 against a usual 140) keeps working.
