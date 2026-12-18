// From AiMY UI (@aimy/doc-editor). To update: npx shadcn@latest add @aimy/doc-editor --overwrite
"use client"

import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  Code,
  Copy,
  FilePenLine,
  FoldVertical,
  GripVertical,
  Heading1,
  Heading2,
  Heading3,
  Link,
  List,
  ListOrdered,
  ListPlus,
  ListTree,
  MessageSquare,
  Minus,
  PenLine,
  Pilcrow,
  Plus,
  Quote,
  Redo2,
  Search,
  Trash2,
  Type,
  UnfoldVertical,
  Undo2,
} from "lucide-react"
import * as Primitive from "@/lib/popover-primitive"
import { useCallback, useEffect, useRef, useState } from "react"
import { AimyMark } from "@/components/aimy-mark"
import { toast } from "@/components/toast"
import { cn } from "@/lib/utils"

// Knowledge's writing tools on the document page (knowledge.js 7681-8313):
//
//   SelectionMenu  select some words: Bold, Italic, Underline, then what AiMY
//                  can do with them ("Rewrite", "Shorten", "Find a source"),
//                  the first in the accent. It sits under the selection.
//   WritingToolbar while you write, above the block you are in: add a block,
//                  Bold, Italic, Underline, Heading, Subheading, the lists,
//                  Quote, Undo, Redo, and AiMY for the whole document.
//   BlockMenu      "+" or "/" on an empty line: Text, Heading, Subheading,
//                  the lists, Quote, Code.
//   AiMenu         what AiMY can do with the whole document, from the
//                  toolbar's AiMY button or "Draft with AiMY".
//   DocEditor      the body with all of them wired, as Knowledge wires them.
//
// What AiMY proposes is shown as a change to Accept, Edit or Reject
// (Suggestion); nothing is applied silently. Fixed in the port: Knowledge's
// menus can run off the page and its selection menu ignores Escape; here they
// stay inside it, flip above a selection with no room below, and close on
// Escape. The toolbar and the block menu move with the arrow keys.
//
//   <DocEditor html={body} onChange={save} selectionActions={["Rewrite", "Shorten", "Find a source"]}
//     onSelectionAction={(label, text) => propose(label, text)}
//     docActions={["Rewrite for support agents", "Shorten", "Fill the gaps"]} onDocAction={propose} />

