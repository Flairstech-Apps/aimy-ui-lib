---
id: archive-receipts
type: new-screen
area: toasts
expect: [toast(), Button]
avoid:
  - pattern: "window\\.confirm|Are you sure|<Dialog"
    why: archiving can be undone, so it happens at once with Undo, never behind a confirmation
  - pattern: "[Ss]uccessfully|toast\\(\"[^\"]*!"
    why: a toast is a plain receipt, not a cheer
---

Build the contact list's archive actions for a sales rep. Archiving one contact (Dana Whitfield)
happens at once and can be taken back. Archiving the 12 contacts picked at once does the same. And
when 2 of those 12 can't be archived because they have an open deal, the rep is told the other 10 went
and can see the 2 that need a look.
