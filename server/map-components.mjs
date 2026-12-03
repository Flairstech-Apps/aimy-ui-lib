// map_to_components: HTML (a mock, Figma's code output, an old page) read as the AiMY parts it should become,
// element by element, so an agent rebuilds it from the library instead of copying its markup. It reads the
// markup only: what a screenshot shows has to come as HTML first. Each line names the part, its install name and
// why; anything it can't place is said plainly, to build from parts or report as missing. No dependencies.

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"])

/** A small HTML (or JSX) reader: elements with their attributes, children and the line they start on. */
function parse(html) {
  const root = { tag: "#root", attrs: {}, children: [], line: 1, text: "" }
  const stack = [root]
  const src = String(html).replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, "")
  const re = /<\/?([a-zA-Z][\w.-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|\{[^}]*\}|[^\s>]+))?)*)\s*(\/?)>|([^<]+)/g
  let m
  while ((m = re.exec(src))) {
    const line = src.slice(0, m.index).split("\n").length
    if (m[4] !== undefined) {
      const t = m[4].replace(/\s+/g, " ").trim()
      if (t) stack.at(-1).text += (stack.at(-1).text ? " " : "") + t
      continue
    }
    const tag = m[1].toLowerCase()
    if (m[0].startsWith("</")) {
      const at = stack.map((n) => n.tag).lastIndexOf(tag)
      if (at > 0) stack.length = at
      continue
    }
    const attrs = {}
    for (const a of m[2].matchAll(/([^\s=>/]+)(?:\s*=\s*("([^"]*)"|'([^']*)'|\{([^}]*)\}|([^\s>]+)))?/g)) attrs[a[1].toLowerCase()] = a[3] ?? a[4] ?? a[5] ?? a[6] ?? ""
    const node = { tag, attrs, children: [], line, text: "" }
    stack.at(-1).children.push(node)
    if (!m[3] && !VOID.has(tag)) stack.push(node)
  }
  return root
}

const cls = (n) => `${n.attrs.class ?? ""} ${n.attrs.classname ?? ""}`.toLowerCase()
const textOf = (n) => [n.text, ...n.children.map(textOf)].filter(Boolean).join(" ").trim()
const has = (n, test) => n.children.some((c) => test(c) || has(c, test))

/** The AiMY part for one element, or null to look inside it. */
function partFor(n) {
  const c = cls(n)
  const role = n.attrs.role ?? ""
  const type = (n.attrs.type ?? "text").toLowerCase()
  if (n.tag === "dialog" || role === "dialog" || role === "alertdialog" || /\bmodal\b/.test(c)) return ["Dialog", "dialog", "a dialog with the keyboard model, focus kept inside and returned; for AI work, the Canvas instead"]
  if (role === "menu" || /\bdropdown-menu\b|\bmenu\b/.test(c)) return ["Menu", "menu", "a menu with arrow keys, typeahead and Escape"]
  if (n.tag === "table" || role === "grid" || role === "table") return ["DataTable", "data-table", "sorts, keeps its header, and says when it is empty, loading or failed"]
  if (n.tag === "select") return n.children.length > 10 ? ["Combobox", "combobox", "a long list you type to filter"] : ["Select", "select", "the library's listbox, never the native one"]
  if (n.tag === "textarea") return ["Textarea in a Field", "field", "the label above, help or an error below, wired up"]
  if (n.tag === "input") {
    if (type === "hidden") return ["(nothing to draw)", "", "a hidden value stays as it is"]
    if (type === "checkbox") return /switch|toggle/.test(c) || role === "switch" ? ["Switch", "switch", "on or off, said in words"] : ["Checkbox", "checkbox", "the library's box, label and states"]
    if (type === "radio") return ["Segmented (a few) or OptionList (more)", "segmented", "one choice, one click, no picker as the only way"]
    if (type === "range") return ["ChoiceSlider", "choice-slider", "a real range input with a named send"]
    if (type === "date" || type === "datetime-local") return ["DatePicker", "date-picker", "quick choices, the calendar, and typed dates"]
    if (type === "file") return ["FileDrop", "file-drop", "drop or choose, with what happened to each file"]
    if (type === "search") return ["SearchField", "search-field", "the search box with clear and its states"]
    if (type === "submit" || type === "button") return ["Button", "button", "the library's button, its states and focus ring"]
    return ["Input in a Field", "field", "the label above, help or an error below; side by side in a FieldRow"]
  }
  if (n.tag === "button" || role === "button" || (n.tag === "a" && /\bbtn\b|button/.test(c))) {
    const words = textOf(n)
    return !words && (n.attrs["aria-label"] || has(n, (x) => x.tag === "svg" || x.tag === "i" || x.tag === "img"))
      ? ["IconButton", "icon-button", "an icon-only button, named by its label"]
      : ["Button", "button", "the library's button; its words say the action"]
  }
  if (n.tag === "progress" || role === "progressbar") return ["Progress", "progress", "progress with its value said"]
  if (/\b(badge|pill|chip|tag|label-pill)\b/.test(c)) return ["Tag", "tag", "a state in words and colour"]
  if (/\b(alert|notice|banner|callout)\b/.test(c) || role === "alert") return ["Notice", "notice", "a notice that says what happened and what to do"]
  if (/\btoast|snackbar\b/.test(c)) return ["toast()", "toast", "a receipt with Undo, called, not drawn"]
  if (/\btooltip\b/.test(c) || role === "tooltip") return ["Tooltip", "tooltip", "a short hint on hover and focus"]
  if (/\bavatar\b/.test(c)) return ["Avatar", "avatar", "a person's picture or initials"]
  if (/\b(tabs?|tablist)\b/.test(c) || role === "tablist") return ["Tabs", "tabs", "tabs with arrow keys and the panel they name"]
  if (n.tag === "nav" || role === "navigation") return [has(n, (x) => x.tag === "a") && /side|sidebar|rail/.test(c) ? "SideNav" : "TopNav or SideNav", "side-nav", "the shell's navigation, chosen by how many pages there are"]
  if (/\b(card|panel|tile)\b/.test(c)) return ["Card", "card", "a card; a title that opens it is a button, otherwise plain"]
  if (/\b(stat|kpi|metric)\b/.test(c)) return ["StatTile or KpiWidget", "stat-tile", "a number with what it is against and the action beside it"]
  if (n.tag === "hr") return ["Divider", "divider", "a hairline on the theme's edge"]
  if (n.tag === "img" && /\blogo\b/.test(c)) return ["AimyMark (AI) or the product's own logo", "aimy-mark", "never sparkles for AI"]
  if (n.tag === "a") return ["Link", "link", "a link in the theme's link ink"]
  return null
}

/** The outline: each element the library has a part for, indented by depth, with its line. */
export function mapToComponents(html) {
  const out = []
  const unplaced = new Set()
  const walk = (n, depth) => {
    for (const c of n.children) {
      const part = partFor(c)
      if (part) {
        const [name, item, why] = part
        out.push(`${"  ".repeat(depth)}- line ${c.line}, <${c.tag}${c.attrs.class ? ` class="${c.attrs.class.slice(0, 40)}"` : ""}>${textOf(c) ? ` "${textOf(c).slice(0, 40)}"` : ""} → ${name}${item ? ` (@aimy/${item})` : ""}: ${why}`)
        // Inside a part that draws its own insides (a button, a table), the markup is the part's.
        if (!["Button", "IconButton", "DataTable", "Select", "Combobox", "Tag", "Progress", "Link", "Avatar"].includes(name)) walk(c, depth + 1)
      } else {
        if (!["div", "span", "section", "main", "header", "footer", "article", "aside", "p", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "form", "label", "svg", "path", "g", "i", "strong", "em", "b", "small", "br", "img", "#root", "body", "html", "head", "title", "fieldset", "legend"].includes(c.tag)) unplaced.add(c.tag)
        walk(c, depth)
      }
    }
  }
  walk(parse(html), 0)
  return { outline: out, unplaced: [...unplaced] }
}
