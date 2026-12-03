---
id: run-with-tools
type: new-screen
area: agent at work
expect: [AgentSteps, Reasoning, ToolResults, WidgetFrame]
avoid:
  - pattern: "JSON\.stringify\([^)]*output"
    why: tool results are drawn as parts or plain cards, never raw JSON in the open
  - pattern: "Thought for \d"
    why: reasoning shows the provider's summary, not a timer
  - pattern: "\.reasoning_content|thinking\.text|encrypted"
    why: never raw or encrypted reasoning on screen
---

AiMY is answering "Which accounts are at risk this quarter?" by calling three tools (search_accounts,
count_tickets, read_usage). Show the run while it happens: what it is doing in words, the model's
reasoning summary, and each tool's result, with count_tickets drawn as a chat widget.
