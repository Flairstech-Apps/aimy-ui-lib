"use client"

import { useCallback, useEffect, useRef, useState } from "react"

// A scripted agent run, shaped like LangChain's useStream (@langchain/react),
// so a screen can be built, demoed and tested with no backend, then pointed
// at the real stream by changing one line. It emits what a real run emits:
// the to-do list (values.todos), tool calls that change in place, a reasoning
// summary and the answer in content blocks, an interrupt that waits for
// submit(null, { command: { resume } }), and how it ended.
//
//   const stream = useMockStream(SCRIPT)   // later: useStream({ apiUrl, assistantId })
//   stream.submit({ messages: [{ type: "human", content: "Renew Kestrel's contract" }] })
//
// A script is a list of events, each after a pause (ms). An interrupt stops
// the clock until the person answers; its `then` gives the rest of the run
// from their answer.

export type MockTodo = { content: string; status: "pending" | "in_progress" | "completed" }

export type MockEvent = { after?: number } & (
  | { todos: MockTodo[] }
  | { tool: { id: string; name: string; args?: Record<string, unknown>; status: "running" | "finished" | "error"; output?: unknown; error?: string } }
  | { reasoning: string }
  | { text: string }
  | { interrupt: unknown; then: (resume: unknown) => MockEvent[] }
  | { end: "stop" | "length" | "refusal" | "error" }
)

export type MockMessage = {
  id: string
  type: "human" | "ai"
  content: string
  contentBlocks: ({ type: "text"; text: string } | { type: "reasoning"; reasoning: string })[]
  response_metadata?: { normalized_finish_reason?: string }
}

export type MockToolCall = {
  name: string
  callId: string
  id: string
  input: Record<string, unknown>
  args: Record<string, unknown>
  output: unknown
  status: "running" | "finished" | "error"
  error?: string
}

type State = {
  messages: MockMessage[]
  todos: MockTodo[]
  toolCalls: MockToolCall[]
  interrupt: { value: unknown } | undefined
  isLoading: boolean
}

const EMPTY: State = { messages: [], todos: [], toolCalls: [], interrupt: undefined, isLoading: false }

export function useMockStream(script: MockEvent[] | ((input: string) => MockEvent[]), opts: { speed?: number } = {}) {
  const [state, setState] = useState<State>(EMPTY)
  const timers = useRef<number[]>([])
  const pending = useRef<((resume: unknown) => MockEvent[]) | null>(null)
  const speed = opts.speed ?? 1

  const clear = () => {
    timers.current.forEach(window.clearTimeout)
    timers.current = []
  }
  useEffect(() => clear, [])

  const apply = useCallback((e: MockEvent) => {
    setState((s) => {
      const msgs = [...s.messages]
      const last = msgs.at(-1)
      const ai: MockMessage =
        last && last.type === "ai" ? { ...last, contentBlocks: [...last.contentBlocks] } : { id: `ai-${msgs.length}`, type: "ai", content: "", contentBlocks: [] }
      if (!(last && last.type === "ai")) msgs.push(ai)
      else msgs[msgs.length - 1] = ai
      if ("todos" in e) return { ...s, messages: msgs, todos: e.todos }
      if ("tool" in e) {
        const t = e.tool
        const call: MockToolCall = {
          name: t.name,
          callId: t.id,
          id: t.id,
          input: t.args ?? {},
          args: t.args ?? {},
          output: t.output ?? null,
          status: t.status,
          ...(t.error ? { error: t.error } : {}),
        }
        const i = s.toolCalls.findIndex((c) => c.callId === t.id)
        const toolCalls = i < 0 ? [...s.toolCalls, call] : s.toolCalls.map((c, j) => (j === i ? { ...c, ...call } : c))
        return { ...s, messages: msgs, toolCalls }
      }
      // Blocks are replaced, never changed in place: React may run this twice.
      if ("reasoning" in e) {
        const has = ai.contentBlocks.some((x) => x.type === "reasoning")
        ai.contentBlocks = has
          ? ai.contentBlocks.map((x) => (x.type === "reasoning" ? { ...x, reasoning: x.reasoning + e.reasoning } : x))
          : [{ type: "reasoning", reasoning: e.reasoning }, ...ai.contentBlocks]
        return { ...s, messages: msgs }
      }
      if ("text" in e) {
        const has = ai.contentBlocks.some((x) => x.type === "text")
        ai.contentBlocks = has
          ? ai.contentBlocks.map((x) => (x.type === "text" ? { ...x, text: x.text + e.text } : x))
          : [...ai.contentBlocks, { type: "text", text: e.text }]
        ai.content = ai.content + e.text
        return { ...s, messages: msgs }
      }
      // A run that stops for a person's answer has ended; answering starts it again.
      if ("interrupt" in e) return { ...s, messages: msgs, interrupt: { value: e.interrupt }, isLoading: false }
      ai.response_metadata = { normalized_finish_reason: e.end }
      return { ...s, messages: msgs, isLoading: false }
    })
  }, [])

  const play = useCallback(
    (events: MockEvent[]) => {
      let at = 0
      for (const e of events) {
        at += (e.after ?? 300) / speed
        timers.current.push(
          window.setTimeout(() => {
            if ("interrupt" in e) pending.current = e.then
            apply(e)
          }, at)
        )
        if ("interrupt" in e || "end" in e) break
      }
    },
    [apply, speed]
  )

  const submit = useCallback(
    (input: { messages?: { type?: string; content: string }[] } | null, options?: { command?: { resume?: unknown } }) => {
      if (options?.command && pending.current) {
        const next = pending.current(options.command.resume)
        pending.current = null
        setState((s) => ({ ...s, interrupt: undefined, isLoading: true }))
        play(next)
        return
      }
      const text = input?.messages?.at(-1)?.content ?? ""
      clear()
      pending.current = null
      setState((s) => ({
        ...s,
        todos: [],
        toolCalls: [],
        interrupt: undefined,
        isLoading: true,
        messages: [...s.messages, { id: `h-${s.messages.length}`, type: "human", content: text, contentBlocks: [{ type: "text", text }] }],
      }))
      play(typeof script === "function" ? script(text) : script)
    },
    [play, script]
  )

  /** Stops the run: whatever was written stays. */
  const stop = useCallback(() => {
    clear()
    pending.current = null
    setState((s) => ({ ...s, isLoading: false, interrupt: undefined }))
  }, [])

  const reset = useCallback(() => {
    clear()
    pending.current = null
    setState(EMPTY)
  }, [])

  return {
    messages: state.messages,
    values: { todos: state.todos, messages: state.messages },
    toolCalls: state.toolCalls,
    interrupt: state.interrupt,
    isLoading: state.isLoading,
    submit,
    stop,
    reset,
  }
}

/** Splits text into word-sized chunks, so a script streams it the way a model does. */
export function streamWords(text: string, every = 60, key: "text" | "reasoning" = "text"): MockEvent[] {
  return text.split(/(?<=\s)/).map((w) => (key === "text" ? { text: w, after: every } : { reasoning: w, after: every }))
}
