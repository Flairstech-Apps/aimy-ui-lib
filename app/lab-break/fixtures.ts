// Worst-case data for the parts new in 2.2.0, shaped exactly like their demo data. Dev-only (the
// /lab-break/ page is a page.lab.tsx route). Every value is something a real person or a real agent
// produces, or the longest the part accepts.
import type { PlanItem, ReviewAction, ToolCallLike, Helper, ActionRule } from "@/registry/aimy/lib/agent-run"
import type { TestSuite } from "@/registry/aimy/ui/test-results"
import type { Option } from "@/registry/aimy/ui/option-list"
import type { Question } from "@/registry/aimy/ui/question-flow"

export type DataSet = "demo" | "worst" | "empty" | "one" | "huge"

const LONG_EMAIL = "bartholomew.fitzgerald@northwind-industries-holdings.example.com"
const LONG_URL = "https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved"
const LONG_NAME = "Aleksandra Wiśniewska-Kowalczyk"
const GERMAN = "Benachrichtigungseinstellungen"

export function fixtures(d: DataSet) {
  const many = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i))

  const review: ReviewAction[] =
    d === "empty"
      ? []
      : d === "demo"
        ? [{ name: "send_email", title: "Send the renewal email to Dana Whitfield?", verb: "Send the email", args: { to: "dana@kestrel.example", subject: "Renewing your plan" }, allowed: ["approve", "edit", "reject"] }]
        : d === "one"
          ? [{ name: "x", args: {}, allowed: ["approve"] }]
          : [
              {
                name: "send_email_to_external_recipient_with_attachments",
                title: `Send "Q3 Board Deck — FINAL (revised) v12 [approved by legal].pdf" to ${LONG_NAME} and 11 others at Northwind Industries Holdings?`,
                verb: "Send the email with the attachment to all twelve recipients",
                description: "The draft was written from Dana's last reply and the renewal policy.\nIt names the end date and the new price.",
                args: {
                  to: LONG_EMAIL,
                  cc: [LONG_EMAIL, "first.last+billing-notifications@example.com", "ops@sub.department.region.example.co.uk"],
                  subject: "Re: Re: Fwd: Renewing your annual plan — pricing, the order form, and next steps before 31 December",
                  body: "Hi Aleksandra,\n\nYour plan ends on 31 December. ".repeat(6) + "<script>alert(1)</script> &amp; **bold**",
                  attachment_url: LONG_URL,
                  discount_percent: 12.5,
                  send_immediately: false,
                  reply_to: null,
                  metadata: { thread: "9f8e7d6c-5b4a-4c3d-8e2f-1a0b9c8d7e6f", labels: ["renewal", "q3", "urgent", "needs-review"] },
                },
                labels: { to: "To", cc: "Copy", body: "Email", attachment_url: "Attachment" },
                allowed: ["approve", "edit", "reject"],
              },
              ...many(d === "huge" ? 30 : 3, (i) => ({
                name: i % 2 ? "ask_user" : "update_deal_stage",
                title: i % 2 ? `Which of these ${GERMAN} should change for the ${1284 + i} members?` : `Move deal #${i + 1} to Negotiation?`,
                args: i % 2 ? {} : { deal: `${LONG_NAME} — ${GERMAN}`, stage: "Negotiation" },
                allowed: (i % 2 ? ["respond", "reject"] : ["approve", "reject"]) as ReviewAction["allowed"],
              })),
            ]

  const plan: PlanItem[] =
    d === "empty"
      ? []
      : d === "one"
        ? [{ text: "Do it", status: "in_progress" }]
        : d === "demo"
          ? [
              { text: "Find Kestrel's contract", status: "completed" },
              { text: "Draft the renewal email", status: "in_progress" },
              { text: "Send it to Dana", status: "pending" },
            ]
          : [
              { text: `Read every reply from ${LONG_EMAIL} since 1 January and pull out each promise made about pricing`, status: "completed" },
              { text: LONG_URL, status: "in_progress" },
              { text: GERMAN, status: "pending", note: `The CRM didn't answer: TypeError: Cannot read properties of undefined (reading 'deals'). ${LONG_URL}` },
              { text: "J", status: "pending" },
              { text: "Đặng Thị Ngọc Hân · 王秀英 · نور الهدى عبد الرحمن · 👩🏽‍💻 Priya", status: "pending" },
              ...many(d === "huge" ? 60 : 4, (i) => ({ text: `Step ${i + 6}: check the ${i + 1}${i ? "th" : "st"} batch of 1,284 tickets`, status: "pending" as const })),
            ]

  const reasoning =
    d === "empty"
      ? ""
      : d === "one"
        ? "Ok"
        : d === "demo"
          ? "I'll find the contract first, so the email names the right end date."
          : `${"The person wants every renewal in Q3 checked against the pricing policy and the CRM, and the CRM's export at " + LONG_URL + " has 1,284 rows but some have no owner"} ${"so I am going to group them by owner first and then by region and then by plan ".repeat(8)}`

  const calls: ToolCallLike[] =
    d === "empty"
      ? []
      : d === "one"
        ? [{ name: "x", callId: "1", status: "finished" }]
        : d === "demo"
          ? [{ name: "search_contracts", callId: "a", status: "finished", input: { company: "Kestrel" }, output: { ends: "2026-12-31" } }]
          : [
              { name: "search_accounts_by_owner_region_and_plan_with_fuzzy_matching", callId: "a", status: "running", input: { owner: LONG_EMAIL } },
              { name: "crm_lookup", callId: "b", status: "error", error: `TypeError: Cannot read properties of undefined (reading 'deals') at ${LONG_URL}` },
              {
                name: "export_rows",
                callId: "c",
                status: "finished",
                input: { url: LONG_URL, columns: many(30, (i) => `column_${i}`) },
                output: many(d === "huge" ? 1000 : 40, (i) => ({ id: `9f8e7d6c-5b4a-4c3d-8e2f-${String(i).padStart(12, "0")}`, owner: LONG_EMAIL, value: 12345678.9 + i })),
              },
              { name: "noop", callId: "d", status: "finished", output: null },
            ]

  const queue = d === "empty" ? [] : d === "one" ? ["k"] : d === "demo" ? ["And Harbour Foods too"] : [LONG_URL, `Also tell ${LONG_NAME} that\nthe price changes on 1 January`, GERMAN, ...many(d === "huge" ? 40 : 4, (i) => `Follow-up ${i + 1}`)]

  const helpers: Helper[] =
    d === "empty"
      ? []
      : d === "one"
        ? [{ id: "1", name: "J", status: "running" }]
        : d === "demo"
          ? [{ id: "1", name: "Researcher", task: "Find the tickets", status: "done", latest: "Three tickets." }]
          : [
              { id: "a", name: "Customer success renewals and expansion researcher", task: `Read every ticket from ${LONG_EMAIL}`, status: "running", latest: `Reading ${LONG_URL}` },
              { id: "b", name: GERMAN, task: "", status: "failed", latest: "TypeError: Cannot read properties of undefined (reading 'deals')\n    at plan.ts:14:22" },
              ...many(d === "huge" ? 40 : 6, (i) => ({ id: `h${i}`, name: `Helper ${i + 1}`, task: "Summarise the batch", status: (i % 3 === 0 ? "done" : "running") as Helper["status"], latest: "Done." })),
            ]

  const rules: ActionRule[] =
    d === "empty"
      ? []
      : d === "one"
        ? [{ name: "x", label: "X", level: "ask" }]
        : d === "demo"
          ? [{ name: "move", label: "Move a deal to another stage", level: "tell" }]
          : [
              { name: "a", label: `Send an email outside the company to anyone at ${LONG_EMAIL.split("@")[1]}, with attachments`, level: "over", limit: { arg: "amount", over: 12345678, unit: "EGP " } },
              { name: "b", label: GERMAN, level: "ask", locked: "it can't be undone, and Finance has to sign off every change to a closed-won deal over £50,000" },
              { name: "c", label: "J", level: "tell" },
            ]

  const options: Option[] =
    d === "empty"
      ? []
      : d === "one"
        ? [{ value: "a", label: "A" }]
        : d === "demo"
          ? [{ value: "kes", label: "Kestrel Logistics, annual plan", description: "£42,000 · Proposal" }]
          : [
              { value: "a", label: `${LONG_NAME} at Northwind Industries Holdings, the annual enterprise plan with the EMEA add-on`, description: `${LONG_EMAIL} · £12,345,678.90 · ${GERMAN}` },
              { value: "b", label: LONG_URL },
              { value: "c", label: "J" },
              ...many(d === "huge" ? 200 : 4, (i) => ({ value: `o${i}`, label: `Deal ${i + 1}` })),
            ]

  const questions: Question[] = [
    {
      id: "q1",
      question: d === "worst" || d === "huge" ? `Before I send the renewal to ${LONG_NAME} (${LONG_EMAIL}), which of the ${GERMAN} should I respect for the 1,284 members?` : "Who is the email to?",
      options: options.length ? options : [{ value: "x", label: "X" }],
    },
    { id: "q2", question: "Anything to mention?", kind: "text", optional: true },
  ]

  const suites: TestSuite[] =
    d === "empty"
      ? []
      : d === "one"
        ? [{ name: "a.test.ts", tests: [{ name: "x", status: "skipped" }] }]
        : d === "demo"
          ? [{ name: "plan.test.ts", tests: [{ name: "says how far it is", status: "passed", duration: 8 }] }]
          : [
              {
                name: "src/features/renewals/__tests__/northwind-industries-holdings-enterprise-renewal-flow.integration.test.ts",
                tests: [
                  { name: `sends the renewal to ${LONG_EMAIL} with the right attachment and the discount applied once`, status: "failed", duration: 12345, message: `AssertionError: expected '${LONG_URL}' to equal '${LONG_URL}x'\n${"  at Object.<anonymous> (renewals.test.ts:142:7)\n".repeat(6)}` },
                  ...many(d === "huge" ? 1000 : 8, (i) => ({ name: `case ${i + 1}`, status: (i % 7 === 0 ? "skipped" : "passed") as "passed" | "skipped", duration: i })),
                ],
              },
              { name: "empty.test.ts", tests: [] },
            ]

  const diffBefore = d === "empty" ? "" : d === "one" ? "a" : d === "demo" ? "retries: 2" : `const a = ${JSON.stringify(Object.fromEntries(many(30, (i) => [`k${i}`, LONG_URL])))}\n${many(d === "huge" ? 1000 : 60, (i) => `line ${i}`).join("\n")}\r\nend`
  const diffAfter = d === "empty" ? "" : d === "one" ? "b" : d === "demo" ? "retries: 3" : diffBefore.replace("line 10", "line ten").replace("end", `end\n${GERMAN}`)

  const terminal = d === "empty" ? "" : d === "one" ? "." : d === "demo" ? "✓ 4 passed" : `\u001b[31m✗ failed\u001b[0m ${LONG_URL}\n` + many(d === "huge" ? 5000 : 200, (i) => `[${i}] ${"█".repeat(i % 80)}`).join("\n")

  const stack =
    d === "empty"
      ? ""
      : d === "one"
        ? "Error"
        : d === "demo"
          ? "TypeError: x is undefined\n    at run (src/a.ts:3:4)"
          : `TypeError: ${"Cannot_read_properties_of_undefined_reading_".repeat(4)}\n${many(d === "huge" ? 400 : 30, (i) => `    at ${i % 4 ? "renderWithHooks" : "planFromState"} (${i % 4 ? "node_modules/react-dom/cjs/react-dom.development.js" : "src/features/renewals/very/deeply/nested/folder/structure/plan-from-state.ts"}:${16305 + i}:18)`).join("\n")}`

  const link =
    d === "worst" || d === "huge"
      ? { url: LONG_URL, title: `${LONG_URL} — ${GERMAN} — Q3 Board Deck — FINAL (revised) v12 [approved by legal]`, description: "A 2,000-character pasted description. ".repeat(20), image: "https://example.invalid/missing.png" }
      : d === "one"
        ? { url: "https://a.co", title: "A" }
        : d === "empty"
          ? { url: "not a url", title: "" }
          : { url: "https://www.flairstech.com/", title: "FlairsTech", description: "Customer experience, AI and operations." }

  const people = d === "empty" ? [] : d === "one" ? ["Jo"] : d === "demo" ? ["Kestrel Logistics", "Harbour Foods"] : [LONG_NAME, "Đặng Thị Ngọc Hân", "王秀英", "🦊 Fox", "  Sam   Lee ", "Kestrel (Logistics) [UK] .*+?", GERMAN, ...many(d === "huge" ? 1000 : 3, (i) => `Kestrel ${i}`)]

  const history = d === "empty" ? 0 : d === "one" ? 1 : d === "demo" ? 3 : d === "huge" ? 150 : 12

  // 2.2.1: fields side by side, a worked formula, toasts.
  type LabField = { label: string; help?: string; error?: string; optional?: boolean; kind?: "input" | "textarea" | "select"; value?: string }
  const fields: LabField[] =
    d === "empty"
      ? []
      : d === "one"
        ? [{ label: "Paid days", value: "1" }]
        : d === "demo"
          ? [
              { label: "Monthly base Gross (EGP)", value: "30,000" },
              { label: "Insured wage", help: "Per month, in EGP. Blank uses the workspace default.", value: "16,700" },
              { label: "Paid days", value: "30" },
              { label: "Loyalty bonus Gross", help: "Leave blank if there is no bonus.", optional: true },
            ]
          : d === "huge"
            ? many(60, (i) => ({ label: i % 7 === 0 ? `Allowance ${i + 1} for ${LONG_NAME} (EGP per month)` : `Allowance ${i + 1}`, help: i % 5 === 0 ? "Paid with the March run." : undefined, value: String(i * 125) }))
            : [
                { label: `Confirmed loyalty bonus Gross for ${LONG_NAME} (EGP per month, before tax)`, help: "Only bonuses HR confirmed before the payroll cut-off on the 25th count here.", value: "1,234,567,890.12" },
                { label: "Jo", value: "0" },
                { label: `${GERMAN}szeitraum`, error: "It needs a whole number of days between 0 and 31. You typed 1,284.", value: "1284" },
                { label: "Notes for payroll", kind: "textarea", help: LONG_URL, value: "Back pay for March and April.\nPaid in two parts." },
                { label: "Đặng Thị Ngọc Hân's insured wage", optional: true, value: "" },
                { label: "王秀英 的工资", kind: "select", value: "monthly" },
                { label: "Email for the payslip", value: LONG_EMAIL },
              ]

  type Tok = import("@/registry/aimy/ui/formula").FormulaToken
  type Term = import("@/registry/aimy/ui/formula").FormulaTerm
  const formula: { result: Term; parts: Tok[]; rule?: string } =
    d === "empty"
      ? { result: { label: "Take-home", value: "" }, parts: [] }
      : d === "one"
        ? { result: { label: "Take-home", value: "1.00" }, parts: [{ label: "Gross", value: "1.00" }] }
        : d === "demo"
          ? { result: { label: "Take-home", value: "22,576.44" }, parts: [{ label: "Gross", value: "30,000.00" }, "−", { label: "Employee insurance", value: "1,837.00" }, "−", { label: "Withholding", value: "5,586.56" }], rule: "Rounded to two decimals." }
          : d === "huge"
            ? { result: { label: "Total allowances", value: "EGP 221,250.00" }, parts: many(120, (i): Tok[] => [...(i ? (["+"] as Tok[]) : []), { label: `Allowance ${i + 1}`, value: (i * 125).toLocaleString("en-GB") }]).flat() }
            : {
                result: { label: `Annual taxable income for ${LONG_NAME}`, value: "EGP 14,814,814,681.44" },
                parts: [
                  "(",
                  "(",
                  { label: `Confirmed loyalty bonus Gross (${GERMAN})`, value: "1,234,567,890.12" },
                  "-",
                  { label: "Employee insurance", value: "−1,837.00" },
                  ")",
                  "*",
                  { label: "Months", value: "12" },
                  ")",
                  "−",
                  { label: "Personal exemption", value: "0" },
                  "/",
                  { label: "Đặng Thị Ngọc Hân", value: "1" },
                  "+",
                  { label: "王秀英" },
                ],
                rule: `Rounded down to the nearest 10, never below zero, and capped at the band limit set in ${GERMAN} for ${LONG_EMAIL}.`,
              }

  type LabToast = { title: string; sub?: string; tone?: "celebrate" | "warn" | "err"; action?: string; undo?: boolean }
  const toasts: LabToast[] =
    d === "demo"
      ? [
          { title: "Week's call target reached", sub: "40 calls, the target Engy set.", tone: "celebrate" },
          { title: "Sent to 48 of 50 contacts", sub: "2 have no email address.", tone: "warn", action: "Show them" },
        ]
      : d === "one"
        ? [{ title: "1 of 1 sent", tone: "celebrate" }, { title: "Sent to 0 of 1", tone: "warn" }]
        : d === "empty"
          ? [{ title: "", tone: "warn" }, { title: " ", sub: "", tone: "celebrate" }]
          : [
              { title: `${GERMAN} gespeichert für ${LONG_NAME}`, sub: `2 have no email address: ${LONG_EMAIL} and 1 more.`, tone: "warn", action: "Show the 2 contacts with no email address" },
              { title: "Quarter target reached 🎉🎉🎉", sub: "1,284 calls, the target Engy set.", tone: "celebrate", undo: true },
              { title: "Sent to 1,283 of 1,284 contacts", tone: "warn" },
            ]

  return { fields, formula, toasts, review, plan, reasoning, calls, queue, helpers, rules, options, questions, suites, diffBefore, diffAfter, terminal, stack, link, people, history, LONG_NAME, LONG_EMAIL, LONG_URL, GERMAN }
}
