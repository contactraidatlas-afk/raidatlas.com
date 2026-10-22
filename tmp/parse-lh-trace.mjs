import fs from "node:fs"

const file = process.argv[2]
const raw = JSON.parse(fs.readFileSync(file, "utf8"))
const events = raw.traceEvents || raw
const lcpMs = Number(process.argv[3] || 0)

const interesting = [
  "LargestContentfulPaint::Candidate",
  "LargestContentfulPaint::Invalidate",
  "Paint",
  "Decode Image",
  "Decode LazyPixelRef",
  "Draw LazyPixelRef",
  "EvaluateScript",
  "FunctionCall",
  "v8.compile",
  "ParseHTML",
  "ScheduleStyleRecalculation",
  "UpdateLayoutTree",
  "Layout",
  "CompositeLayers",
  "Animation",
  "FireAnimationFrame",
  "RequestAnimationFrame",
  "HitTest",
  "PrePaint",
]

const names = new Map()
for (const e of events) {
  if (!e.name) continue
  names.set(e.name, (names.get(e.name) || 0) + 1)
}

const lcpEvents = events.filter((e) => String(e.name).includes("LargestContentfulPaint"))
const decodeEvents = events.filter((e) => /Decode Image|Decode LazyPixelRef|Draw LazyPixelRef/.test(e.name))
const animEvents = events.filter((e) => e.name === "Animation" || e.name === "Animate")

function tsMs(e) {
  return (e.ts || 0) / 1000
}

const nav = events.find((e) => e.name === "navigationStart") || events.find((e) => e.name === "FrameStartedLoading")
const origin = nav ? tsMs(nav) : tsMs(events[0] || { ts: 0 })

const longTasks = events
  .filter((e) => e.name === "RunTask" && (e.dur || 0) >= 50000)
  .map((e) => ({
    start: +(tsMs(e) - origin).toFixed(1),
    dur: +((e.dur || 0) / 1000).toFixed(1),
    name: e.name,
  }))
  .sort((a, b) => b.dur - a.dur)

const beforeLcp = (e) => (lcpMs ? tsMs(e) - origin <= lcpMs + 50 : true)

const topScripts = events
  .filter((e) => (e.name === "EvaluateScript" || e.name === "FunctionCall" || e.name === "v8.compile") && beforeLcp(e))
  .map((e) => ({
    name: e.name,
    start: +(tsMs(e) - origin).toFixed(1),
    dur: +((e.dur || 0) / 1000).toFixed(1),
    url: (e.args?.data?.url || e.args?.data?.frame || "").toString().slice(0, 120),
    functionName: e.args?.data?.functionName,
  }))
  .filter((e) => e.dur >= 20)
  .sort((a, b) => b.dur - a.dur)
  .slice(0, 20)

const paints = events
  .filter((e) => e.name === "Paint" && beforeLcp(e))
  .map((e) => ({ start: +(tsMs(e) - origin).toFixed(1), dur: +((e.dur || 0) / 1000).toFixed(1) }))
  .slice(0, 15)

console.log(
  JSON.stringify(
    {
      file,
      eventCount: events.length,
      lcpEvents: lcpEvents.map((e) => ({
        name: e.name,
        start: +(tsMs(e) - origin).toFixed(1),
        imageUrl: e.args?.data?.imageUrl || e.args?.imageUrl,
        nodeName: e.args?.data?.nodeName,
        size: e.args?.data?.size,
      })),
      decodeEvents: decodeEvents.slice(0, 12).map((e) => ({
        name: e.name,
        start: +(tsMs(e) - origin).toFixed(1),
        dur: +((e.dur || 0) / 1000).toFixed(1),
        url: (e.args?.data?.url || "").slice(0, 140),
      })),
      animEvents: animEvents.slice(0, 8).map((e) => ({
        name: e.name,
        start: +(tsMs(e) - origin).toFixed(1),
        dur: +((e.dur || 0) / 1000).toFixed(1),
        data: e.args?.data,
      })),
      longTasksTop: longTasks.slice(0, 12),
      topScripts,
      paints,
      nameCounts: [...names.entries()]
        .filter(([n]) => interesting.some((i) => n.includes(i)))
        .sort((a, b) => b[1] - a[1]),
    },
    null,
    2,
  ),
)
