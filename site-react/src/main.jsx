import React from "react"
import { createRoot } from "react-dom/client"
import "./styles.css"
import { Overview } from "./pages/Overview"
import { Sources } from "./pages/Sources"
import { Lifecycle } from "./pages/Lifecycle"

const file = window.location.pathname.split("/").pop() || "index.html"
const lang = file.includes(".en.") ? "en" : "zh"

let Page = Overview
if (file.startsWith("sources")) Page = Sources
if (file.startsWith("lifecycle")) Page = Lifecycle

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Page lang={lang}/>
  </React.StrictMode>
)
