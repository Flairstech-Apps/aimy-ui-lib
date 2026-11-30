"use client"

import { useCallback, useMemo, useReducer } from "react"
import { GenerativeUI } from "@/components/generative-ui"
import { a2uiAction, applyA2ui, surfaceToUi, type A2uiSurfaces } from "@/lib/a2ui"
import type { UiCatalog } from "@/lib/generative-ui"

// An A2UI surface drawn with AiMY's own parts. Feed it the agent's messages
// (from AG-UI's CUSTOM events, an MCP tool result, A2A or a socket) and it
// draws the surface as they arrive, through GenerativeUI, so only catalogue
// parts appear and anything else is dropped and named. A button's action goes
// back as A2UI's action message, with the data model when the surface asked.
//
//   const a2ui = useA2ui()
//   onAgentMessage = (m) => a2ui.apply(m)
//   <A2uiSurfaceView surfaces={a2ui.surfaces} surfaceId="flight_picker" onSend={(msg) => agent.send(msg)} />

/** Holds every surface the agent has opened, folded from its messages. */
export function useA2ui() {
  const [surfaces, apply] = useReducer((s: A2uiSurfaces, m: unknown) => applyA2ui(s, m), {})
  return { surfaces, apply: useCallback((m: unknown) => apply(m), []) }
}

type A2uiSurfaceViewProps = {
  surfaces: A2uiSurfaces
  surfaceId: string
  /** The client-to-server message for what the person did. */
  onSend?: (message: ReturnType<typeof a2uiAction>) => void
  catalog?: UiCatalog
  /** What was left out, as sentences to send back to the agent. */
  onProblems?: (problems: string[]) => void
  className?: string
}

export function A2uiSurfaceView({ surfaces, surfaceId, onSend, catalog, onProblems, className }: A2uiSurfaceViewProps) {
  const surface = surfaces[surfaceId]
  const spec = useMemo(() => surfaceToUi(surface), [surface])
  if (!surface || !spec) return null
  return (
    <div data-slot="a2ui-surface" data-surface={surfaceId} className={className}>
      <GenerativeUI
        spec={spec}
        catalog={catalog}
        onProblems={onProblems}
        onAction={(name, payload) => onSend?.(a2uiAction(surface, name, payload ? { payload } : {}))}
      />
    </div>
  )
}
