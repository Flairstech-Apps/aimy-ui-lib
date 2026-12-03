import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { afterEach } from "vitest"
import { allowScriptedApprovals } from "@/lib/agent-run"

afterEach(() => cleanup())

// Testing Library clicks from script (isTrusted is false), which ActionReview ignores for a go-ahead in a
// real page. Tests that check that refusal turn this back off.
allowScriptedApprovals(true)
