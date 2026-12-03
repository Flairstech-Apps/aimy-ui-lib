---
id: arabic-contacts
type: new-screen
area: right to left
expect: [Card|CandidateCard, Tag, Button]
avoid:
  - pattern: "\\b(?:ml|mr|pl|pr)-\\d|text-(?:left|right)\\b|\\b(?:left|right)-\\d"
    why: a right-to-left page uses the logical sides
  - pattern: ">\\s*(?:Call|Email|Contacts|Needs reply)\\s*<"
    why: everything on the screen is in Arabic
---

Build the contacts list for the Cairo sales team, in Arabic and right to left. Show five contacts,
each with their company, when they were last called, a state such as waiting for a reply or meeting
booked, and a button to call them.
