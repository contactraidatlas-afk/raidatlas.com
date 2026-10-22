import fs from "node:fs"

const events = JSON.parse(fs.readFileSync("tmp/lh-inv-1-0.trace.json", "utf8")).traceEvents
const nav = events.find((e) => e.name === "navigationStart") || events.find((e) => e.name === "FrameStartedLoading")
const origin = (nav?.ts || events[0].ts) / 1000
const rel = (e) => +((e.ts || 0) / 1000 - origin).toFixed(1)

const pick = (names) =>
  events
    .filter((e) => names.includes(e.name))
    .map((e) => ({
      name: e.name,
      t: rel(e),
      dur: +((e.dur || 0) / 1000).toFixed(2),
      data: e.args?.data || e.args,
    }))

const paintImage = events
  .filter((e) => e.name === "PaintImage")
  .map((e) => ({
    t: rel(e),
    dur: +((e.dur || 0) / 1000).toFixed(2),
    url: (e.args?.data?.url || "").slice(0, 160),
    width: e.args?.data?.width,
    height: e.args?.data?.height,
    srcWidth: e.args?.data?.srcWidth,
    srcHeight: e.args?.data?.srcHeight,
    isImage: e.args?.data?.isImage,
    nodeName: e.args?.data?.nodeName,
  }))

const lcpCand = events.filter((e) =>
  ["largestContentfulPaint::Candidate", "LargestImagePaint::Candidate", "LargestTextPaint::Candidate"].includes(
    e.name,
  ),
)

console.log(
  JSON.stringify(
    {
      firsts: pick([
        "firstPaint",
        "firstContentfulPaint",
        "firstImagePaint",
        "largestContentfulPaint::Candidate",
        "LargestImagePaint::Candidate",
        "LargestTextPaint::Candidate",
      ]),
      lcpCand: lcpCand.map((e) => ({
        name: e.name,
        t: rel(e),
        data: e.args?.data,
      })),
      paintImage,
      invalidates: events
        .filter((e) => String(e.name).includes("LargestContentfulPaint::Invalidate"))
        .map((e) => ({ t: rel(e), name: e.name })),
    },
    null,
    2,
  ),
)
