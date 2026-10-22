import fs from "node:fs"

const file = process.argv[2]
const r = JSON.parse(fs.readFileSync(file, "utf8"))
const a = r.audits
const lcpMs = a["largest-contentful-paint"]?.numericValue
const network = a["network-requests"]?.details?.items || []
const breakdown = a["lcp-breakdown-insight"]?.details?.items?.[0]?.items
const node = a["lcp-breakdown-insight"]?.details?.items?.find((x) => x.type === "node")
const longTasks = a["long-tasks"]?.details?.items || []
const bootup = a["bootup-time"]?.details?.items || []
const main = a["mainthread-work-breakdown"]?.details?.items || []
const blocking = a["render-blocking-resources"]?.details?.items || []
const fonts = a["font-display"]?.details?.items || []
const lcpImage = network
  .filter((x) => /1_pawkve|_next\/image/i.test(x.url) && (x.resourceType === "Image" || (x.mimeType || "").startsWith("image/")))
  .sort((x, y) => (y.transferSize || 0) - (x.transferSize || 0))
const tasksInLcp = longTasks.filter((t) => (t.startTime || 0) <= (lcpMs || 0) + 50)
const js = network.filter((x) => x.resourceType === "Script" || (x.mimeType || "").includes("javascript"))

console.log(
  JSON.stringify(
    {
      file,
      score: Math.round((r.categories.performance.score || 0) * 100),
      FCP: a["first-contentful-paint"]?.displayValue,
      LCP: a["largest-contentful-paint"]?.displayValue,
      lcpMs,
      TBT: a["total-blocking-time"]?.displayValue,
      CLS: a["cumulative-layout-shift"]?.displayValue,
      lcpLabel: node?.nodeLabel,
      lcpSnippet: node?.snippet?.slice(0, 400),
      lcpBreakdown: breakdown,
      lcpImage: lcpImage.slice(0, 4).map((x) => ({
        url: x.url.slice(0, 180),
        transferKB: Math.round((x.transferSize || 0) / 1024),
        resourceKB: Math.round((x.resourceSize || 0) / 1024),
        mime: x.mimeType,
        start: x.networkRequestTime,
        end: x.networkEndTime,
        priority: x.priority,
      })),
      renderBlocking: {
        display: a["render-blocking-resources"]?.displayValue,
        items: blocking.slice(0, 8).map((x) => ({
          url: (x.url || "").slice(0, 140),
          wastedMs: x.wastedMs,
        })),
      },
      fonts: fonts.slice(0, 8).map((x) => ({ url: (x.url || "").slice(0, 120), wastedMs: x.wastedMs })),
      bootup: bootup.slice(0, 8).map((x) => ({
        url: (x.url || "").slice(0, 100),
        total: x.total,
        scripting: x.scripting,
        parse: x.scriptParseCompile,
      })),
      mainThread: main.slice(0, 10),
      longTasksBeforeLcp: tasksInLcp.map((t) => ({
        url: (t.url || "").slice(0, 100),
        duration: t.duration,
        start: t.startTime,
      })),
      longTasksAll: longTasks.slice(0, 10).map((t) => ({
        url: (t.url || "").slice(0, 100),
        duration: t.duration,
        start: t.startTime,
      })),
      jsKB: Math.round(js.reduce((s, x) => s + (x.transferSize || 0), 0) / 1024),
      thirdJsKB: Math.round(
        js.filter((x) => !/127\.0\.0\.1|localhost/.test(x.url)).reduce((s, x) => s + (x.transferSize || 0), 0) / 1024,
      ),
      unusedCss: a["unused-css-rules"]?.displayValue,
      totalByte: a["total-byte-weight"]?.displayValue,
    },
    null,
    2,
  ),
)
