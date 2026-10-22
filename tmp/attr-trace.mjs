import fs from "node:fs"

const file = process.argv[2]
const fcpMs = Number(process.argv[3] || 0)
const lcpMs = Number(process.argv[4] || 0)
const events = JSON.parse(fs.readFileSync(file, "utf8")).traceEvents
const nav = events.find((e) => e.name === "navigationStart") || events.find((e) => e.name === "FrameStartedLoading")
const origin = (nav?.ts || events[0].ts) / 1000
const rel = (e) => (e.ts || 0) / 1000 - origin

const scripts = events
  .filter((e) => (e.name === "EvaluateScript" || e.name === "FunctionCall" || e.name === "v8.compile") && (e.dur || 0) >= 8000)
  .map((e) => ({
    name: e.name,
    t: +rel(e).toFixed(1),
    dur: +((e.dur || 0) / 1000).toFixed(1),
    url: (e.args?.data?.url || "").slice(0, 140),
    fn: e.args?.data?.functionName || "",
    beforeFcp: fcpMs ? rel(e) <= fcpMs : null,
    beforeLcp: lcpMs ? rel(e) <= lcpMs + 50 : null,
  }))
  .sort((a, b) => b.dur - a.dur)

const tasks = events
  .filter((e) => e.name === "RunTask" && (e.dur || 0) >= 50000)
  .map((e) => ({
    t: +rel(e).toFixed(1),
    dur: +((e.dur || 0) / 1000).toFixed(1),
    beforeFcp: fcpMs ? rel(e) <= fcpMs : null,
    beforeLcp: lcpMs ? rel(e) <= lcpMs + 50 : null,
  }))
  .sort((a, b) => a.t - b.t)

const firsts = {}
for (const name of ["firstPaint", "firstContentfulPaint", "firstImagePaint", "largestContentfulPaint::Candidate"]) {
  const e = events.find((x) => x.name === name)
  if (e) firsts[name] = +rel(e).toFixed(1)
}

const byUrl = new Map()
for (const s of scripts) {
  const key = s.url || s.fn || s.name
  const row = byUrl.get(key) || { url: key, count: 0, dur: 0, beforeFcp: 0, beforeLcp: 0 }
  row.count += 1
  row.dur += s.dur
  if (s.beforeFcp) row.beforeFcp += s.dur
  if (s.beforeLcp) row.beforeLcp += s.dur
  byUrl.set(key, row)
}

console.log(
  JSON.stringify(
    {
      file,
      firsts,
      longTasks: tasks,
      topScripts: scripts.slice(0, 18),
      byUrl: [...byUrl.values()].sort((a, b) => b.dur - a.dur).slice(0, 12),
    },
    null,
    2,
  ),
)
