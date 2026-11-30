import type { Metadata } from "next"
import { A2uiDemo, A2uiCatalogDemo } from "@/components/docs/smart-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "A2UI" }

export default function Page() {
  return (
    <>
      <PageHeader title="A2UI" lead="Google's open standard for agent-drawn interface, drawn with AiMY's own parts." />
      <Section title="An agent sends a surface; AiMY's parts draw it">
        <ThemePair>
          <A2uiDemo />
        </ThemePair>
      </Section>
      <Section title="The catalog agents ask for" lead="Served at /a2ui/catalog.json: each part's props, what may hold what, and the rules for the model.">
        <A2uiCatalogDemo />
      </Section>
      <Install name="a2ui-surface" exports="A2uiSurfaceView, useA2ui, a2uiCatalog, applyA2ui, surfaceToUi, a2uiAction" />
      <Section title="Use it">
        <CodeBlock>{"const a2ui = useA2ui()\nagent.on(\"a2ui\", (message) => a2ui.apply(message))   // AG-UI CUSTOM events, MCP tool results, A2A\n<A2uiSurfaceView surfaces={a2ui.surfaces} surfaceId=\"renewals\" onSend={(msg) => agent.send(msg)} />\n\n// Tell the agent which catalog to build from: createSurface's catalogId\nconst catalog = a2uiCatalog(AIMY_UI)   // or fetch https://aimy-ui-lib.aimy.flairstech.com/a2ui/catalog.json"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Let agents build only from the catalogue; anything else is dropped and named back to the agent."} dontText={"Render HTML or code an agent sends."} />
          <DoDont doText={"Answer each surface's actions with the data model when the surface asks for it."} dontText={"Act on a button the person didn't press."} />
        </div>
      </Section>
      <Source>
        <p>A2UI 1.0 (a2ui-project, Apache 2.0; CopilotKit&apos;s generative UI is built on it): the agent sends createSurface, updateComponents (a flat list of components with ids, child and children by id) and updateDataModel (values by JSON Pointer), and the client sends action back. v0.8&apos;s names (beginRendering, surfaceUpdate, dataModelUpdate) are read too. Drawing goes through GenerativeUI, so the same checks apply as for any generated answer.</p>
      </Source>
      <A11y items={["The surface is GenerativeUI: every part keeps its own roles and names; while parts arrive, the region says it is busy."]} />
    </>
  )
}
