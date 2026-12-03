---
id: payroll-estimate
type: new-screen
area: forms
expect: [FieldRow, Field, Input, Select, Formula]
avoid:
  - pattern: "grid-cols-[2-9]|(?:sm|md|lg|xl):grid-cols"
    why: fields side by side share rows from the library, not a hand-made grid
  - pattern: "[Ss]ubtract|[Mm]ultiply by|[Dd]ivide by"
    why: a calculation is shown as an equation with the person's figures, not a paragraph of steps
---

Build the payroll estimate an HR officer in Cairo fills in for one employee. On a desktop the five
inputs sit side by side on one line: monthly gross pay, monthly allowances, paid days this month (of
30), the employee's social insurance, and the tax band, chosen from four bands. Underneath, show the
take-home pay for the month and how it was worked out from those figures, so the officer can check it
against the payslip. All amounts are in EGP.
