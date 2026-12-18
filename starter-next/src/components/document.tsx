// From AiMY UI (@aimy/document). To update: npx shadcn@latest add @aimy/document --overwrite
"use client"

import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  Flag,
  Link2,
  Link2Off,
  Columns2,
  Eye,
  EyeOff,
  Scale,
  RefreshCw,
  Send,
  Upload,
  X,
} from "lucide-react"
import * as Primitive from "@/lib/popover-primitive"
import { useId, useState } from "react"
import { AimyMark } from "@/components/aimy-mark"
import { Avatar } from "@/components/avatar"
import { Button } from "@/components/button"
import { Input } from "@/components/input"
import { Textarea } from "@/components/textarea"
import { VersionList, type Version } from "@/components/version-list"
import { cn } from "@/lib/utils"

// Knowledge's document page (console.html ?doc=, renderDoc in knowledge.js
// 7253-7570): the paper on the left and the details beside it. The bar on
// top goes back to where you came from, says whether your changes are saved,
// and shows or hides the details. The head says what state the document is
// in (a notice for archived, replaced and out of date), who owns it, where
// it came from and its versions, then the title, then the body (DocEditor),
// AiMY's proposal (Suggestion) and the comments. The details are blocks you
// fold, AiMY's notes on it, and Report a problem, Archive and Delete at the
// foot. Below 1100px of its own width the details go under the paper.
//
//   <DocPage back={{ label: "All documents", onClick: close }} end={<SaveState state="saved" savedAt="09:12" />}
//     rail={<DocRail>…</DocRail>}>
//     <DocHead byline={<DocByline status={…} owner={…} source={…} versions={<DocVersions … />} />} />
//     <DocTitle>Refund policy</DocTitle>
//     <DocEditor … />
//   </DocPage>

type DocPageProps = {
  back: { label: string; onClick: () => void }
  /** On the right of the bar: SaveState, Publish. */
  end?: React.ReactNode
  /** The details beside the paper (DocRail). */
  rail?: React.ReactNode
  className?: string
  children: React.ReactNode
}

export function DocPage({ back, end, rail, className, children }: DocPageProps) {
  const [open, setOpen] = useState(true)
  return (
    <div className="doc-wrap" data-slot="doc-page">
      <div className={cn("doc-page", !open && "rail-closed", className)}>
        <div className="doc-topbar">
          <button type="button" className="doc-back" onClick={back.onClick}>
            <ArrowLeft aria-hidden="true" />
            {back.label}
          </button>
          <span className="doc-top-end">
            {end}
            {rail ? (
              <button
                type="button"
                className="doc-rail-toggle"
                aria-label={open ? "Hide details" : "Show details"}
                title={open ? "Hide details" : "Show details"}
                aria-expanded={open}
                onClick={() => setOpen((o) => !o)}
              >
                {open ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}
              </button>
            ) : null}
          </span>
        </div>
        <div className="doc-canvas">
          <article className="doc-paper">{children}</article>
        </div>
        {rail}
      </div>
    </div>
  )
}

type SaveStateProps = {
  state: "saved" | "unsaved"
  /** When it was saved: "09:12". Leave out for "Saved just now". */
  savedAt?: string
  onSave?: () => void
  onDiscard?: () => void
  /** A draft: Publish, or why it can't be yet ("Add some content first"). */
  publish?: { onPublish: () => void; blockedBy?: string }
}