// The blocks and marks the editor makes, and plain links. Anything else is unwrapped to its text;
// scripts, styles, frames and embeds are dropped with their contents; attributes are dropped except
// a link's http(s), mailto or relative href.
const KEEP = new Set([
  "P",
  "H1",
  "H2",
  "H3",
  "H4",
  "UL",
  "OL",
  "LI",
  "BLOCKQUOTE",
  "PRE",
  "CODE",
  "B",
  "STRONG",
  "I",
  "EM",
  "U",
  "S",
  "BR",
  "HR",
  "A",
  "SPAN",
  "DIV",
  "MARK",
  "SUB",
  "SUP",
])
const DROP = new Set([
  "SCRIPT",
  "STYLE",
  "IFRAME",
  "OBJECT",
  "EMBED",
  "TEMPLATE",
  "LINK",
  "META",
  "BASE",
  "FORM",
  "INPUT",
  "BUTTON",
  "TEXTAREA",
  "SELECT",
  "SVG",
  "MATH",
  "IMG",
  "VIDEO",
  "AUDIO",
  "SOURCE",
  "NOSCRIPT",
])
const SAFE_HREF = /^(https?:|mailto:|#|\/(?!\/))/i

/** Parses html inertly (nothing runs or loads) and keeps only the editor's own tags. */
export function cleanHtml(html: string): Node[] {
  const doc = new DOMParser().parseFromString(html, "text/html")
  const walk = (parent: Element) => {
    for (const el of Array.from(parent.children)) {
      if (DROP.has(el.tagName.toUpperCase())) {
        el.remove()
        continue
      }
      walk(el)
      if (!KEEP.has(el.tagName.toUpperCase())) {
        el.replaceWith(...Array.from(el.childNodes))
        continue
      }
      for (const attr of Array.from(el.attributes)) {
        const keep =
          (el.tagName === "A" && attr.name === "href" && SAFE_HREF.test(attr.value.trim())) ||
          // A callout the block menu made keeps its one class.
          (el.tagName === "DIV" && attr.name === "class" && attr.value === "doc-callout")
        if (!keep) el.removeAttribute(attr.name)
      }
      if (el.tagName === "A") el.setAttribute("rel", "noopener noreferrer")
    }
  }
  walk(doc.body)
  return Array.from(doc.body.childNodes)
}

export type Format = "bold" | "italic" | "underline" | "h3" | "h4" | "ul" | "ol" | "quote" | "code" | "p"
type Active = Partial<Record<Format, boolean>>

// Right to left, ArrowLeft goes forward and ArrowRight back, as the page reads.
const readingKey = (e: React.KeyboardEvent) =>
  (e.key === "ArrowLeft" || e.key === "ArrowRight") && getComputedStyle(e.currentTarget).direction === "rtl"
    ? e.key === "ArrowLeft"
      ? "ArrowRight"
      : "ArrowLeft"
    : e.key

/** A row that moves with the arrow keys, Home and End. */
const rove = (e: React.KeyboardEvent<HTMLElement>, keys: [string, string] = ["ArrowLeft", "ArrowRight"]) => {
  const items = [...e.currentTarget.querySelectorAll<HTMLElement>("button:not([disabled])")]
  const i = items.indexOf(document.activeElement as HTMLElement)
  const key = readingKey(e)
  const to =
    key === keys[1] ? i + 1 : key === keys[0] ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : null
  if (to == null || i < 0) return
  e.preventDefault()
  items[(to + items.length) % items.length]?.focus()
}
/** Pressing a tool must not take the selection away from the words. */
const keep = (e: React.MouseEvent) => e.preventDefault()

/** What an AiMY action does, as its own Lucide icon (the refresh, REFRESH-LOG 1.27: no repeated sparkle). */
function aiIcon(label: string) {
  const l = label.toLowerCase()
  const I = l.startsWith("rewrite")
    ? PenLine
    : l.startsWith("shorten")
      ? FoldVertical
      : l.startsWith("expand")
        ? UnfoldVertical
        : l.startsWith("fill the gaps") || l.startsWith("add the missing")
          ? ListPlus
          : l.startsWith("write a first draft")
            ? FilePenLine
            : l.startsWith("draft from")
              ? Link
              : l.startsWith("outline")
                ? ListTree
                : l.startsWith("find a source")
                  ? Search
                  : AlignLeft
  return <I aria-hidden="true" className="ai-menu-ico" />
}

type SelectionMenuProps = {
  active?: Active
  onFormat: (f: Format) => void
  /** What AiMY can do with the selected words, each with its own icon. */
  actions?: string[]
  onAction?: (label: string) => void
  /** Comment on the selected words: Comment beside B, I and U. */
  onComment?: () => void
  className?: string
  style?: React.CSSProperties
}

export function SelectionMenu({
  active = {},
  onFormat,
  actions = [],
  onAction,
  onComment,
  className,
  style,
}: SelectionMenuProps) {
  const fmt = (f: Format, label: string, glyph: React.ReactNode) => (
    <button
      type="button"
      className={cn("ai-menu-fmt", active[f] && "is-on")}
      aria-label={label}
      title={label}
      aria-pressed={!!active[f]}
      onMouseDown={keep}
      onClick={() => onFormat(f)}
    >
      {glyph}
    </button>
  )
  // One form (the refresh): B, I, U and Comment in a row, a hairline, then AiMY's actions, one per line.
  return (
    <div
      className={cn("ai-menu", className)}
      style={style}
      role="toolbar"
      aria-label="The selected words"
      onKeyDown={rove}
      data-slot="selection-menu"
    >
      {fmt("bold", "Bold", <b>B</b>)}
      {fmt("italic", "Italic", <i>I</i>)}
      {fmt("underline", "Underline", <u>U</u>)}
      {onComment ? (
        <button type="button" className="ai-menu-cm" onMouseDown={keep} onClick={onComment}>
          <Quote aria-hidden="true" />
          Comment
        </button>
      ) : null}
      {actions.length ? <span className="sep" aria-hidden="true" /> : null}
      {actions.map((a) => (
        <button key={a} type="button" className="ai-menu-act" onMouseDown={keep} onClick={() => onAction?.(a)}>
          {aiIcon(a)}
          {a}
        </button>
      ))}
    </div>
  )
}

type WritingToolbarProps = {
  active?: Active
  onFormat: (f: Format) => void
  onUndo?: () => void
  onRedo?: () => void
  /** "+": opens the block menu. */
  onAdd?: () => void
  /** The AiMY button: an AiMenu goes here. */
  ai?: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

const TOOLS: { f: Format; label: string; glyph: React.ReactNode }[] = [
  { f: "bold", label: "Bold", glyph: <b>B</b> },
  { f: "italic", label: "Italic", glyph: <i>I</i> },
  { f: "underline", label: "Underline", glyph: <u>U</u> },
]
const BLOCK_TOOLS: { f: Format; label: string; glyph: React.ReactNode }[] = [
  { f: "h3", label: "Heading", glyph: <Heading2 aria-hidden="true" /> },
  { f: "h4", label: "Subheading", glyph: <Heading3 aria-hidden="true" /> },
]
const LIST_TOOLS: { f: Format; label: string; glyph: React.ReactNode }[] = [
  { f: "ul", label: "Bulleted list", glyph: <List aria-hidden="true" /> },
  { f: "ol", label: "Numbered list", glyph: <ListOrdered aria-hidden="true" /> },
  { f: "quote", label: "Quote", glyph: <Quote aria-hidden="true" /> },
]

export function WritingToolbar({
  active = {},
  onFormat,
  onUndo,
  onRedo,
  onAdd,
  ai,
  className,
  style,
}: WritingToolbarProps) {
  const tool = (t: { f: Format; label: string; glyph: React.ReactNode }) => (
    <button
      key={t.f}
      type="button"
      className="blk-tool"
      aria-label={t.label}
      title={t.label}
      aria-pressed={!!active[t.f]}
      onMouseDown={keep}
      onClick={() => onFormat(t.f)}
    >
      {t.glyph}
    </button>
  )
  const sep = (k: string) => <span key={k} className="blk-sep" aria-hidden="true" />
  return (
    <div
      className={cn("blk-tools", className)}
      style={style}
      role="toolbar"
      aria-label="Writing tools"
      onKeyDown={rove}
      data-slot="writing-toolbar"
    >
      {onAdd ? (
        <>
          <button
            type="button"
            className="blk-tool"
            aria-label="Add a block"
            title="Add a block"
            aria-haspopup="menu"
            onMouseDown={keep}
            onClick={onAdd}
          >
            <Plus aria-hidden="true" />
          </button>
          {sep("s0")}
        </>
      ) : null}
      {TOOLS.map(tool)}
      {sep("s1")}
      {BLOCK_TOOLS.map(tool)}
      {sep("s2")}
      {LIST_TOOLS.map(tool)}
      {onUndo || onRedo ? (
        <>
          {sep("s3")}
          <button type="button" className="blk-tool" aria-label="Undo" title="Undo" onMouseDown={keep} onClick={onUndo}>
            <Undo2 aria-hidden="true" />
          </button>
          <button type="button" className="blk-tool" aria-label="Redo" title="Redo" onMouseDown={keep} onClick={onRedo}>
            <Redo2 aria-hidden="true" />
          </button>
        </>
      ) : null}
      {ai ? (
        <>
          {sep("s4")}
          {ai}
        </>
      ) : null}
    </div>
  )
}

const BLOCKS: { f: Format; label: string; icon: React.ReactNode }[] = [
  { f: "p", label: "Text", icon: <Pilcrow aria-hidden="true" /> },
  { f: "h3", label: "Heading", icon: <Heading2 aria-hidden="true" /> },
  { f: "h4", label: "Subheading", icon: <Heading3 aria-hidden="true" /> },
  { f: "ul", label: "Bulleted list", icon: <List aria-hidden="true" /> },
  { f: "ol", label: "Numbered list", icon: <ListOrdered aria-hidden="true" /> },
  { f: "quote", label: "Quote", icon: <Quote aria-hidden="true" /> },
  { f: "code", label: "Code", icon: <Code aria-hidden="true" /> },
]

export function BlockMenu({
  onPick,
  onClose,
  autoFocus = true,
  className,
  style,
}: {
  onPick: (f: Format) => void
  onClose: () => void
  /** Opened by a key or a press: focus goes to the first block. */
  autoFocus?: boolean
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <div
      ref={(el) => {
        if (autoFocus) el?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true })
      }}
      className={cn("blk-menu", className)}
      style={style}
      role="menu"
      aria-label="Add a block"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault()
          e.stopPropagation()
          onClose()
        } else rove(e, ["ArrowUp", "ArrowDown"])
      }}
      data-slot="block-menu"
    >
      {BLOCKS.map((b) => (
        <button
          key={b.f}
          type="button"
          role="menuitem"
          className="blk-menu-item"
          onMouseDown={keep}
          onClick={() => onPick(b.f)}
        >
          <span className="blk-menu-ico">{b.icon}</span>
          {b.label}
        </button>
      ))}
    </div>
  )
}

