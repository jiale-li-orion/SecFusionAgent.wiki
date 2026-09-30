const fs = require("node:fs")
const path = require("node:path")

const roots = [
  path.resolve(__dirname, "../src/pages"),
  path.resolve(__dirname, "../src/components/visuals.jsx"),
  path.resolve(__dirname, "../src/data.js"),
  path.resolve(__dirname, "../src/cases.generated.json"),
  path.resolve(__dirname, "../src/sourceCatalog.generated.json"),
]

const negation = /(不是|并非|而非|不再|不会|不能|不应|不得|不可|不把|不使用|不允许|不支持|不可信|不成立|不一致|不完整|不相关|不覆盖|不合并|不改写|不丢失|不直接|不进入|不等于|不代表|不作为|不保留|不影响|不依赖|不产生|不执行|不读取|不写入|没有|尚未|仍未|未能|未确认|无法|避免|拒绝|禁止|无需|不需要|未知|缺失)/
const opaqueHf = /(^|[^A-Za-z])HF([^A-Za-z]|$)/

function filesUnder(target) {
  const stat = fs.statSync(target)
  if (stat.isFile()) return [target]
  return fs.readdirSync(target, { withFileTypes: true }).flatMap((entry) => {
    const child = path.join(target, entry.name)
    return entry.isDirectory() ? filesUnder(child) : [child]
  })
}

const failures = []
let chineseStrings = 0

for (const file of roots.flatMap(filesUnder)) {
  if (!/\.(jsx|js|json)$/.test(file)) continue
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/)
  lines.forEach((line, index) => {
    const strings = [...line.matchAll(/"([^"\n]*[\u4e00-\u9fff][^"\n]*)"/g)].map((match) => match[1])
    for (const value of strings) {
      chineseStrings += 1
      if (negation.test(value)) failures.push(path.relative(process.cwd(), file) + ":" + (index + 1) + ": negation: " + value)
      if (opaqueHf.test(value)) failures.push(path.relative(process.cwd(), file) + ":" + (index + 1) + ": opaque HF abbreviation: " + value)
    }
  })
}

if (failures.length) {
  console.error("judge-copy lint failed with " + failures.length + " issue(s):")
  failures.slice(0, 80).forEach((line) => console.error("- " + line))
  process.exit(1)
}

console.log("judge-copy lint passed: " + chineseStrings + " Chinese UI strings, 0 negative sentences, 0 opaque HF abbreviations")
