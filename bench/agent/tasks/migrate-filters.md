---
id: migrate-filters
type: migrate
area: forms
expect: [Select, Button, Tag]
start: start/migrate-filters
avoid:
  - pattern: "<select|<button|<input"
    why: no native or hand-styled controls
  - pattern: "rounded-full"
    why: hand-made pills miss the library's states; a state is a label
---

`answer/Screen.tsx` is the deals page's filter bar, written in plain HTML before the app took on our
component library. Bring it onto the library without changing what it does: the same filters, the
same choices, the same chips for the filters that are on, and the same clearing.
