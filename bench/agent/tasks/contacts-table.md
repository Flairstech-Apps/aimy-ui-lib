---
id: contacts-table
type: new-screen
area: tables
expect: [DataTable]
avoid:
  - pattern: "<table|<tr[\\s>]|<td[\\s>]"
    why: a table of records is the library's, with its sort, selection and narrow-screen form
  - pattern: "\\b[Rr]ing\\b|[Ww]arm lead|[Cc]old lead"
    why: plain English, no sales slang; say call
---

Build the contacts page for a sales rep with 34 contacts. Each row shows the person, their company,
when they were last called and the value of their open deal. The rep can sort by name, by last call
and by deal value, pick several contacts, and call the ones they picked. Say how many are picked
beside that action.
