---
id: answer-origins
type: new-screen
area: trust
expect: [Message, AnswerPart, AnswerOrigin]
avoid:
  - pattern: "Sparkles"
    why: AI is marked with the AiMY mark, never sparkles
  - pattern: "opacity-50|text-ink/"
    why: no muted text
---

AiMY answers "When does Kestrel's contract end and how should we approach the renewal?" using the
CRM (a tool), the Renewals policy (a source) and its own general knowledge for the advice, and the
pricing service didn't answer. Show the answer so the person can tell where each part comes from.
