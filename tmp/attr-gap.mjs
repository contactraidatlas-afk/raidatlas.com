import fs from "node:fs"
const events = JSON.parse(fs.readFileSync("tmp/lh-mt-b1-0.trace.json", "utf8")).traceEvents
const nav = events.find((e) => e.name === "navigationStart") || events.find((e) => e.name === "FrameStartedLoading")
const origin = (nav?.ts || events[0].ts) / 1000
const rel = (e) => (e.ts || 0) / 1000 - origin
const gap = events
  .filter((e) => rel(e) >= 1100 && rel(e) <= 2500 && ((e.dur || 0) >= 5000 || /firstPaint|Composite|Decode|Commit|Layerize|Draw|Pipeline|BeginMainFrame|RequestMainThread|ScheduleStyle|font/i.test(e.name)))
  .map((e) => ({
    t: +rel(e).toFixed(1),
    dur: +((e.dur || 0) / 1000).toFixed(1),
    name: e.name,
    extra: (e.args?.data?.url || e.args?.data?.nodeName || e.args?.name || "").toString().slice(0, 80),
  }))
const counts = new Map()
for (const e of events) {
  if (rel(e) < 1100 || rel(e) > 2500) continue
  counts.set(e.name, (counts.get(e.name) || 0) + 1)
}
console.log(JSON.stringify({
  gapHeavy: gap.slice(0, 50),
  nameCounts: [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25),
}, null, 2))
