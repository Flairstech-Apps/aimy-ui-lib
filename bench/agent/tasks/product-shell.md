---
id: product-shell
type: new-screen
area: shell
expect: [AppShell, Rail, SideNav]
avoid:
  - pattern: "variant=\"qa\"|variant: \"qa\""
    why: four pages is the few-pages navigation in the rail, not the many-pages column
  - pattern: "<nav[\\s>]|<aside[\\s>]"
    why: the frame and the page list are the library's, not hand-built
---

Build the frame for AiMY Knowledge, a product with four pages: Home, Sources, Answers and Settings.
Show it on the Sources page, where 3 of the 42 connected sources failed their last sync. The top bar
names the product among the others (Sales, Knowledge, Talent) and the person signed in, Engy Hassan.
