import fs from "node:fs"

const svg = fs.readFileSync("public/logo.svg", "utf8")
const match = svg.match(/xlink:href="data:image\/png;base64,([^"]+)"/)
if (!match) {
  console.error("no png")
  process.exit(1)
}
const buf = Buffer.from(match[1], "base64")
fs.writeFileSync("tmp/logo-source.png", buf)
console.log("png-bytes", buf.length)
