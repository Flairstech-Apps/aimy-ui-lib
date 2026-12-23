// The parts a generated answer may use, with their props: plain data, so a
// server (the /a2ui/catalog.json route, an agent's prompt builder) can read it
// without React. GenerativeUI draws them; AIMY_UI_RENDER maps each to a part.
// Relative on purpose: shadcn add points "@/lib/generative-ui" at the component of the same name.
import type { UiCatalog } from "../lib/generative-ui"

/** The icons a Widget may name; GenerativeUI maps each to a Lucide icon. */
export const ICON_NAMES = ["chart", "table", "people", "calendar", "document", "money", "grid"] as const

const TONE3 = ["ok", "warn", "err"] as const
const str = (description: string, optional = false) => ({ type: "string" as const, description, optional })
const num = (description: string, optional = false) => ({ type: "number" as const, description, optional })

/** The parts an answer may use, with their props. Extend it with your own parts and renderers. */
export const AIMY_UI: UiCatalog = {
  Stack: { description: "Parts one under the other.", props: { gap: { type: "string", description: "Space between", enum: ["tight", "normal"], optional: true } }, children: true },
  Columns: { description: "Parts side by side (stacked on a phone).", props: { count: { type: "number", description: "How many columns", enum: [2, 3], optional: true } }, children: true },
  Widget: {
    description: "A titled frame around a widget, as AiMY's chat widgets.",
    props: { title: str("What it shows"), icon: { type: "string", description: "Its icon", enum: ICON_NAMES, optional: true }, meta: str("A short note after the title: a date range, a count", true) },
    children: true,
  },
  Heading: { description: "A short heading over a group.", props: { text: str("The heading") } },
  Text: { description: "A sentence or two.", props: { text: str("The words") } },
  Notice: {
    description: "Something the person should know first, in a tinted box.",
    props: { tone: { type: "string", description: "What kind", enum: ["neutral", "info", "ok", "warn", "err"], optional: true }, title: str("A few words", true), text: str("The message") },
  },
  StatTiles: {
    description: "Up to four figures side by side, each saying what it means.",
    props: {
      items: {
        type: "array",
        description: "The figures",
        max: 4,
        items: {
          type: "object",
          description: "One figure",
          props: { label: str("What it counts"), value: str("The figure, formatted: 42, 18%, $12k"), sub: str("What it means: against a usual day, what is needed, or a target someone set"), tone: { type: "string", description: "Good, watch or bad", enum: TONE3, optional: true } },
        },
      },
    },
  },
  Facts: {
    description: "Terms and their details, like a record's fields.",
    props: {
      items: {
        type: "array",
        description: "The facts",
        max: 16,
        items: { type: "object", description: "One fact", props: { term: str("The name"), detail: str("Its value", true), note: str("A line under it", true), tone: { type: "string", description: "Colour of the detail", enum: TONE3, optional: true } } },
      },
      form: { type: "string", description: "Term beside or above its detail", enum: ["beside", "stacked"], optional: true },
    },
  },
  Table: {
    description: "Rows and columns; for more than a handful of items with the same fields.",
    props: {
      label: str("What the table lists"),
      columns: { type: "array", description: "The columns", max: 8, items: { type: "object", description: "One column", props: { key: str("The row key it shows"), header: str("Its heading"), end: { type: "boolean", description: "Right-align (numbers)", optional: true } } } },
      rows: { type: "array", description: "The rows", max: 100, items: { type: "record", description: "A row: column key to text or number" } },
    },
  },
  Ranked: {
    description: "A ranked list of things to act on, each with why it ranks there.",
    props: {
      label: str("What is ranked"),
      items: {
        type: "array",
        description: "Best first",
        max: 10,
        items: { type: "object", description: "One item", props: { id: str("Unique id"), title: str("Its name"), details: str("A short line", true), reason: str("Why it ranks here", true), match: num("How well it fits, 0 to 100", true) } },
      },
    },
  },
  Donut: {
    description: "How a whole splits into a few parts.",
    props: {
      label: str("What the whole is"),
      parts: {
        type: "array",
        description: "The parts",
        max: 6,
        items: { type: "object", description: "One part", props: { key: str("Unique key"), label: str("Its name"), value: num("Its size"), tone: { type: "string", description: "Its colour", enum: ["ok", "warn", "err", "accent", "neutral"] } } },
      },
      center: { type: "object", description: "In the middle", optional: true, props: { value: str("A figure", true), label: str("What it is") } },
    },
  },
  Kpi: {
    description: "One measure over time with its state and goal.",
    props: {
      label: str("The measure"),
      value: str("Its current value, formatted"),
      sub: str("What it means", true),
      state: { type: "object", description: "Its state in a word", optional: true, props: { word: str("On track, Behind…"), tone: { type: "string", description: "Its colour", enum: TONE3, optional: true } } },
      series: { type: "array", description: "Values over time, oldest first", max: 60, items: num("A value") },
      goal: { type: "object", description: "A goal someone set", optional: true, props: { value: num("The goal"), label: str("Its name", true) } },
      summary: str("The chart in one sentence, for screen readers"),
    },
  },
  Trend: {
    description: "A line over time, optionally against the period before.",
    props: {
      title: str("What it shows", true),
      labels: { type: "array", description: "The points' names (months, weeks)", max: 60, items: str("A name") },
      values: { type: "array", description: "One value per label", max: 60, items: num("A value") },
      previous: { type: "array", description: "The period before, to compare", optional: true, max: 60, items: num("A value") },
      goal: { type: "object", description: "A goal someone set", optional: true, props: { value: num("The goal"), label: str("Its name") } },
      unit: { type: "string", description: "How to show the numbers (default count)", enum: ["count", "percent", "money"], optional: true },
    },
  },
  Target: {
    description: "Progress towards a target, with the forecast.",
    props: {
      value: num("Where it is now"),
      target: num("The target someone set"),
      forecast: num("Where it is heading", true),
      unit: { type: "string", description: "How to show the numbers", enum: ["count", "percent", "money"], optional: true },
    },
  },
  Tags: {
    description: "A few short labels.",
    props: { items: { type: "array", description: "The labels", max: 12, items: { type: "object", description: "One label", props: { text: str("The words"), tone: { type: "string", description: "Its colour", enum: ["neutral", "ok", "warn", "err", "info", "ai"], optional: true } } } } },
  },
  Fields: {
    description: "Fields side by side on a wide screen, one under another on a narrow one; every box on a line starts at one height.",
    props: {},
    children: true,
  },
  TextField: {
    description: "A labelled text box the person fills in. Bind value to the data model so the answer is sent with the next action.",
    props: {
      label: str("What to enter, in one line"),
      value: str("What it holds now", true),
      help: str("The unit, the rule or an example, under the box", true),
      multiline: { type: "boolean", description: "Several lines (a note, a message)", optional: true },
    },
  },
  NumberField: {
    description: "A labelled number box. Put the unit in help, not the label.",
    props: { label: str("What the number is"), value: num("What it holds now", true), help: str("The unit or the rule", true) },
  },
  Choice: {
    description: "Pick one from a list of more than four; for fewer, use Options.",
    props: {
      label: str("What is being chosen"),
      value: str("The chosen option's value", true),
      options: { type: "array", description: "The options", max: 50, items: { type: "object", description: "One option", props: { value: str("Its value"), label: str("Its words") } } },
    },
  },
  Options: {
    description: "A question with a few one-click answers; the answer goes back as the action.",
    props: {
      question: str("The question", true),
      action: str("The action name the answer is sent with"),
      options: {
        type: "array",
        description: "Two to six answers",
        max: 6,
        items: { type: "object", description: "One answer", props: { value: str("Its value"), label: str("Its words"), description: str("A line under it", true) } },
      },
    },
  },
  Review: {
    description: "AiMY asks before it acts: what it will do as a question, the exact values, the action's own verb to go ahead, and Don't do it. The decision goes back as the action (payload approve or reject).",
    props: {
      title: str("The question: Send the renewal email to Dana Whitfield?"),
      verb: str("The go-ahead button's words: Send the email"),
      values: { type: "record", description: "Exactly what it will send, by name", optional: true },
      action: str("The action name the decision is sent with"),
    },
  },
  People: {
    description: "People as cards: a shortlist, contacts to call, candidates. One person in full is a Facts list.",
    props: {
      items: {
        type: "array",
        description: "The people, best first",
        max: 12,
        items: {
          type: "object",
          description: "One person",
          props: {
            id: str("Unique id"),
            name: str("Their name"),
            role: str("Their role", true),
            company: str("Where they work", true),
            location: str("Where they are", true),
            match: num("How well they fit, 0 to 100", true),
          },
        },
      },
      action: str("The action name sent when the person opens one (payload: its id)", true),
    },
  },
  Actions: {
    description: "Buttons for what to do next; the app decides what each does.",
    props: {
      buttons: {
        type: "array",
        description: "At most three; the main one last",
        max: 3,
        items: { type: "object", description: "One button", props: { label: str("What it does, as a verb"), action: str("Its action name for the app"), payload: str("Anything the app needs with it", true), primary: { type: "boolean", description: "The main action", optional: true } } },
      },
    },
  },
}
