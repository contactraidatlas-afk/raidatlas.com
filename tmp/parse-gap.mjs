import fs from "node:fs"
const events = JSON.parse(fs.readFileSync("tmp/lh-inv-1-0.trace.json", "utf8")).traceEvents
const nav = events.find((e) => e.name === "navigationStart") || events.find((e) => e.name === "FrameStartedLoading")
const origin = (nav?.ts || events[0].ts) / 1000
const rel = (e) => (e.ts || 0) / 1000 - origin

const slice = events
  .filter((e) => {
    const t = rel(e)
    const dur = (e.dur || 0) / 1000
    return t >= 700 && t <= 2600 && (dur >= 8 || /Commit|Composite|Layerize|BeginMainFrame|ScheduleStyle|UpdateLayer|FireIdle|ParseHTML|EvaluateScript|FunctionCall|Layout|firstPaint|PaintImage|Animation/.test(e.name))
  })
  .map((e) => ({
    t: +rel(e).toFixed(1),
    dur: +((e.dur || 0) / 1000).toFixed(1),
    name: e.name,
    url: (e.args?.data?.url || e.args?.data?.functionName || e.args?.data?.displayName || "").toString().slice(0, 80),
  }))
  .filter((e) => e.dur >= 8 || /firstPaint|PaintImage|Animation|Commit/.test(e.name))

console.log(JSON.stringify(slice.slice(0, 80), null, 2))
console.log("count", slice.length)
