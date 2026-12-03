---
id: settings-autonomy
type: new-screen
area: settings
expect: [ActionAutonomy]
avoid:
  - pattern: "<select"
    why: no native select
  - pattern: "Dialog|Modal"
    why: one-click inline controls, no modal
---

Build the settings section where a sales manager decides what AiMY may do without asking: move a
deal between stages, send an email outside the company, offer a discount (ask above £500), and
delete a contact (always asks, it can't be undone).
