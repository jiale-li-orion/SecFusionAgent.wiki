const fs = require("node:fs")
const path = require("node:path")
const { rewriteZh } = require("./judge-copy.cjs")

function load(file) {
  global.window = {}
  const abs = require.resolve(file)
  delete require.cache[abs]
  require(abs)
  return global.window.SOURCE_CATALOG
}

const zh = load(path.resolve(__dirname, "../../site/data/source-catalog.zh.js"))
const en = load(path.resolve(__dirname, "../../site/data/source-catalog.en.js"))

function compact(catalog) {
  return {
    columnLabels: catalog.columnLabels || [],
    countLabel: catalog.countLabel || "items",
    statusLabels: catalog.statusLabels || {},
    categories: (catalog.categories || []).map((category) => ({
      id: category.id,
      no: category.no,
      title: category.title,
      summary: category.summary,
      meta: category.meta || [],
      groups: (category.groups || []).map((group) => ({
        title: group.title,
        note: group.note || "",
        items: (group.items || []).map((item) => ({
          name: item.name,
          url: item.url || "",
          kind: item.kind || "",
          role: item.role || "",
          path: item.path || "",
          note: item.note || "",
          status: item.status || "",
          impl: item.impl || "",
        })),
      })),
      decision: category.decision || null,
    })),
  }
}

const data = { zh: rewriteZh(compact(zh)), en: compact(en) }
fs.writeFileSync(path.resolve(__dirname, "../src/sourceCatalog.generated.json"), JSON.stringify(data, null, 2) + "\n")
console.log("synced source catalog", data.zh.categories.length, "categories")
