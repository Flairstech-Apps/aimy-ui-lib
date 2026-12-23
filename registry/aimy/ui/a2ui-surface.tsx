"use client"

import { useCallback, useEffect, useMemo, useReducer, useRef } from "react"
import { GenerativeUI } from "@/components/generative-ui"
import { type A2uiFunctions, type A2uiFunctionResponse, a2uiAction, a2uiSet, a2uiUpgrade, applyA2ui, runA2uiFunction, surfaceToUi, type A2uiSurfaces } from "@/lib/a2ui"
// Relative on purpose: shadcn add points "@/lib/generative-ui" at the component of the same name.
import type { UiCatalog } from "../lib/generative-ui"

// An A2UI surface drawn with AiMY's own parts. Feed it the agent's messages
// (from AG-UI's CUSTOM events, an MCP tool result, A2A or a socket), in 1.0
// or the older 0.9 and 0.8 shapes, and it draws the surface as they arrive,
// through GenerativeUI, so only catalogue parts appear and anything else is
// dropped and named. Inputs bound to the data model ({"@path"}) write the
// person's answers back there; a button's action goes back as A2UI's action
// message, with the data model when the surface asked. An agent's function
// calls are answered by the functions you offer, under the spec's rules.
//
//   const a2ui = useA2ui({ functions: bridgeFunctions(bridge), send: (msg) => agent.send(msg) })
//   onAgentMessage = (m) => a2ui.apply(m)
//   <A2uiSurfaceView surfaces={a2ui.surfaces} surfaceId="flight_picker" onSend={(msg) => agent.send(msg)} onDataChange={a2ui.apply} />

type UseA2uiOptions = {
  /** The functions an agent may call with callRendererFunction (bridgeFunctions(bridge) offers the page's actions). */
  functions?: A2uiFunctions
  /** Where the answers to its function calls go. */
  send?: (message: A2uiFunctionResponse) => void
}

/** Holds every surface the agent has opened, folded from its messages; answers its function calls. */
export function useA2ui(options: UseA2uiOptions = {}) {
  const [surfaces, dispatch] = useReducer((s: A2uiSurfaces, m: unknown) => applyA2ui(s, m), {})
  const latest = useRef(options)
  useEffect(() => {
    latest.current = options
  })
  const apply = useCallback((message: unknown) => {
    const m = a2uiUpgrade(message) as Record<string, unknown> | null
    if (m && typeof m === "object" && "callRendererFunction" in m) {
      void runA2uiFunction(m, latest.current.functions).then((r) => r && latest.current.send?.(r))
      return
    }
    dispatch(m)
  }, [])
  return { surfaces, apply }
}

type A2uiSurfaceViewProps = {
  /** Every surface the agent's A2UI messages built: useA2ui's surfaces. */
  surfaces: A2uiSurfaces
  /** Which one to draw. */
  surfaceId: string
  /** The client-to-server message for what the person did. */
  onSend?: (message: ReturnType<typeof a2uiAction>) => void
  /** A person's change to a bound value, as the local updateDataModel message: pass useA2ui's apply. */
  onDataChange?: (message: ReturnType<typeof a2uiSet>) => void
  /** The parts the agent may draw with. Default: GenerativeUI's own, AiMY's catalog (AIMY_UI). */
  catalog?: UiCatalog
  /** What was left out, as sentences to send back to the agent. */
  onProblems?: (problems: string[]) => void
  className?: string
}

export function A2uiSurfaceView({ surfaces, surfaceId, onSend, onDataChange, catalog, onProblems, className }: A2uiSurfaceViewProps) {
  const surface = surfaces[surfaceId]
  const spec = useMemo(() => surfaceToUi(surface), [surface])
  // What was wrong in the agent's messages (unknown "@" keys, a theme), with what the parts left out.
  const wrong = surface?.problems?.join("\n") ?? ""
  const report = useCallback((problems: string[]) => onProblems?.([...(wrong ? wrong.split("\n") : []), ...problems]), [onProblems, wrong])
  if (!surface || !spec) return null
  return (
    <div data-slot="a2ui-surface" data-surface={surfaceId} className={className}>
      <GenerativeUI
        spec={spec}
        catalog={catalog}
        onProblems={report}
        onBind={(path, value) => onDataChange?.(a2uiSet(surfaceId, path, value))}
        onAction={(name, payload) => onSend?.(a2uiAction(surface, name, payload ? { payload } : {}))}
      />
    </div>
  )
}
