import fs from "node:fs"

const file = process.argv[2]
const events = JSON.parse(fs.readFileSync(file, "utf8")).traceEvents
const nav = events.find((e) => e.name === "navigationStart") || events.find((e) => e.name === "FrameStartedLoading")
const origin = (nav?.ts || events[0].ts) / 1000
const rel = (e) => (e.ts || 0) / 1000 - origin

const names = [
  "ParseHTML",
  "ParseAuthorStyleSheet",
  "UpdateLayoutTree",
  "Layout",
  "PrePaint",
  "Paint",
  "PaintImage",
  "Layerize",
  "Commit",
  "EvaluateScript",
  "FunctionCall",
  "firstPaint",
  "firstContentfulPaint",
]
const slice = events
  .filter((e) => names.includes(e.name) && rel(e) <= 2800)
  .map((e) => ({
    t: +rel(e).toFixed(1),
    dur: +((e.dur || 0) / 1000).toFixed(1),
    name: e.name,
    url: (e.args?.data?.url || e.args?.data?.nodeName || "").toString().slice(0, 100),
  }))

const layout = events.filter((e) => e.name === "Layout" && rel(e) <= 2800)
const update = events.filter((e) => e.name === "UpdateLayoutTree" && rel(e) <= 2800)
const paintImg = events.filter((e) => e.name === "PaintImage" && rel(e) <= 2800)
const parse = events.filter((e) => e.name === "ParseHTML" && rel(e) <= 2800)

console.log(
  JSON.stringify(
    {
      firsts: {
        firstPaint: events.find((e) => e.name === "firstPaint") && +rel(events.find((e) => e.name === "firstPaint")).toFixed(1),
        fcp: events.find((e) => e.name === "firstContentfulPaint") &&
          +rel(events.find((e) => e.name === "firstContentfulPaint")).toFixed(1),
      },
      parseHTML: {
        count: parse.length,
        ms: +parse.reduce((s, e) => s + (e.dur || 0) / 1000, 0).toFixed(1),
      },
      updateLayoutTree: {
        count: update.length,
        ms: +update.reduce((s, e) => s + (e.dur || 0) / 1000, 0).toFixed(1),
      },
      layout: {
        count: layout.length,
        ms: +layout.reduce((s, e) => s + (e.dur || 0) / 1000, 0).toFixed(1),
        items: layout.map((e) => ({
          t: +rel(e).toFixed(1),
          dur: +((e.dur || 0) / 1000).toFixed(1),
        })),
      },
      paintImageBeforeFirstPaint: paintImg.map((e) => ({
        t: +rel(e).toFixed(1),
        node: (e.args?.data?.nodeName || "").slice(0, 120),
        url: (e.args?.data?.url || "").slice(0, 80),
        h: e.args?.data?.height,
      })),
      heavy: slice.filter((e) => e.dur >= 8 || /firstPaint|firstContentful/.test(e.name)).slice(0, 40),
    },
    null,
    2,
  ),
)
