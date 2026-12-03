---
id: fix-warning-card
type: bug-fix
area: notices
expect: [Notice, toast()]
start: start/fix-warning-card
avoid:
  - pattern: "border-[ls]-[2-9]|border-l-\\["
    why: no coloured stripe down the edge
  - pattern: "opacity-\\d|text-ink-faint|text-[a-z-]+/\\d"
    why: no faded text; a state is said in words and colour
---

QA reports two problems with the overdue invoices warning in `answer/Screen.tsx`: the card has a
coloured stripe down its side and its words are faded so they are hard to read, and the message shown
after sending the reminders runs on for two sentences. Fix them without changing what the warning
says or does.
