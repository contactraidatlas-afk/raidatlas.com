import fs from "node:fs"
const events = JSON.parse(fs.readFileSync("tmp/lh-afterkb-1-0.trace.json", "utf8")).traceEvents
const nav = events.find((e) => e.name === "navigationStart") || events.find((e) => e.name === "FrameStartedLoading")
const origin = (nav?.ts || events[0].ts) / 1000
const rel = (e) => +((e.ts || 0) / 1000 - origin).toFixed(1)
const names = ["firstPaint", "firstContentfulPaint", "firstImagePaint", "largestContentfulPaint::Candidate"]
const paintImage = events.filter((e) => e.name === "PaintImage" && (e.args?.data?.url || "").includes("1_pawkve"))
const anim = events.filter((e) => e.name === "Animation" && (e.args?.data?.displayName || "").includes("kenburns"))
console.log(
  JSON.stringify(
    {
      firsts: events
        .filter((e) => names.includes(e.name))
        .map((e) => ({ name: e.name, t: rel(e), data: e.args?.data })),
      heroPaint: paintImage.map((e) => ({ t: rel(e), w: e.args?.data?.width, h: e.args?.data?.height })),
      kenBurnsAnim: anim.length,
    },
    null,
    2,
  ),
)