/** Saved, or what to do about changes that aren't. */
export function SaveState({ state, savedAt, onSave, onDiscard, publish }: SaveStateProps) {
  return (
    <>
      {state === "saved" ? (
        <span className="doc-saved">
          <Check aria-hidden="true" />
          {savedAt ? `Saved · ${savedAt}` : "Saved just now"}
        </span>
      ) : (
        <>
          <span className="doc-unsaved" role="status">
            <AlertTriangle aria-hidden="true" />
            Unsaved changes
          </span>
          {onDiscard ? (
            <Button size="sm" variant="ghost" onClick={onDiscard}>
              Discard changes
            </Button>
          ) : null}
          {onSave ? (
            <Button size="sm" variant="brand" onClick={onSave}>
              Save changes
            </Button>
          ) : null}
        </>
      )}
      {publish ? (
        <Button
          size="sm"
          variant="brand"
          disabled={!!publish.blockedBy}
          title={publish.blockedBy}
          onClick={publish.onPublish}
        >
          {publish.blockedBy ?? "Publish"}
        </Button>
      ) : null}
    </>
  )
}

/** An action in the bar's right pill: Share, Comments (with how many are open), Turn it down, Approve and publish. */
export function DocBarAction({
  label,
  icon,
  count,
  countLabel,
  iconOnly,
  tone,
  onClick,
}: {
  label: string
  icon?: React.ReactNode
  /** A count beside the icon: open comments. */
  count?: number
  /** What the count means, read aloud: "1 open". */
  countLabel?: string
  /** Only the icon shows; the label is still its name. */
  iconOnly?: boolean
  tone?: "brand"
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      className={cn("doc-bar-act", iconOnly && "is-icon", tone && `is-${tone}`)}
      title={iconOnly ? label : undefined}
      onClick={onClick}
    >
      {icon}
      <span className={iconOnly ? "sr-only" : undefined}>{label}</span>
      {count != null ? (
        <span className="doc-bar-n" aria-label={countLabel}>
          {count}
        </span>
      ) : null}
    </button>
  )
}

/** The record under the body: facts the document applies to, a name and a value per row. */
export function DocRecord({ rows }: { rows: { label: string; value: React.ReactNode }[] }) {
  return (
    <section className="dv-record" aria-label="Record">
      {rows.map((r) => (
        <div key={r.label} className="rec-row">
          <span className="rec-lead">{r.label}</span>
          <span className="rec-val">{r.value}</span>
        </div>
      ))}
    </section>
  )
}

/** The body read, not edited: a document under review, where changes waiting are marked (DocEdited). */
export function DocBody({ label = "The document", children }: { label?: string; children: React.ReactNode }) {
  return (
    <div className="doc-body is-reading" data-slot="doc-body" role="document" aria-label={label}>
      {children}
    </div>
  )
}

/** A block someone changed, waiting for review (the review's .ed): a bar at its left and an "Edited" chip under it,
    which opens the change side by side, what is live now against what it would say. Mark the added words with <ins>. */