/** What AiMY can do with the whole document, opening from its trigger (the toolbar's AiMY, or "Draft with AiMY"). */
export function AiMenu({
  items,
  onPick,
  trigger = "toolbar",
}: {
  items: string[]
  onPick: (label: string) => void
  /** toolbar: the toolbar's AiMY button. start: "Draft with AiMY" on a blank document. */
  trigger?: "toolbar" | "start"
}) {
  const [open, setOpen] = useState(false)
  return (
    <Primitive.Root open={open} onOpenChange={setOpen}>
      <Primitive.Trigger
        className={trigger === "start" ? "doc-ai" : "blk-ai"}
        aria-label={trigger === "start" ? undefined : "Rewrite this with AiMY"}
        title={trigger === "start" ? undefined : "Rewrite with AiMY"}
        onMouseDown={keep}
      >
        <AimyMark title="" className="h-3.5 w-3" />
        {trigger === "start" ? "Draft with AiMY" : "AiMY"}
      </Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content
          align="start"
          sideOffset={6}
          collisionPadding={12}
          className="z-(--z-popover)"
          onCloseAutoFocus={(e) => e.preventDefault()}
        >
          <div className="ai-menu is-static is-entering" role="menu" aria-label="AiMY" onKeyDown={rove}>
            {items.map((a) => (
              <button
                key={a}
                type="button"
                role="menuitem"
                className="ai-menu-act"
                onClick={() => {
                  setOpen(false)
                  onPick(a)
                }}
              >
                {aiIcon(a)}
                {a}
              </button>
            ))}
          </div>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}

/* ── The editor ──────────────────────────────────────────────────────── */
const BLOCK_TAG: Partial<Record<Format, string>> = { p: "P", h3: "H3", h4: "H4", quote: "BLOCKQUOTE", code: "PRE" }

/** Runs a format on the current selection, the way Knowledge does (the browser's editing commands). */
export function applyFormat(f: Format) {
  if (f === "bold" || f === "italic" || f === "underline") document.execCommand(f)
  else if (f === "ul") document.execCommand("insertUnorderedList")
  else if (f === "ol") document.execCommand("insertOrderedList")
  else {
    const now = String(document.queryCommandValue("formatBlock")).toUpperCase()
    const tag = BLOCK_TAG[f] ?? "P"
    document.execCommand("formatBlock", false, `<${now === tag ? "P" : tag}>`)
  }
}

const readActive = (): Active => {
  const block = String(document.queryCommandValue("formatBlock")).toUpperCase()
  return {
    bold: document.queryCommandState("bold"),
    italic: document.queryCommandState("italic"),
    underline: document.queryCommandState("underline"),
    ul: document.queryCommandState("insertUnorderedList"),
    ol: document.queryCommandState("insertOrderedList"),
    h3: block === "H3",
    h4: block === "H4",
    quote: block === "BLOCKQUOTE",
    code: block === "PRE",
  }
}

type DocEditorProps = {
  /** The body to start from, as HTML. The editor owns it after that; read changes from onChange. */
  html: string
  onChange?: (html: string) => void
  /** What AiMY can do with selected words; the first is the primary. */
  selectionActions?: string[]
  onSelectionAction?: (label: string, text: string) => void
  /** Comment on the selected words: Comment in the writing menu, with the words it quotes. */
  onComment?: (quote: string) => void
  /** What AiMY can do with the whole document, under the toolbar's AiMY. */
  docActions?: string[]
  onDocAction?: (label: string) => void
  /** Reading an old version: no tools, no editing. */
  readOnly?: boolean
  placeholder?: string
  label?: string
}

type Box = { left: number; top: number }

/* ── Notion-style blocks (the visual-identity refresh, REFRESH-LOG 1.26; the review's rf-notion-edit.js) ──
   A + and a ⋮⋮ at the left of the block under the pointer; + adds a block below and opens the block menu, "/" on an
   empty line opens it too and what follows the "/" filters it; ⋮⋮ opens the block's own menu (Turn into, Ask AiMY,
   Move up, Move down, Duplicate, Delete with Undo) or, pressed and moved, drags the block with a line where it
   lands; an empty line says "Write, or type / for blocks and AiMY". Every change fires the editor's input. */
type NBlock = {
  k: string
  label: string
  hint?: string
  tag?: string
  icon?: React.ReactNode
  ai?: boolean
  danger?: boolean
  turn?: boolean
}
const NBLOCKS: NBlock[] = [
  { k: "text", label: "Text", hint: "Plain writing", tag: "p", icon: <Type aria-hidden="true" /> },
  { k: "h1", label: "Heading", hint: "A section", tag: "h2", icon: <Heading1 aria-hidden="true" /> },
  { k: "h2", label: "Subheading", hint: "Within a section", tag: "h3", icon: <Heading2 aria-hidden="true" /> },
  { k: "ul", label: "Bulleted list", hint: "Points in any order", tag: "ul", icon: <List aria-hidden="true" /> },
  { k: "ol", label: "Numbered list", hint: "Steps in order", tag: "ol", icon: <ListOrdered aria-hidden="true" /> },
  { k: "quote", label: "Quote", hint: "Someone's words", tag: "blockquote", icon: <Quote aria-hidden="true" /> },
  {
    k: "callout",
    label: "Callout",
    hint: "A note that stands out",
    tag: "callout",
    icon: <MessageSquare aria-hidden="true" />,
  },
  { k: "divider", label: "Divider", hint: "A line between parts", tag: "hr", icon: <Minus aria-hidden="true" /> },
]
const NAI: NBlock = { k: "aimy", label: "Ask AiMY", hint: "Rewrite, shorten, add what is missing", ai: true }
const BLOCK_ACTS: NBlock[] = [
  ...NBLOCKS.filter((b) => b.k !== "divider").map((b) => ({ ...b, hint: undefined, turn: true })),
  { ...NAI, hint: undefined },
  { k: "up", label: "Move up", icon: <ArrowUp aria-hidden="true" /> },
  { k: "down", label: "Move down", icon: <ArrowDown aria-hidden="true" /> },
  { k: "dup", label: "Duplicate", icon: <Copy aria-hidden="true" /> },
  { k: "del", label: "Delete", icon: <Trash2 aria-hidden="true" />, danger: true },
]
const textOf = (b: Element) => (b.textContent ?? "").replace(/\u200b/g, "")
const isEmptyBlock = (b: Element | null) => !!b && b.tagName !== "HR" && !textOf(b).trim()
// Blocks are made and turned by moving the nodes that are already there, never from HTML strings.
const br = () => document.createElement("br")
function makeBlock(tag: string, content: Node[] = []) {
  if (tag === "hr") return document.createElement("hr")
  const fill = (el: Element) => el.replaceChildren(...(content.length ? content : [br()]))
  if (tag === "ul" || tag === "ol") {
    const l = document.createElement(tag)
    const li = document.createElement("li")
    fill(li)
    l.append(li)
    return l
  }
  const e = document.createElement(tag === "callout" ? "div" : tag)
  if (tag === "callout") e.className = "doc-callout"
  fill(e)
  return e
}
/** A block's content as nodes; a list's items joined by line breaks. */
const contentOf = (b: Element): Node[] =>
  b.tagName === "UL" || b.tagName === "OL"
    ? [...b.children].flatMap((li, i) => [...(i ? [br()] : []), ...Array.from(li.childNodes)])
    : Array.from(b.childNodes)
function caretInto(el: Element, atEnd = false) {
  const r = document.createRange()
  r.selectNodeContents(el)
  r.collapse(!atEnd)
  const s = window.getSelection()
  s?.removeAllRanges()
  s?.addRange(r)
}

/** The block menu's panel: "/" (Blocks, then AiMY) or a block's own (Turn into, then the rest). */
function BlockPanel({
  mode,
  items,
  sel,
  query,
  onHover,
  onPick,
  style,
}: {
  mode: "slash" | "block"
  items: NBlock[]
  sel: number
  query: string
  onHover: (i: number) => void
  onPick: (it: NBlock) => void
  style: React.CSSProperties
}) {
  const item = (it: NBlock) => {
    const i = items.indexOf(it)
    const label = it.turn ? it.label : it.label
    return (
      <button
        key={it.k + (it.turn ? "-t" : "")}
        type="button"
        role="option"
        aria-selected={i === sel}
        className={cn("nb-item", i === sel && "is-on", it.ai && "is-ai", it.danger && "is-danger")}
        ref={(el) => {
          if (i === sel) el?.scrollIntoView?.({ block: "nearest" })
        }}
        onMouseDown={keep}
        onMouseMove={() => i !== sel && onHover(i)}
        onClick={() => onPick(it)}
      >
        <span className="nb-ico">{it.ai ? <AimyMark title="" className="nb-mark" /> : it.icon}</span>
        <span className="nb-t">
          <b>{label}</b>
          {it.hint ? <span>{it.hint}</span> : null}
        </span>
      </button>
    )
  }
  let body: React.ReactNode
  if (mode === "slash") {
    const basic = items.filter((it) => !it.ai)
    const ai = items.filter((it) => it.ai)
    body = items.length ? (
      <>
        {basic.length ? <p className="nb-cap">Blocks</p> : null}
        {basic.map(item)}
        {ai.length ? <p className="nb-cap">AiMY</p> : null}
        {ai.map(item)}
      </>
    ) : (
      <p className="nb-none">No block called “{query}”</p>
    )
  } else {
    body = (
      <>
        <p className="nb-cap">Turn into</p>
        {items.filter((it) => it.turn).map(item)}
        <div className="nb-sep" />
        {items.filter((it) => !it.turn).map(item)}
      </>
    )
  }
  return (
    <div
      className="nb-menu"
      role="listbox"
      aria-label={mode === "slash" ? "Blocks" : "Block"}
      style={style}
      onMouseDown={keep}
      data-slot="block-panel"
    >
      {body}
    </div>
  )
}

export function DocEditor({
  html,
  onChange,
  selectionActions = ["Rewrite", "Shorten", "Find a source"],
  onSelectionAction,
  onComment,
  docActions,
  onDocAction,
  readOnly,
  placeholder = "Write here, or press / for a block",
  label = "Document",
}: DocEditorProps) {
  const wrap = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const [writing, setWriting] = useState(false)
  const [sel, setSel] = useState<{ box: DOMRect; text: string } | null>(null)
  const [block, setBlock] = useState<Box | null>(null)
  const [menu, setMenu] = useState<Box | null>(null)
  const [active, setActive] = useState<Active>({})
  const [blank, setBlank] = useState(!html.trim())
  const [hover, setHover] = useState<{ left: number; top: number } | null>(null)
  const hoverEl = useRef<HTMLElement | null>(null)
  const [bm, setBm] = useState<{
    mode: "slash" | "block"
    sel: number
    query: string
    pos: React.CSSProperties
  } | null>(null)
  const bmEl = useRef<HTMLElement | null>(null)
  const [line, setLine] = useState<{ left: number; top: number; width: number } | null>(null)
  const [hint, setHint] = useState<{ left: number; top: number; font: string; lh: string } | null>(null)
  const placeHintRef = useRef<() => void>(() => {})
  const drag = useRef<{ el: HTMLElement; x: number; y: number; moved: boolean; target?: Element | null } | null>(null)
  const swallow = useRef(false)

  // The body is the browser's to edit; React sets it once, cleaned first: the html can come from
  // another person, an import or an AI draft, so nothing in it may run.
  useEffect(() => {
    if (body.current) body.current.replaceChildren(...cleanHtml(html))
    // Only the first html counts; later edits live in the DOM.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const read = useCallback(() => {
    const w = wrap.current
    const b = body.current
    const s = window.getSelection()
    if (!w || !b || !s || !s.rangeCount || !b.contains(s.anchorNode)) {
      setSel(null)
      setBlock(null)
      return
    }
    setActive(readActive())
    const wr = w.getBoundingClientRect()
    if (!s.isCollapsed && s.toString().trim()) {
      setSel({ box: s.getRangeAt(0).getBoundingClientRect(), text: s.toString() })
      setBlock(null)
      return
    }
    setSel(null)
    // The block the caret is in: the body's direct child that holds it.
    let n: Node | null = s.anchorNode
    while (n && n.parentNode !== b) n = n.parentNode
    const el = (n instanceof HTMLElement ? n : null) ?? b
    const r = el.getBoundingClientRect()
    setBlock({ left: Math.max(0, r.left - wr.left), top: r.top - wr.top })
  }, [])

  useEffect(() => {
    const onChangeSel = () => {
      if (wrap.current?.contains(document.activeElement)) read()
      placeHintRef.current()
    }
    document.addEventListener("selectionchange", onChangeSel)
    return () => document.removeEventListener("selectionchange", onChangeSel)
  }, [read])

  const changed = () => {
    const h = body.current?.innerHTML ?? ""
    setBlank(!body.current?.textContent?.trim())
    onChange?.(h)
    window.setTimeout(() => placeHintRef.current(), 0)
  }
  const format = (f: Format) => {
    body.current?.focus()
    applyFormat(f)
    changed()
    read()
  }

  // ── the blocks: what is under the pointer, the menus, the moves ──
  const blockOf = (node: Node | null) => {
    const b = body.current
    let n: Node | null = node && node.nodeType === 3 ? node.parentNode : node
    while (n && n.parentNode !== b) n = n.parentNode
    return n instanceof HTMLElement && n.parentNode === b ? n : null
  }
  const caretBlock = () => {
    const s = window.getSelection()
    return s && s.rangeCount ? blockOf(s.anchorNode) : null
  }
  const rel = (el: Element) => {
    const r = el.getBoundingClientRect()
    const wr = wrap.current?.getBoundingClientRect() ?? r
    return { r, left: r.left - wr.left, top: r.top - wr.top }
  }
  const placeHandle = (el: HTMLElement | null) => {
    hoverEl.current = el
    if (!el) return void setHover(null)
    const { r, left, top } = rel(el)
    const lh = parseFloat(getComputedStyle(el).lineHeight) || 24
    setHover({ left: left - 52, top: top + (Math.min(lh, r.height) - 24) / 2 })
  }
  const items = bm
    ? bm.mode === "slash"
      ? [...NBLOCKS, NAI].filter((it) => {
          const q = bm.query.toLowerCase()
          return !q || it.label.toLowerCase().includes(q) || it.k.includes(q)
        })
      : BLOCK_ACTS
    : []
  const openBm = (mode: "slash" | "block", el: HTMLElement) => {
    bmEl.current = el
    // Fixed to the window, as the review's menu, so a scrolling column never cuts it: under the block, or over it
    // when there is no room below.
    const r = el.getBoundingClientRect()
    const below = window.innerHeight - r.bottom - 12
    const pos =
      below >= Math.min(420, window.innerHeight * 0.6)
        ? { left: r.left, top: r.bottom + 6 }
        : { left: r.left, bottom: window.innerHeight - r.top + 6 }
    setBm({ mode, sel: 0, query: "", pos })
  }
  const placeHint = () => {
    const b = !readOnly && !bm ? caretBlock() : null
    if (!b || !isEmptyBlock(b) || !wrap.current?.contains(document.activeElement)) return setHint(null)
    const { left, top } = rel(b)
    const cs = getComputedStyle(b)
    setHint({
      left: left + parseFloat(cs.paddingLeft || "0"),
      top: top + parseFloat(cs.paddingTop || "0"),
      font: cs.font,
      lh: cs.lineHeight,
    })
  }
  useEffect(() => {
    placeHintRef.current = placeHint
  })
  const act = (it: NBlock) => {
    const s = bm
    setBm(null)
    const ed = body.current
    const b = bmEl.current
    if (!s || !ed || !b || !b.isConnected) return
    if (s.mode === "slash" && textOf(b).startsWith("/")) b.replaceChildren(br())
    if (it.ai) {
      if (isEmptyBlock(b)) return void toast("Write something first, then ask AiMY")
      const r = document.createRange()
      r.selectNodeContents(b)
      const sel = window.getSelection()
      sel?.removeAllRanges()
      sel?.addRange(r)
      return void window.setTimeout(read, 0)
    }
    if (it.tag) {
      const nb = makeBlock(it.tag, isEmptyBlock(b) ? [] : contentOf(b))
      b.replaceWith(nb)
      if (it.tag === "hr") {
        const p = makeBlock("p")
        nb.after(p)
        caretInto(p)
      } else caretInto(nb.tagName === "UL" || nb.tagName === "OL" ? nb.firstElementChild! : nb, true)
      return changed()
    }
    if (it.k === "up" && b.previousElementSibling) return void (b.previousElementSibling.before(b), changed())
    if (it.k === "down" && b.nextElementSibling) return void (b.nextElementSibling.after(b), changed())
    if (it.k === "dup") {
      b.after(b.cloneNode(true))
      changed()
      return void toast("Block duplicated")
    }
    if (it.k === "del") {
      const next = b.nextSibling
      b.remove()
      changed()
      placeHandle(null)
      toast("Block deleted", {
        onUndo: () => {
          ed.insertBefore(b, next)
          changed()
        },
      })
    }
  }

  // The handle follows the pointer over the body and its gutter; scrolling clears what floats.
  useEffect(() => {
    if (readOnly) return
    const move = (e: MouseEvent) => {
      const ed = body.current
      if (!ed || bm || drag.current) return
      if ((e.target as Element)?.closest?.(".nb-handle")) return
      const r = ed.getBoundingClientRect()
      if (e.clientX < r.left - 64 || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        return placeHandle(null)
      const probe = document.elementFromPoint(Math.max(r.left + 4, e.clientX), e.clientY)
      const b = probe && ed.contains(probe) ? blockOf(probe) : null
      if (b && b !== hoverEl.current) placeHandle(b)
    }
    const scroll = () => {
      if (drag.current) return
      placeHandle(null)
      setBm(null)
      setHint(null)
    }
    document.addEventListener("mousemove", move, { passive: true })
    document.addEventListener("scroll", scroll, true)
    return () => {
      document.removeEventListener("mousemove", move)
      document.removeEventListener("scroll", scroll, true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readOnly, bm])

  // Drag a block by its ⋮⋮: a 4px threshold, the block lifts, a line shows where it lands, the page scrolls near its
  // edges, Esc cancels. A press without a move is a click, which opens the block's menu.
  const scrollerOf = (el: Element) => {
    for (let n = el.parentElement; n; n = n.parentElement) {
      const o = getComputedStyle(n).overflowY
      if ((o === "auto" || o === "scroll") && n.scrollHeight > n.clientHeight) return n
    }
    return document.scrollingElement as HTMLElement
  }
  const gripDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || !hoverEl.current) return
    drag.current = { el: hoverEl.current, x: e.clientX, y: e.clientY, moved: false }
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // The pointer may already be gone.
    }
  }
  const gripMove = (e: React.PointerEvent) => {
    const dr = drag.current
    const ed = body.current
    if (!dr || !ed) return
    if (!dr.moved && Math.hypot(e.clientX - dr.x, e.clientY - dr.y) < 4) return
    if (!dr.moved) {
      dr.moved = true
      setBm(null)
      dr.el.classList.add("is-lifted")
      document.documentElement.classList.add("is-block-dragging")
    }
    const sc = scrollerOf(ed)
    if (e.clientY < 48) sc.scrollBy(0, -12)
    else if (e.clientY > window.innerHeight - 48) sc.scrollBy(0, 12)
    const kids = [...ed.children].filter((k) => k !== dr.el)
    dr.target =
      kids.find((k) => {
        const r = k.getBoundingClientRect()
        return e.clientY < r.top + r.height / 2
      }) ?? null
    let y: number
    if (dr.target) {
      const tr = dr.target.getBoundingClientRect()
      const prev = dr.target.previousElementSibling
      y = prev && prev !== dr.el ? (prev.getBoundingClientRect().bottom + tr.top) / 2 : tr.top - 4
    } else {
      const last = kids[kids.length - 1]
      y = last ? last.getBoundingClientRect().bottom + 4 : ed.getBoundingClientRect().top
    }
    const er = ed.getBoundingClientRect()
    const wr = wrap.current!.getBoundingClientRect()
    setLine({
      left: er.left - wr.left + parseFloat(getComputedStyle(ed).paddingLeft || "0"),
      top: y - wr.top - 1,
      width: Math.min(er.width, 760),
    })
  }
  const endDrag = (commit: boolean) => {
    const dr = drag.current
    if (!dr) return false
    drag.current = null
    setLine(null)
    document.documentElement.classList.remove("is-block-dragging")
    dr.el.classList.remove("is-lifted")
    const ed = body.current
    if (!commit || !dr.moved || !ed || dr.target === undefined) return dr.moved
    if (dr.target === dr.el || dr.target === dr.el.nextElementSibling) return true
    if (dr.target) dr.target.before(dr.el)
    else ed.append(dr.el)
    changed()
    placeHandle(dr.el)
    return true
  }
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (drag.current && e.key === "Escape") endDrag(false)
    }
    document.addEventListener("keydown", esc, true)
    return () => document.removeEventListener("keydown", esc, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // The selection menu: under the words, inside the page, above them when there is no room below.
  const place = (el: HTMLDivElement | null) => {
    const w = wrap.current
    if (!el || !w || !sel) return
    const wr = w.getBoundingClientRect()
    const left = Math.max(8, Math.min(wr.width - el.offsetWidth - 8, sel.box.left - wr.left))
    const below = sel.box.bottom - wr.top + 8
    const room = window.innerHeight - sel.box.bottom
    el.style.left = `${left}px`
    el.style.top = `${room < el.offsetHeight + 24 ? sel.box.top - wr.top - el.offsetHeight - 8 : below}px`
  }

  return (
    <div
      ref={wrap}
      className="relative"
      onFocus={() => !readOnly && setWriting(true)}
      onBlur={(e) => {
        if (!wrap.current?.contains(e.relatedTarget as Node)) {
          setWriting(false)
          setSel(null)
          setBlock(null)
          setMenu(null)
        }
      }}
      data-slot="doc-editor"
    >
      <div
        ref={body}
        className={cn("doc-body", writing && "is-writing", readOnly && "is-reading", blank && "is-blank")}
        contentEditable={!readOnly}
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        aria-readonly={readOnly || undefined}
        data-placeholder={placeholder}
        tabIndex={0}
        onInput={() => {
          changed()
          if (bm?.mode === "slash" && bmEl.current) {
            const t = textOf(bmEl.current)
            if (!t.startsWith("/")) setBm(null)
            else setBm({ ...bm, query: t.slice(1), sel: 0 })
          }
        }}
        onMouseUp={() => window.setTimeout(read, 10)}
        onKeyUp={read}
        onKeyDown={(e) => {
          if (bm) {
            const n = items.length
            if (e.key === "ArrowDown" && n) return void (e.preventDefault(), setBm({ ...bm, sel: (bm.sel + 1) % n }))
            if (e.key === "ArrowUp" && n) return void (e.preventDefault(), setBm({ ...bm, sel: (bm.sel - 1 + n) % n }))
            if (e.key === "Enter") {
              e.preventDefault()
              return void (n ? act(items[bm.sel]!) : setBm(null))
            }
            if (e.key === "Escape") return void (e.preventDefault(), setBm(null))
          }
          if (e.key === "Escape") {
            if (menu) setMenu(null)
            else if (sel) setSel(null)
            else e.currentTarget.blur()
            return
          }
          // "/" on an empty line opens the block menu; what follows it filters the menu.
          if (e.key === "/" && !e.ctrlKey && !e.metaKey) {
            const b = caretBlock()
            if (b && isEmptyBlock(b)) window.setTimeout(() => openBm("slash", b), 0)
          }
        }}
      />
      {!readOnly && sel ? (
        <div
          key={`${sel.box.left}-${sel.box.top}`}
          ref={place}
          className="absolute z-[5] max-w-[calc(100%-1rem)]"
          style={{ left: -9999, top: 0 }}
        >
          <SelectionMenu
            className="is-static is-entering"
            active={active}
            onFormat={format}
            actions={onSelectionAction ? selectionActions : []}
            onAction={(a) => {
              onSelectionAction?.(a, sel.text)
              setSel(null)
            }}
            onComment={
              onComment
                ? () => {
                    onComment(sel.text)
                    setSel(null)
                  }
                : undefined
            }
          />
        </div>
      ) : null}
      {!readOnly && writing && block && !sel ? (
        <WritingToolbar
          active={active}
          onFormat={format}
          onUndo={() => {
            document.execCommand("undo")
            changed()
          }}
          onRedo={() => {
            document.execCommand("redo")
            changed()
          }}
          onAdd={() => {
            const b = caretBlock()
            const ed = body.current
            if (!b || !ed) return
            const p = makeBlock("p")
            b.after(p)
            caretInto(p)
            changed()
            openBm("slash", p)
          }}
          ai={docActions?.length && onDocAction ? <AiMenu items={docActions} onPick={onDocAction} /> : undefined}
          style={{ left: block.left, top: Math.max(0, block.top - 48) }}
        />
      ) : null}
      {!readOnly && hover ? (
        <div className="nb-handle" style={{ left: hover.left, top: hover.top }} onMouseDown={keep}>
          <button
            type="button"
            className="nb-add"
            aria-label="Add a block below"
            title="Add a block below"
            onClick={() => {
              const b = hoverEl.current
              if (!b) return
              const p = makeBlock("p")
              b.after(p)
              caretInto(p)
              changed()
              openBm("slash", p)
            }}
          >
            <Plus aria-hidden="true" />
          </button>
          <button
            type="button"
            className="nb-grip"
            aria-label="Block menu"
            title="Drag to move, or click for the block's menu"
            onPointerDown={gripDown}
            onPointerMove={gripMove}
            onPointerUp={() => {
              swallow.current = endDrag(true) === true
            }}
            onPointerCancel={() => endDrag(false)}
            onClick={() => {
              if (swallow.current) return void (swallow.current = false)
              if (bm && bmEl.current === hoverEl.current) setBm(null)
              else if (hoverEl.current) openBm("block", hoverEl.current)
            }}
          >
            <GripVertical aria-hidden="true" />
          </button>
        </div>
      ) : null}
      {!readOnly && bm ? (
        <BlockPanel
          mode={bm.mode}
          items={items}
          sel={bm.sel}
          query={bm.query}
          onHover={(i) => setBm({ ...bm, sel: i })}
          onPick={act}
          style={bm.pos}
        />
      ) : null}
      {line ? <div className="nb-drop" style={{ left: line.left, top: line.top, width: line.width }} /> : null}
      {hint ? (
        <div
          className="nb-hint"
          style={{ left: hint.left, top: hint.top, font: hint.font, lineHeight: hint.lh }}
          aria-hidden="true"
        >
          Write, or type / for blocks and AiMY
        </div>
      ) : null}
      {!readOnly && menu ? (
        <BlockMenu
          style={{ left: menu.left, top: menu.top }}
          onClose={() => {
            setMenu(null)
            body.current?.focus()
          }}
          onPick={(f) => {
            setMenu(null)
            format(f)
          }}
        />
      ) : null}
    </div>
  )
}
