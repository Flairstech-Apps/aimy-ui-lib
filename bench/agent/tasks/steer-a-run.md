---
id: steer-a-run
type: new-screen
area: agent at work
expect: [AgentPlan, QueuedMessages, RunStatus, Composer]
avoid:
  - pattern: "disabled=\{[^}]*(isLoading|busy|generating)"
    why: the composer stays open while AiMY works; what is sent waits in the queue
---

While AiMY works through a five-step plan for summarising support tickets, the person should be
able to change the steps it hasn't started, keep typing (messages wait until the run ends), and
ask what AiMY is doing.
