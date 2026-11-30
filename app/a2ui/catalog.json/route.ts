// The library's generative UI catalogue as an A2UI catalog, at /a2ui/catalog.json: the id agents
// ask for (createSurface's catalogId), each part's prop schema, and the rules for the model.
import { a2uiCatalog } from "@/registry/aimy/lib/a2ui"
import { AIMY_UI } from "@/registry/aimy/ui/generative-ui-catalog"

export const dynamic = "force-static"

export function GET() {
  return Response.json(a2uiCatalog(AIMY_UI))
}
