// The library's A2UI 1.0 catalog under its versioned id (AIMY_CATALOG_ID): a breaking change gets a new
// id, so an agent never draws with parts this renderer doesn't have. /a2ui/catalog.json serves the same.
import { a2uiCatalog } from "@/registry/aimy/lib/a2ui"
import { AIMY_UI } from "@/registry/aimy/ui/generative-ui-catalog"

export const dynamic = "force-static"

export function GET() {
  return Response.json(a2uiCatalog(AIMY_UI))
}
