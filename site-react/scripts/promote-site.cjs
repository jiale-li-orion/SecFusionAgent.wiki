const fs = require("node:fs")
const path = require("node:path")

const projectRoot = path.resolve(__dirname, "..")
const wikiRoot = path.resolve(projectRoot, "..")
const dist = path.join(projectRoot, "dist")
const site = path.join(wikiRoot, "site")
const next = path.join(site, "next")
const generatedAsset = /^(?:Lifecycle|Overview|Requirements|Sources|TechDesign|check|data|earth|external-link|git-branch|main|primitives|ui)-[A-Za-z0-9_-]+.(?:js|css)$/

function isGeneratedAsset(name) {
  if (name === "data-plane-runtime.js" || name === "data-plane-runtime.css") return false
  return generatedAsset.test(name)
}

if (!fs.existsSync(dist)) {
  throw new Error("dist/ is missing; run npm run build first")
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true })
}

function cleanGeneratedAssets(dir, removeEverything = false) {
  ensureDir(dir)
  for (const name of fs.readdirSync(dir)) {
    const target = path.join(dir, name)
    const stat = fs.statSync(target)
    if (!stat.isFile()) continue
    if (removeEverything || isGeneratedAsset(name)) fs.unlinkSync(target)
  }
}

function copyDirFiles(src, dst) {
  ensureDir(dst)
  for (const name of fs.readdirSync(src)) {
    const from = path.join(src, name)
    const to = path.join(dst, name)
    const stat = fs.statSync(from)
    if (stat.isDirectory()) {
      fs.cpSync(from, to, { recursive: true })
    } else {
      fs.copyFileSync(from, to)
    }
  }
}

for (const name of fs.readdirSync(dist)) {
  if (name.endsWith(".html")) {
    fs.copyFileSync(path.join(dist, name), path.join(site, name))
    ensureDir(next)
    fs.copyFileSync(path.join(dist, name), path.join(next, name))
  }
}

cleanGeneratedAssets(path.join(site, "assets"))
cleanGeneratedAssets(path.join(next, "assets"), true)
copyDirFiles(path.join(dist, "assets"), path.join(site, "assets"))
copyDirFiles(path.join(dist, "assets"), path.join(next, "assets"))

console.log("promoted React site to site/ and site/next/")
