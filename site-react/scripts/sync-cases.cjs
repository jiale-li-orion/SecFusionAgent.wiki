const fs = require("node:fs")
const path = require("node:path")
const { rewriteZh } = require("./judge-copy.cjs")
function load(file){
  global.window={}
  const abs=require.resolve(file)
  delete require.cache[abs]
  require(abs)
  return global.window.SECFUSION_EXAMPLES
}
function loadReplay(file){
  global.window={}
  const abs=require.resolve(file)
  delete require.cache[abs]
  require(abs)
  return global.window.SECFUSION_REPLAY
}
const zh=load(path.resolve(__dirname,"../../site/data/examples.zh.js"))
const en=load(path.resolve(__dirname,"../../site/data/examples.en.js"))
const replayZh=loadReplay(path.resolve(__dirname,"../../site/data/replay.zh.js"))
const replayEn=loadReplay(path.resolve(__dirname,"../../site/data/replay.en.js"))
const compact = (x) => ({
  id:x.id,
  path:x.path,
  featured:!!x.featured,
  sampleKind:x.sampleKind,
  title:x.title,
  status:x.status,
  summary:x.summary,
  identity:x.identity||[],
  sourceFacts:x.sourceFacts||[],
  checks:x.checks||[],
  links:x.links||[],
  pathLabel:x.pathLabel,
  flowSummary:x.flowSummary,
  stages:(x.stages||[]).map(s=>({
    id:s.id,
    title:s.title,
    description:s.description,
    input:s.input,
    process:s.process,
    output:s.output,
    failure:s.failure,
    details:s.details||[],
    questions:s.questions||[],
    sources:s.sources||[]
  }))
})
const data={
  zh:rewriteZh(Object.fromEntries(zh.map(x=>[x.id,compact(x)]))),
  en:Object.fromEntries(en.map(x=>[x.id,compact(x)])),
  order:zh.map(x=>x.id),
  replay:{zh:rewriteZh(replayZh),en:replayEn}
}
fs.writeFileSync(path.resolve(__dirname,"../src/cases.generated.json"),JSON.stringify(data,null,2)+"\n")
console.log("synced",data.order.length,"cases")
