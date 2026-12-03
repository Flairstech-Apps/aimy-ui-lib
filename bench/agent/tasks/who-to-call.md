---
id: who-to-call
type: new-screen
area: chat reply
expect: [Message, WidgetFrame, RankedList|CandidateCards]
avoid:
  - pattern: "<AimyMark|Sparkles"
    why: AiMY's turn in the conversation carries no mark
  - pattern: "<ol[\\s>]|<table"
    why: a ranking in a reply is the library's ranked result, in its frame
  - pattern: "\\b[Rr]ing\\b|\\b[Ww]arm\\b|\\b[Cc]old\\b"
    why: plain English, no sales slang
---

A sales rep asks AiMY "Who should I call today?" in the conversation. Build AiMY's answer: a sentence,
then the five people to call, best first, each with why they are worth a call today (a renewal due, a
missed call back, a reply to last week's email, and so on).
