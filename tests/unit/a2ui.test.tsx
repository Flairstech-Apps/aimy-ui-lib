import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { A2uiSurfaceView, useA2ui } from "@/registry/aimy/ui/a2ui-surface"
import { AIMY_UI } from "@/registry/aimy/ui/generative-ui-catalog"
import { AIMY_CATALOG_ID, a2uiCatalog, a2uiUpgrade, applyA2ui, bridgeFunctions, runA2uiFunction, surfaceToUi, writePointer, type A2uiSurfaces } from "@/registry/aimy/lib/a2ui"
import { createAgentBridge } from "@/registry/aimy/lib/behaviors-agent"

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// The root keys A2UI 1.0 allows in a catalog (a2ui.org, v1.0 specification).
const ROOT_KEYS = ["$schema", "$id", "protocolVersion", "title", "description", "catalogId", "instructions", "metadata", "components", "functions", "$defs"]

describe("A2UI 1.0 catalog", () => {
  const c = a2uiCatalog(AIMY_UI, {
    functions: { openDeal: { description: "Open a deal", allowedCallers: "agentOnly", parameters: { type: "object", properties: { id: { type: "string" } } }, run: () => null } },
  })

  it("has only the root keys 1.0 allows, a versioned id and protocolVersion 1.0", () => {
    for (const k of Object.keys(c)) expect(ROOT_KEYS).toContain(k)
    expect(c.catalogId).toBe(AIMY_CATALOG_ID)
    expect(c.$id).toBe(c.catalogId)
    expect(c.catalogId).toMatch(/\/v\d+\.json$/)
    expect(c.protocolVersion).toBe("1.0")
  })

  it("gives each part one flat object schema, with names A2UI accepts", () => {
    for (const [name, s] of Object.entries(c.components) as [string, Record<string, unknown>][]) {
      expect(name).toMatch(/^[A-Za-z_][A-Za-z0-9_]*$/)
      expect(name).not.toBe("Surface")
      expect(s.type).toBe("object")
      expect(s.oneOf ?? s.anyOf).toBeUndefined()
      expect(Object.keys(s)).not.toContain("x-allowedChildren")
    }
    expect((c.components.Heading as { allowedChildren?: unknown[] }).allowedChildren).toEqual([])
  })

  it("has the parts an answer needs to ask, collect and show people", () => {
    for (const part of ["TextField", "NumberField", "Choice", "Options", "Fields", "Review", "People"]) expect(c.components).toHaveProperty(part)
    expect(c.functions?.openDeal).toMatchObject({ allowedCallers: "agentOnly", returnType: "object" })
  })
})

describe("A2UI messages", () => {
  it("reads 1.0 bindings, list templates relative to each item, and removes a key set to null", () => {
    let s: A2uiSurfaces = {}
    s = applyA2ui(s, {
      version: "1.0",
      createSurface: {
        surfaceId: "x",
        dataModel: { who: "Dana", people: [{ name: "Ann" }, { name: "Bo" }] },
        components: [
          { id: "root", component: "Stack", children: ["h", "list"] },
          { id: "h", component: "Heading", text: { "@path": "/who" } },
          { id: "list", component: "Stack", children: { "@path": "/people", template: "row" } },
          { id: "row", component: "Text", text: { "@path": "name" } },
        ],
      },
    })
    const ui = surfaceToUi(s.x)!
    expect(ui.children?.[0]).toMatchObject({ type: "Heading", props: { text: "Dana" }, bind: { text: "/who" } })
    expect(ui.children?.[1]?.children?.map((n) => n.props.text)).toEqual(["Ann", "Bo"])
    s = applyA2ui(s, { version: "1.0", updateDataModel: { surfaceId: "x", path: "/who", value: null } })
    expect(s.x!.dataModel).not.toHaveProperty("who")
  })

  it("upgrades 0.8: beginRendering's root, wrapped components, literals, explicitList and contents", () => {
    let s: A2uiSurfaces = {}
    s = applyA2ui(s, { beginRendering: { surfaceId: "y", root: "main" } })
    s = applyA2ui(s, { dataModelUpdate: { surfaceId: "y", contents: [{ key: "title", valueString: "Renewals" }, { key: "n", valueNumber: 3 }] } })
    s = applyA2ui(s, {
      surfaceUpdate: {
        surfaceId: "y",
        components: [
          { id: "main", component: { Stack: { children: { explicitList: ["t", "c"] } } } },
          { id: "t", component: { Heading: { text: { path: "/title" } } } },
          { id: "c", component: { Text: { text: { literalString: "Three are due." } } } },
        ],
      },
    })
    expect(surfaceToUi(s.y)).toMatchObject({ type: "Stack", children: [{ type: "Heading", props: { text: "Renewals" } }, { type: "Text", props: { text: "Three are due." } }] })
    expect(a2uiUpgrade({ dataModelUpdate: { surfaceId: "y", contents: [] } })).toMatchObject({ version: "1.0", updateDataModel: { surfaceId: "y", path: "/" } })
  })

  it("passes a 1.0 message through unchanged: a literal { path } and an \"@/…\" string stay literals", () => {
    const message = {
      version: "1.0",
      updateComponents: {
        surfaceId: "w",
        components: [
          { id: "doc", component: "Text", text: "@/team", file: { path: "/docs/a.pdf" } },
          { id: "name", component: "Text", text: { "@path": "/name" } },
        ],
      },
    }
    const copy = structuredClone(message)
    expect(a2uiUpgrade(message)).toBe(message)
    expect(message).toEqual(copy)
    const s = applyA2ui({}, message)
    expect(s.w!.components.doc).toMatchObject({ text: "@/team", file: { path: "/docs/a.pdf" } })
    expect(s.w!.components.name).toMatchObject({ text: { "@path": "/name" } })
  })

  it("refuses unknown @ keys and a 1.0 theme, and says so", () => {
    let s: A2uiSurfaces = {}
    s = applyA2ui(s, { version: "1.0", createSurface: { surfaceId: "z", theme: { primary: "#f00" }, components: [{ id: "root", component: "Text", text: "Hi", "@style": "x" }] } })
    expect(s.z!.components.root).toBeUndefined()
    expect(s.z!.problems?.join(" ")).toMatch(/theme/)
    expect(s.z!.problems?.join(" ")).toMatch(/@style/)
  })
})

