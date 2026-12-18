import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import { App } from "./App"
import { DocumentScreen } from "./document-screen"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {new URLSearchParams(location.search).get("screen") === "document" ? <DocumentScreen /> : <App />}
  </StrictMode>
)
