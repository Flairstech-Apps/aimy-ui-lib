// The library's generative UI catalogue as an A2UI 1.0 catalog, at /a2ui/catalog.json (the latest; the
// versioned id is /a2ui/catalog/v2.json): each part's prop schema, the instructions for the model.
import { a2uiCatalog } from "@/registry/aimy/lib/a2ui"
import { AIMY_UI } from "@/registry/aimy/ui/generative-ui-catalog"

export const dynamic = "force-static"

export function GET() {
  return Response.json(a2uiCatalog(AIMY_UI))
}
