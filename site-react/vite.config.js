import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { resolve } from "node:path"

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        index: resolve(__dirname, "index.html"),
        indexEn: resolve(__dirname, "index.en.html"),
        sources: resolve(__dirname, "sources.html"),
        sourcesEn: resolve(__dirname, "sources.en.html"),
        lifecycle: resolve(__dirname, "lifecycle.html"),
        lifecycleEn: resolve(__dirname, "lifecycle.en.html")
      }
    }
  }
})
