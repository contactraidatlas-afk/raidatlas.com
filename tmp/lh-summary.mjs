import fs from "node:fs"

const file = process.argv[2]
const r = JSON.parse(fs.readFileSync(file, "utf8"))
const a = r.audits
const breakdown = a["lcp-breakdown-insight"]?.details?.items?.[0]?.items
const node = a["lcp-breakdown-insight"]?.details?.items?.find((x) => x.type === "node")
const discovery = a["lcp-discovery-insight"]?.details?.items?.[0]?.items
const network = a["network-requests"]?.details?.items || []
const js = network.filter((x) => x.resourceType === "Script" || (x.mimeType || "").includes("javascript"))
const first = js.filter((x) => /127\.0\.0\.1|localhost/.test(x.url))
const third = js.filter((x) => !/127\.0\.0\.1|localhost/.test(x.url))

console.log(
  JSON.stringify(
    {
      file,
      version: r.lighthouseVersion,
      formFactor: r.configSettings?.formFactor,
      score: Math.round((r.categories.performance.score || 0) * 100),
      FCP: a["first-contentful-paint"]?.displayValue,
      LCP: a["largest-contentful-paint"]?.displayValue,
      SI: a["speed-index"]?.displayValue,
      TBT: a["total-blocking-time"]?.displayValue,
      CLS: a["cumulative-layout-shift"]?.displayValue,
      TTFB: a["server-response-time"]?.displayValue,
      TTFBms: a["server-response-time"]?.numericValue,
      lcpNode: node?.snippet?.slice(0, 240),
      lcpLabel: node?.nodeLabel,
      lcpBreakdown: breakdown,
      lcpDiscovery: discovery,
      jsTransferKB: Math.round(js.reduce((s, x) => s + (x.transferSize || 0), 0) / 1024),
      firstPartyJSKB: Math.round(first.reduce((s, x) => s + (x.transferSize || 0), 0) / 1024),
      thirdPartyJSKB: Math.round(third.reduce((s, x) => s + (x.transferSize || 0), 0) / 1024),
      topScripts: js
        .sort((a, b) => (b.transferSize || 0) - (a.transferSize || 0))
        .slice(0, 8)
        .map((x) => ({ kb: Math.round((x.transferSize || 0) / 1024), url: x.url.slice(0, 100) })),
    },
    null,
    2,
  ),
)
