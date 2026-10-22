import fs from "node:fs"

function analyze(file) {
  const events = JSON.parse(fs.readFileSync(file, "utf8")).traceEvents
  const nav = events.find((e) => e.name === "navigationStart") || events.find((e) => e.name === "FrameStartedLoading")
  const origin = (nav?.ts || events[0].ts) / 1000
  const rel = (e) => (e.ts || 0) / 1000 - origin
  const firstPaint = events.find((e) => e.name === "firstPaint")
  const fp = firstPaint ? rel(firstPaint) : null
  const layout = events.filter((e) => e.name === "Layout" && rel(e) <= (fp || 3000))
  const paintImg = events.filter((e) => e.name === "PaintImage" && fp != null && rel(e) <= fp + 5)
  const dropped = events.filter((e) => e.name === "DroppedFrame" && fp != null && rel(e) >= 1100 && rel(e) <= fp)
  const updateLayer = events.filter((e) => e.name === "UpdateLayer" && fp != null && rel(e) >= 1100 && rel(e) <= fp)
  const below = paintImg.filter((e) => /SECTION class='py-20|home-below-fold|Pourquoi|Aventures|Galerie|Conseils/i.test(e.args?.data?.nodeName || ""))
  const hero = paintImg.filter((e) => /1_pawkve|object-cover/.test((e.args?.data?.url || "") + (e.args?.data?.nodeName || "")))
  const parse = events.filter((e) => e.name === "ParseHTML" && rel(e) <= (fp || 3000))
  return {
    firstPaint: fp && +fp.toFixed(1),
    fcp: events.find((e) => e.name === "firstContentfulPaint") && +rel(events.find((e) => e.name === "firstContentfulPaint")).toFixed(1),
    layoutMs: +layout.reduce((s, e) => s + (e.dur || 0) / 1000, 0).toFixed(1),
    layoutCount: layout.length,
    parseMs: +parse.reduce((s, e) => s + (e.dur || 0) / 1000, 0).toFixed(1),
    paintImageBeforeFp: paintImg.length,
    belowFoldPaintBeforeFp: below.length,
    heroPaint: hero.slice(0, 3).map((e) => ({ t: +rel(e).toFixed(1), h: e.args?.data?.height, url: (e.args?.data?.url || "").slice(0, 60) })),
    droppedFramesInGap: dropped.length,
    updateLayerInGap: updateLayer.length,
    sampleBelow: below.slice(0, 5).map((e) => ({ t: +rel(e).toFixed(1), node: (e.args?.data?.nodeName || "").slice(0, 90), h: e.args?.data?.height })),
  }
}

const before = analyze(process.argv[2])
const after = analyze(process.argv[3])
console.log(JSON.stringify({ before, after }, null, 2))