describe("A2UI functions", () => {
  const call = (name: string, args = {}) => ({ version: "1.0", callRendererFunction: { functionCallId: "f1", callFunction: { "@call": name, args } } })

  it("answers every call, and refuses what the agent may not run", async () => {
    const run = vi.fn(() => 42)
    const fns = {
      score: { description: "", allowedCallers: "rendererOrAgent" as const, run },
      local: { description: "", run },
      open: { description: "", allowedCallers: "agentOnly" as const, requiresUserActivation: true, run },
      boom: { description: "", allowedCallers: "agentOnly" as const, run: () => { throw new Error("No deal") } },
    }
    expect((await runA2uiFunction(call("score"), fns))?.rendererFunctionResponse).toEqual({ functionCallId: "f1", value: 42 })
    expect((await runA2uiFunction(call("local"), fns))?.rendererFunctionResponse.error?.code).toBe("INVALID_FUNCTION_CALL")
    expect((await runA2uiFunction(call("open"), fns))?.rendererFunctionResponse.error?.code).toBe("INVALID_FUNCTION_CALL")
    expect((await runA2uiFunction(call("nope"), fns))?.rendererFunctionResponse.error?.code).toBe("INVALID_FUNCTION_CALL")
    expect((await runA2uiFunction(call("boom"), fns))?.rendererFunctionResponse.error).toEqual({ code: "EXECUTION_ERROR", message: "No deal" })
    expect(run).toHaveBeenCalledTimes(1)
  })

  it("runs the page's bridge actions through the bridge, so its rules still decide", async () => {
    const bridge = createAgentBridge({ beforeAct: () => "Not on a locked deal." })
    bridge.register({ id: "deal", kind: "form", label: "Deal", state: () => ({}), actions: { rename: { description: "Rename it", params: { name: { type: "string", description: "Name" } }, run: () => {} } } })
    const r = await runA2uiFunction(call("deal__rename", { name: "X" }), bridgeFunctions(bridge))
    expect(r?.rendererFunctionResponse.error).toEqual({ code: "EXECUTION_ERROR", message: "Not on a locked deal." })
  })
})

describe("A2uiSurfaceView", () => {
  it("writes the person's answer to the data model and sends it with the action", async () => {
    const sent = vi.fn()
    function Screen() {
      const a2ui = useA2ui()
      const [ready, setReady] = useState(false)
      if (!ready) {
        setReady(true)
        a2ui.apply({
          version: "1.0",
          createSurface: {
            surfaceId: "f",
            sendDataModel: true,
            dataModel: { note: "" },
            components: [
              { id: "root", component: "Stack", children: ["note", "go"] },
              { id: "note", component: "TextField", label: "What to tell Dana", value: { "@path": "/note" } },
              { id: "go", component: "Actions", buttons: [{ label: "Send the note", action: "send_note", primary: true }] },
            ],
          },
        })
      }
      return <A2uiSurfaceView surfaces={a2ui.surfaces} surfaceId="f" onSend={sent} onDataChange={a2ui.apply} />
    }
    render(<Screen />)
    await userEvent.type(await screen.findByRole("textbox", { name: "What to tell Dana" }), "Hi")
    await act(async () => userEvent.click(screen.getByRole("button", { name: "Send the note" })))
    expect(sent.mock.calls[0]![0].action).toMatchObject({ name: "send_note", dataModel: { note: "Hi" } })
  })
})

describe("A2UI's data model and messages at their edges", () => {
  it("writes at the root, appends at -, reads 0.8's lists, and finds an unknown @ key anywhere", () => {
    expect(writePointer({ a: 1 }, "/", { b: 2 })).toEqual({ b: 2 })
    expect(writePointer({ a: 1 }, "/", null)).toEqual({})
    expect(writePointer({ team: ["Dana"] }, "/team/-", "Rami")).toEqual({ team: ["Dana", "Rami"] })
    const up = a2uiUpgrade({ dataModelUpdate: { surfaceId: "y", contents: [{ key: "team", valueList: [{ valueString: "Dana" }, { valueString: "Rami" }] }] } })
    expect(up).toMatchObject({ updateDataModel: { value: { team: ["Dana", "Rami"] } } })
    const s = applyA2ui({}, { version: "1.0", createSurface: { surfaceId: "z", components: [{ id: "root", component: "Stack", children: [{ id: "t", component: "Text", text: { "@style": "x" } }] }] } })
    expect(s.z!.components.root).toBeUndefined()
    expect(s.z!.problems?.join(" ")).toMatch(/@style/)
  })
})
