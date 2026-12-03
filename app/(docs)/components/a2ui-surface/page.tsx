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
      <Section title="The catalog agents ask for" lead="Served at /a2ui/catalog/v2.json (and /a2ui/catalog.json, the latest): each part's props, what may hold what, and the instructions for the model.">
        <A2uiCatalogDemo />
      </Section>
      <Install name="a2ui-surface" exports="A2uiSurfaceView, useA2ui, a2uiCatalog, applyA2ui, a2uiUpgrade, surfaceToUi, a2uiAction, a2uiSet, runA2uiFunction, bridgeFunctions" />
      <Section title="Use it">
        <CodeBlock>{"const a2ui = useA2ui({ functions: bridgeFunctions(bridge), send: (msg) => agent.send(msg) })\nagent.on(\"a2ui\", (message) => a2ui.apply(message))   // AG-UI CUSTOM events, MCP tool results, A2A\n<A2uiSurfaceView surfaces={a2ui.surfaces} surfaceId=\"renewals\"\n  onSend={(msg) => agent.send(msg)} onDataChange={a2ui.apply} />\n\n// Tell the agent which catalog to build from: createSurface's catalogId\nconst catalog = a2uiCatalog(AIMY_UI)   // or fetch https://aimy-ui-lib.aimy.flairstech.com/a2ui/catalog/v2.json"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Let agents build only from the catalogue; anything else is dropped and named back to the agent."} dontText={"Render HTML or code an agent sends."} />
          <DoDont doText={"Bind fields to the data model and pass onDataChange, so what the person types goes back with the next action."} dontText={"Act on a button the person didn't press."} />
          <DoDont doText={"Offer the page's actions to the agent with bridgeFunctions, so the person's rules, asks and recent edits still decide."} dontText={"Give an agent a function that changes the page without the bridge, or one marked to need the person's own click."} />
        </div>
      </Section>
      <Source>
        <p>A2UI 1.0 (a2ui-project, Apache 2.0; CopilotKit&apos;s generative UI is built on it): the agent sends createSurface (which may carry the components and the data model), updateComponents (a flat list of components with ids, child and children by id, or a list template) and updateDataModel (values by JSON Pointer; null removes one), bound with {"{\"@path\"}"}; the client sends action back. callRendererFunction is always answered, and a function only the renderer may call, or one that needs the person&apos;s own gesture, is refused with INVALID_FUNCTION_CALL. Messages in 0.9 and 0.8 shapes (beginRendering, surfaceUpdate, dataModelUpdate, literalString, explicitList) are upgraded to 1.0 on the way in; a 1.0 theme and unknown @ keys are refused and named. Drawing goes through GenerativeUI, so the same checks apply as for any generated answer. Checked against the 1.0 specification&apos;s rules, not yet against its published JSON Schema files.</p>
      </Source>
      <A11y items={["The surface is GenerativeUI: every part keeps its own roles and names; while parts arrive, the region says it is busy.", "Fields are labelled Fields; a review's go-ahead counts only from the person's own click or key."]} />
    </>
  )
}
