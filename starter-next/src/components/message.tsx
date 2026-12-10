// From AiMY UI (@aimy/message). To update: npx shadcn@latest add @aimy/message --overwrite
"use client"

import { Ban, CircleAlert, Scissors } from "lucide-react"
import { Avatar } from "@/components/avatar"
import { ThinkingIndicator } from "@/components/thinking"
import type { Person, Speaker, TurnStatus } from "@/lib/ai-types"
import { cn } from "@/lib/utils"

// One turn in a conversation, in Sales' shape (Nour, 28 Oct, and again
// 11 Nov) with the Knowledge gate's see-through ground for AiMY: 16px text,
// 12px corners with the square one on the speaker's side. Your turn is a
// bubble up to 540px on the accent's dim ground beside your 28px round face.
// The bubble's surfaces live in ai.css (.aimy-msg-bubble), so each theme
// carries the products' own values.
//
// AiMY's turn has no mark and takes 95% of the thread (Nour, 11 Nov; Sales
// ead3a9e, Knowledge d3e44a2): the thread is AiMY's, so the mark said nothing
// the canvas does not, and the answer gets the room back. It starts on the
// thread's left edge, square corner top left.
//
// While AiMY is thinking the bubble is not drawn yet: the think-mark stands
// where the answer will be (both products). When the answer lands the
// bubble's ground and edge fade in. A stopped answer keeps what was written
// and says Stopped under it (Knowledge's .msg-stopped).
//
//   <Message speaker="user" author={me}>Who is due today?</Message>
//
// In a thread of people, only the signed-in person's turns sit on the end
// side; everyone else's take side="start": their face and name on the start
// side, a plain raised bubble (Origin's team thread, 10 Dec 2026).
//
//   <Message speaker="user" author={sofia} side="start">The client signed.</Message>
//   <Message speaker="aimy" status="streaming"><StreamingText text={t} streaming /></Message>
//
// Anything after the bubble (ResponseActions, follow-up Suggestions) goes in
// `after`, which starts where AiMY's bubble starts. Anything AiMY shows before
// its words (its plan, its steps, its reasoning summary) goes in `before`,
// above the bubble; it shows while AiMY thinks too, so the person sees the
// work start. A turn cut off by a length limit keeps what was written and
// says so; a refusal says so plainly, in the ink of a note, not an error.
//
//   <Message speaker="aimy" status={endedAs(reason).status} note={endedAs(reason).note}
//     before={<><AgentPlan items={plan} /><Reasoning text={summary} streaming={busy} /></>}>…</Message>

type MessageProps = {
  speaker: Speaker
  status?: TurnStatus
  /** The person who asked (user turns). */
  author?: Person
  /** A person's turn: "end" for the signed-in person (default), "start" for anyone else in a thread of people, with their name. */
  side?: "start" | "end"
  /** What the think-mark says while AiMY works. */
  thinkingLabel?: string | string[]
  /** Above AiMY's words: its plan, steps or reasoning summary. */
  before?: React.ReactNode
  /** The line under a cut, refused or failed turn, in place of the default. */
  note?: string
  /** Under the bubble: actions, follow-ups, sources. */
  after?: React.ReactNode
  className?: string
  children?: React.ReactNode
}

export function Message({
  speaker,
  status = "done",
  author,
  side = "end",
  thinkingLabel,
  before,
  note,
  after,
  className,
  children,
}: MessageProps) {
  const aimy = speaker === "aimy"
  const thinking = aimy && status === "thinking"
  const other = !aimy && side === "start"
  return (
    <div
      data-slot="message"
      data-speaker={speaker}
      data-status={status}
      data-side={aimy ? undefined : side}
      // While words stream in, screen readers wait and read the answer once it is whole, never word by word.
      aria-busy={(aimy && (status === "streaming" || status === "thinking")) || undefined}
      className={cn("flex flex-col gap-1.5 px-1", !aimy && !other && "items-end", className)}
    >
      {before && aimy ? <div className="flex w-full flex-col gap-2 pb-1">{before}</div> : null}
      <div className={cn("flex w-full items-start gap-3", !aimy && !other && "flex-row-reverse")}>
        {aimy ? null : (
          <span className="mt-0.5 shrink-0">
            <Avatar name={author?.name ?? "You"} src={author?.src} size="sm" className="rounded-full" />
          </span>
        )}
        {thinking ? (
          <ThinkingIndicator label={thinkingLabel} />
        ) : (
          <div
            data-slot="message-bubble"
            className={cn(
              "aimy-msg-bubble min-w-0",
              aimy ? "is-aimy flex-[0_1_95%]" : other ? "is-other max-w-[33.75rem]" : "is-you max-w-[33.75rem]"
            )}
          >
            {other && author ? <p className="mb-1 text-xs font-semibold text-ink">{author.name}</p> : null}
            {children}
            {status === "stopped" ? (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
                <Ban className="size-3 shrink-0" aria-hidden="true" />
                Stopped
              </p>
            ) : null}
            {status === "failed" ? (
              <p className="mt-2 text-xs font-semibold text-err-text">
                {note ?? "AiMY couldn't finish this answer. Nothing was lost."}
              </p>
            ) : null}
            {status === "cut" ? (
              <p className="mt-2 flex items-start gap-1.5 text-xs font-semibold text-warn-text">
                <span className="flex h-[1lh] shrink-0 items-center">
                  <Scissors className="size-3" aria-hidden="true" />
                </span>
                {note ?? "AiMY ran out of room before it finished. Ask it to carry on."}
              </p>
            ) : null}
            {status === "refused" ? (
              <p className="flex items-start gap-1.5 text-body text-ink">
                <span className="flex h-[1lh] shrink-0 items-center">
                  <CircleAlert className="size-3.5 text-ink-secondary" aria-hidden="true" />
                </span>
                {note ?? "AiMY can't help with this one. Try asking it another way."}
              </p>
            ) : null}
          </div>
        )}
      </div>
      {after && !thinking ? (
        <div className={cn("flex flex-col gap-2", !aimy && (other ? "ps-10" : "pe-10"))}>{after}</div>
      ) : null}
    </div>
  )
}