export function DocEdited({
  before,
  after,
  kind = "mod",
  label = "Edited",
  children,
}: {
  /** What is live now. */
  before: React.ReactNode
  /** What it would say with the change. */
  after: React.ReactNode
  /** mod: changed (the brand); add: new (ok); del: removed (err). */
  kind?: "mod" | "add" | "del"
  label?: string
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className={cn("ed", `is-${kind}`, open && "is-open")}>
      <div className="ed-fold">{children}</div>
      <button
        type="button"
        className="ed-tog"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="ed-tog-l">{label}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      <div className="ed-open" id={id}>
        <div className="gd is-split">
          <div className="gd-row gd-cols">
            <div className="gd-col-h">Live now</div>
            <div className="gd-col-h">With the change</div>
          </div>
          <div className="gd-row">
            <div className="gd-cell is-del">
              <span className="gd-sign" aria-hidden="true">
                −
              </span>
              <span className="gd-txt">{before}</span>
            </div>
            <div className="gd-cell is-add">
              <span className="gd-sign" aria-hidden="true">
                +
              </span>
              <span className="gd-txt">{after}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/** The notice, the byline and a note, over the title. */
export function DocHead({
  notice,
  byline,
  note,
}: {
  notice?: React.ReactNode
  byline?: React.ReactNode
  note?: React.ReactNode
}) {
  return (
    <header className="doc-head">
      {notice}
      {byline}
      {note ? <p className="doc-note">{note}</p> : null}
    </header>
  )
}

const NOTICE = {
  archived: {
    cls: "is-expired",
    Icon: Archive,
    word: "Archived.",
    say: "Kept whole and restorable. Not used in answers.",
  },
  replaced: {
    cls: "is-superseded",
    Icon: ArrowRight,
    word: "Replaced.",
    say: "A newer document replaced it. Not used in answers.",
  },
  outdated: { cls: "is-outdated", Icon: RefreshCw, word: "Out of date.", say: "" },
  /** An edit waiting for review: who changed what, then how to ask for a change. */
  review: { cls: "is-review", Icon: Scale, word: "", say: "" },
} as const

/** What state the document is in, and the way out of it. Never a silent redirect. */
export function DocNotice({
  kind,
  children,
  link,
  compare,
  waiting,
}: {
  kind: keyof typeof NOTICE
  /** The sentence after the word; each kind has its own by default ("out of date" needs one). */
  children?: React.ReactNode
  link?: { label: string; onClick: () => void }
  /** The review notice's end: Compare, and how long it has waited. */
  compare?: () => void
  waiting?: string
}) {
  const n = NOTICE[kind]
  return (
    <div className={cn("dv-notice", n.cls)} role="status">
      <n.Icon aria-hidden="true" />
      <span className="dv-notice-text">
        {n.word ? <strong>{n.word}</strong> : null}
        {n.word ? " " : null}
        {children ?? n.say}
      </span>
      {compare || waiting ? (
        <span className="rv-info-end">
          {compare ? (
            <button type="button" className="rv-compare" onClick={compare}>
              <Columns2 aria-hidden="true" />
              Compare
            </button>
          ) : null}
          {waiting ? <span className="rv-wait">{waiting}</span> : null}
        </span>
      ) : null}
      {link ? (
        <button type="button" className="dv-notice-link" onClick={link.onClick}>
          {link.label}
          <ArrowRight className="size-3" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  )
}

type DocBylineProps = {
  /** The trust state (TrustState), unless the notice already says it. */
  status?: React.ReactNode
  type?: { icon?: React.ReactNode; label: string }
  /** Who owns it; without a name it says "Nobody owns it". */
  owner?: { name?: string; onClick?: () => void }
  /** Where it came from: a link to the original, or written here. */
  source?: { label: string; href?: string } | "here"
  collection?: { name: string; onClick?: () => void }
  /** DocVersions. */
  versions?: React.ReactNode
}

const Ent = ({ onClick, children }: { onClick?: () => void; children: React.ReactNode }) =>
  onClick ? (
    <button type="button" className="doc-by-ent" onClick={onClick}>
      {children}
    </button>
  ) : (
    <span>{children}</span>
  )

/** Knowledge's byline, in the review's order: state, kind, owner, versions, source, collection. */
export function DocByline({ status, type, owner, source, collection, versions }: DocBylineProps) {
  return (
    <p className="doc-byline">
      {status}
      {type ? (
        <span className="doc-by-kind">
          {type.icon ?? <FileText aria-hidden="true" />}
          {type.label}
        </span>
      ) : null}
      {owner ? (
        owner.name ? (
          <span>
            Owned by <Ent onClick={owner.onClick}>{owner.name}</Ent>
          </span>
        ) : (
          <Ent onClick={owner.onClick}>Nobody owns it</Ent>
        )
      ) : null}
      {versions}
      {source === "here" ? (
        <span>Written here</span>
      ) : source ? (
        source.href ? (
          <a
            className="doc-by-ent doc-by-out"
            href={source.href}
            target="_blank"
            rel="noreferrer"
            title={`Opens ${source.label} in a new tab`}
          >
            Came from {source.label}
            <ExternalLink aria-hidden="true" />
          </a>
        ) : (
          <span>Came from {source.label}</span>
        )
      ) : null}
      {collection ? (
        <span>
          In <Ent onClick={collection.onClick}>{collection.name}</Ent>
        </span>
      ) : null}
    </p>
  )
}

/** The byline's versions: when it was updated and how many versions, opening the list. */
export function DocVersions({
  updated,
  versions,
  reading,
  onOpen,
}: {
  updated: string
  versions: Version[]
  /** The version being read, if not the current one. */
  reading?: string
  onOpen: (v: Version) => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <Primitive.Root open={open} onOpenChange={setOpen}>
      <Primitive.Trigger className="doc-versions-btn">
        <span className="doc-by-vd">Updated {updated}</span>
        <span className="doc-by-vn">
          {versions.length} {versions.length === 1 ? "version" : "versions"}
        </span>
        <ChevronDown aria-hidden="true" />
      </Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content
          align="start"
          sideOffset={4}
          collisionPadding={12}
          className="t-dropdown doc-versions-panel z-(--z-popover)"
          aria-label="Versions"
        >
          <VersionList
            versions={versions}
            selected={reading}
            onPick={(v) => {
              setOpen(false)
              onOpen(v)
            }}
          />
          <p className="ver-hint">Open a version to read it. Only the current one can be edited.</p>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}

/** Reading an old version: say so, and the ways back. */
export function VersionPreview({
  n,
  date,
  onRestore,
  onBack,
}: {
  n: number
  date: string
  onRestore?: () => void
  onBack: () => void
}) {
  return (
    <div className="ver-preview" role="status">
      <Clock aria-hidden="true" />
      <span>
        Reading <b>v{n}</b> from {date}. You cannot edit history.
      </span>
      <span className="ver-preview-end">
        {onRestore ? (
          <Button size="sm" variant="ghost" onClick={onRestore}>
            Restore this version
          </Button>
        ) : null}
        <Button size="sm" variant="brand" onClick={onBack}>
          Back to the current one
        </Button>
      </span>
    </div>
  )
}

/** The title. Editable when `onChange` is given; Enter commits. */
export function DocTitle({ children, onChange }: { children: string; onChange?: (title: string) => void }) {
  if (!onChange) return <h1 className="doc-title">{children}</h1>
  return (
    <h1
      className="doc-title"
      contentEditable
      suppressContentEditableWarning
      spellCheck
      aria-label="Title"
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault()
          e.currentTarget.blur()
        }
      }}
      onBlur={(e) => {
        const t = e.currentTarget.textContent?.trim() ?? ""
        if (t && t !== children) onChange(t)
        else e.currentTarget.textContent = children
      }}
    >
      {children}
    </h1>
  )
}

/** A blank document: the ways to start. */
export function DocStart({
  draft,
  onDraft,
  onFile,
  onConnect,
  fine = "Or drop a file on the page: Word, PDF, text.",
}: {
  /** "Draft with AiMY" as a menu of what AiMY can write (an AiMenu with trigger="start"). */
  draft?: React.ReactNode
  /** Or "Draft with AiMY" as one action. */
  onDraft?: () => void
  onFile?: () => void
  onConnect?: () => void
  fine?: string
}) {
  return (
    <>
      <div className="doc-start">
        {draft}
        {!draft && onDraft ? (
          <button type="button" className="doc-ai" onClick={onDraft}>
            <AimyMark title="" />
            Draft with AiMY
          </button>
        ) : null}
        {onFile ? (
          <button type="button" className="doc-start-act" onClick={onFile}>
            <Upload aria-hidden="true" />
            Start from a file
          </button>
        ) : null}
        {onConnect ? (
          <button type="button" className="doc-start-act" onClick={onConnect}>
            <Link2 aria-hidden="true" />
            Connect it to documents
          </button>
        ) : null}
      </div>
      {fine ? <p className="doc-start-fine">{fine}</p> : null}
    </>
  )
}

/* ── Comments ─────────────────────────────────────────────────────────── */
export type DocComment = {
  id: string
  author: string
  time: string
  text: string
  /** The words of the document it is about, quoted over it. */
  quote?: string
  problem?: boolean
  done?: boolean
  replies?: DocComment[]
}

/** A comment's words, with each @mention in the link ink. */
function CommentText({ text }: { text: string }) {
  const parts = text.split(/(@[A-Z][\w.]*(?: [A-Z][\w.]*)?)/)
  return (
    <div className="comment-text">
      {parts.map((p, i) =>
        p.startsWith("@") ? (
          <span key={i} className="cm-at">
            {p}
          </span>
        ) : (
          p
        )
      )}
    </div>
  )
}

/** The comments under the document; a reported problem is marked and can be resolved. */
export function DocComments({
  comments,
  onAdd,
  onResolve,
  onReply,
}: {
  comments: DocComment[]
  onAdd: (text: string) => void
  onResolve?: (id: string) => void
  /** Reply to a comment: shows Reply under it. */
  onReply?: (id: string) => void
}) {
  const [draft, setDraft] = useState("")
  const send = () => {
    const t = draft.trim()
    if (!t) return
    onAdd(t)
    setDraft("")
  }
  return (
    <section className="doc-comments" aria-label="Comments">
      <h2 className="doc-comments-head">
        {comments.length ? `${comments.length} ${comments.length === 1 ? "comment" : "comments"}` : "No comments yet"}
      </h2>
      {comments.length ? (
        <ul className="doc-comment-list">
          {comments.map((c) => (
            <li key={c.id} className={cn("comment", c.problem && "is-problem", c.done && "is-done")}>
              <Avatar name={c.author} size="xs" />
              <div className="comment-body">
                {c.problem ? (
                  <span className="comment-flag">
                    {c.done ? <Check aria-hidden="true" /> : <Flag aria-hidden="true" />}
                    {c.done ? "Resolved" : "Reported a problem"}
                  </span>
                ) : null}
                <span className="comment-head">
                  <span className="comment-author">{c.author}</span>
                  <span className="comment-time">{c.time}</span>
                </span>
                {c.quote ? <blockquote className="cm-quote">“{c.quote}”</blockquote> : null}
                <CommentText text={c.text} />
                {c.replies?.map((r) => (
                  <div key={r.id} className="cm-reply">
                    <Avatar name={r.author} size="xs" />
                    <div className="comment-body">
                      <span className="comment-head">
                        <span className="comment-author">{r.author}</span>
                        <span className="comment-time">{r.time}</span>
                      </span>
                      <CommentText text={r.text} />
                    </div>
                  </div>
                ))}
                {(onReply || onResolve) && !c.done ? (
                  <div className="cm-acts">
                    {onReply ? (
                      <button type="button" className="cm-act" onClick={() => onReply(c.id)}>
                        Reply
                      </button>
                    ) : null}
                    {onResolve ? (
                      <button type="button" className="cm-act" onClick={() => onResolve(c.id)}>
                        Resolve
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="comment-empty">Comments are for the people who keep this document right.</p>
      )}
      <form
        className="comment-compose"
        onSubmit={(e) => {
          e.preventDefault()
          send()
        }}
      >
        <Input
          aria-label="Add a comment"
          placeholder="Add a comment, or @ someone"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" className="comment-send" aria-label="Send the comment">
          <Send aria-hidden="true" />
        </button>
      </form>
    </section>
  )
}

/* ── The rail ─────────────────────────────────────────────────────────── */
/** The details beside the paper. */
export function DocRail({
  label = "Details",
  children,
  foot,
}: {
  label?: string
  children: React.ReactNode
  foot?: React.ReactNode
}) {
  return (
    <aside className="doc-rail" aria-label={label}>
      {children}
      {foot}
    </aside>
  )
}

/** A block of the rail you fold: "What it is", "What it connects to", "Where it came from". */
export function RailBlock({
  title,
  count,
  defaultOpen = true,
  children,
}: {
  title: string
  count?: number
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  return (
    <details className="rail-block" open={defaultOpen}>
      <summary>
        <ChevronRight className="rail-block-chev" aria-hidden="true" />
        <span className="rail-block-title">{title}</span>
        {count != null ? <span className="rail-block-n">{count}</span> : null}
      </summary>
      <div className="rail-block-body">{children}</div>
    </details>
  )
}

/** A rail action: an outlined 28px button, or a link out; "brand" is the one to press, "aimy" is AiMY's (its mark). */
export function RailAction({
  icon,
  href,
  onClick,
  tone,
  children,
}: {
  icon?: React.ReactNode
  href?: string
  onClick?: () => void
  tone?: "brand" | "aimy"
  children: React.ReactNode
}) {
  const mark = tone === "aimy" ? <AimyMark title="" className="rail-act-mark" /> : icon
  const cls = cn("rail-act-btn", tone && `is-${tone}`)
  return href ? (
    <a className={cls} href={href} target="_blank" rel="noreferrer" onClick={onClick}>
      {mark}
      {children}
    </a>
  ) : (
    <button type="button" className={cls} onClick={onClick}>
      {mark}
      {children}
    </button>
  )
}

/** The rail's actions, one under the other. */
export function RailActions({ children }: { children: React.ReactNode }) {
  return <div className="rail-act">{children}</div>
}

/** "What it is": the status with why it is so, then a property per row, each opening its choices. */
export function RailProps({ status, children }: { status?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="props">
      {status ? <div className="prop-status">{status}</div> : null}
      {children ? <div className="prop-rows">{children}</div> : null}
    </div>
  )
}

/** A property: its name, its value and a chevron; why it is so on a line under it (the status). */
export function RailProp({
  label,
  value,
  why,
  onClick,
}: {
  label: string
  value: React.ReactNode
  why?: React.ReactNode
  onClick?: () => void
}) {
  return (
    <>
      <button type="button" className="prop-btn" onClick={onClick}>
        <span className="prop-lead">{label}</span>
        <span className="prop-value">{value}</span>
        <ChevronDown aria-hidden="true" className="prop-chev" />
      </button>
      {why ? <span className="prop-why">{why}</span> : null}
    </>
  )
}

/** A property of words you add and remove: tags, services. Empty, the field sits beside the name. */
export function RailTags({
  label,
  tags,
  onRemove,
  onAdd,
  placeholder = "add…",
}: {
  label: string
  tags: string[]
  onRemove?: (tag: string) => void
  onAdd?: (tag: string) => void
  placeholder?: string
}) {
  const [draft, setDraft] = useState("")
  return (
    <div className="prop-row">
      <span className="prop-lead">{label}</span>
      <div className={cn("tag-input", !tags.length && "is-empty")}>
        {tags.map((t) => (
          <span key={t} className="tag-token">
            {t}
            {onRemove ? (
              <button type="button" aria-label={`Remove ${t}`} onClick={() => onRemove(t)}>
                ×
              </button>
            ) : null}
          </span>
        ))}
        {onAdd ? (
          <input
            value={draft}
            aria-label={`Add to ${label.toLowerCase()}`}
            placeholder={placeholder}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === ",") && draft.trim()) {
                e.preventDefault()
                onAdd(draft.trim())
                setDraft("")
              }
            }}
          />
        ) : null}
      </div>
    </div>
  )
}

export type RailLink = { id: string; label: string; by: string; onOpen?: () => void; onUnlink?: () => void }

/** "What it connects to": what it disagrees with, relates to, answers, replaces; each opens, each can be unlinked. */
export function RailLinks({ groups }: { groups: { phrase: string; links: RailLink[] }[] }) {
  return (
    <>
      {groups.map((g) => (
        <div key={g.phrase} className="rail-conn">
          <span className="rail-conn-phrase">{g.phrase}</span>
          {g.links.map((l) => (
            <div key={l.id} className="rail-conn-row">
              <button type="button" className="rail-conn-item" onClick={l.onOpen}>
                <span className="rail-conn-label">{l.label}</span>
                <span className="rail-conn-by">{l.by}</span>
              </button>
              {l.onUnlink ? (
                <button
                  type="button"
                  className="rail-conn-drop"
                  aria-label={`Unlink ${l.label}`}
                  title="Unlink"
                  onClick={l.onUnlink}
                >
                  <Link2Off aria-hidden="true" />
                </button>
              ) : null}
            </div>
          ))}
        </div>
      ))}
    </>
  )
}

/** "Where it came from": the lead fact and how long ago, then the history, a line in the error ink when it went wrong. */
export function RailFacts({
  lead,
  lines,
  children,
}: {
  lead: { text: string; ago?: string }
  lines?: { text: string; tone?: "err" }[]
  children?: React.ReactNode
}) {
  return (
    <div className="rail-facts">
      <p className="rail-lead-fact">
        {lead.text}
        {lead.ago ? <span className="rail-lead-ago">{lead.ago}</span> : null}
      </p>
      {lines?.map((l) => (
        <p key={l.text} className={cn(l.tone === "err" && "is-overdue")}>
          {l.text}
        </p>
      ))}
      {children}
    </div>
  )
}

/** "AiMY noticed": up to two things about this document, each with its next step. */
export function DocInsights({
  items,
}: {
  items: { id: string; text: React.ReactNode; action: { label: string; onClick: () => void } }[]
}) {
  if (!items.length) return null
  return (
    <div className="ins-band">
      <p className="ins-rail-lead">
        <AimyMark title="" />
        <span>AiMY noticed</span>
      </p>
      {items.slice(0, 2).map((i) => (
        <div key={i.id} className="ins-row">
          <p className="ins-row-text">{i.text}</p>
          <button type="button" className="ins-row-act" onClick={i.action.onClick}>
            {i.action.label}
          </button>
        </div>
      ))}
    </div>
  )
}

/** The rail's foot: Report a problem (inline, not a modal), Archive or Restore, Delete. */
export function DocRailFoot({
  onReport,
  archived,
  onArchive,
  onRestore,
  onDelete,
}: {
  /** Called with what is wrong. Leave out on a draft. */
  onReport?: (what: string) => void
  archived?: boolean
  /** Hand these to a typed confirmation (ChangeReview with `word`). */
  onArchive?: () => void
  onRestore?: () => void
  onDelete?: () => void
}) {
  const [reporting, setReporting] = useState(false)
  const [what, setWhat] = useState("")
  return (
    <div className="doc-rail-foot">
      {reporting ? (
        <form
          className="doc-report"
          onSubmit={(e) => {
            e.preventDefault()
            if (!what.trim()) return
            onReport?.(what.trim())
            setWhat("")
            setReporting(false)
          }}
        >
          <Textarea
            aria-label="What is wrong with it?"
            placeholder="What is wrong with it?"
            value={what}
            autoFocus
            onChange={(e) => setWhat(e.target.value)}
          />
          <span className="doc-report-acts">
            <Button size="sm" variant="brand" type="submit" disabled={!what.trim()}>
              Send the report
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setReporting(false)}>
              Cancel
            </Button>
          </span>
        </form>
      ) : (
        <>
          {onReport ? (
            <button type="button" className="cite-action" onClick={() => setReporting(true)}>
              <Flag aria-hidden="true" />
              Report a problem
            </button>
          ) : null}
          {archived ? (
            onRestore ? (
              <button type="button" className="cite-action" onClick={onRestore}>
                <Archive aria-hidden="true" />
                Restore
              </button>
            ) : null
          ) : onArchive ? (
            <button type="button" className="cite-action" onClick={onArchive}>
              <Archive aria-hidden="true" />
              Archive
            </button>
          ) : null}
          {archived && onDelete ? (
            <button type="button" className="cite-action is-danger" onClick={onDelete}>
              <X aria-hidden="true" />
              Delete
            </button>
          ) : null}
        </>
      )}
    </div>
  )
}
