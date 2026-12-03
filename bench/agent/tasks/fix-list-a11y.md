---
id: fix-list-a11y
type: a11y-fix
area: accessibility
expect: [IconButton, StatusPill|Tag]
start: start/fix-list-a11y
avoid:
  - pattern: "<div[^>]*onClick|<span[^>]*onClick|<li[^>]*onClick"
    why: something you press is a real control
  - pattern: "rounded-full[^\"`]*[\"`]\\}?\\s*/>"
    why: a state is never a coloured dot alone
---

A screen-reader user can't use the call list in `answer/Screen.tsx`: the call and snooze buttons are
icons with no names, a row is opened by clicking a plain block, and whether a contact is free, on a call
or away is shown only by a coloured dot. Make it work for them without changing what the list shows or
does.
