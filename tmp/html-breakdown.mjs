import { gzipSync } from "node:zlib"

const base = process.argv[2] || "http://127.0.0.1:3510"
const html = await fetch(base + "/").then((r) => r.text())
const b = (s) => Buffer.byteLength(s)

const scriptRe = /<script\b[^>]*>[\s\S]*?<\/script>/gi
const scripts = html.match(scriptRe) || []
const classified = scripts.map((s) => {
  const type = /ld\+json/i.test(s)
    ? "jsonld"
    : /__next_f/.test(s)
      ? "next_f"
      : /gtag-init|dataLayer|gtag\/js/.test(s)
        ? "gtag"
        : "other"
  return { type, bytes: b(s), preview: s.slice(0, 80).replace(/\s+/g, " ") }
})
function sum(type) {
  const items = classified.filter((x) => x.type === type)
  return { count: items.length, bytes: items.reduce((n, x) => n + x.bytes, 0) }
}

const withoutScripts = html.replace(scriptRe, "")
const imgs = withoutScripts.match(/<img\b[^>]*>/gi) || []
const srcsets = [...html.matchAll(/\s(?:srcSet|srcset|imageSrcSet)="([^"]*)"/gi)].map((m) => m[1])
const preloads = html.match(/<link\b[^>]*rel="preload"[^>]*>/gi) || []
const svgs = withoutScripts.match(/<svg[\s\S]*?<\/svg>/gi) || []
const nextF = classified.filter((x) => x.type === "next_f").map((x) => x.preview)
const flightText = scripts.filter((s) => s.includes("__next_f")).join("")
const flightImages = (flightText.match(/_next\\u002fimage\?url=/g) || []).length
const flightCloudinary = (flightText.match(/res\.cloudinary\.com/g) || []).length
const visibleCloudinary = (withoutScripts.match(/res\.cloudinary\.com/g) || []).length
const uniqueVisible = new Set(
  [...withoutScripts.matchAll(/res\.cloudinary\.com\/[^"'\\\s]+/g)].map((m) => m[0].split("&")[0]),
)

const widthHist = {}
for (const s of srcsets) {
  const n = (s.match(/\s\d+w/g) || []).length
  widthHist[n] = (widthHist[n] || 0) + 1
}

console.log(
  JSON.stringify(
    {
      uncompressed: b(html),
      gzip: gzipSync(html).length,
      scripts: {
        total: { count: scripts.length, bytes: b(scripts.join("")) },
        next_f: sum("next_f"),
        jsonld: sum("jsonld"),
        gtag: sum("gtag"),
        other: sum("other"),
      },
      visibleWithoutScripts: b(withoutScripts),
      imgs: { count: imgs.length, bytes: b(imgs.join("")) },
      srcsets: { count: srcsets.length, bytes: b(srcsets.join("")), widthHist },
      preloads: {
        count: preloads.length,
        bytes: b(preloads.join("")),
        items: preloads.map((p) => p.replace(/\s+/g, " ").slice(0, 160)),
      },
      svgs: { count: svgs.length, bytes: b(svgs.join("")) },
      duplication: {
        visibleCloudinaryMentions: visibleCloudinary,
        uniqueVisibleCloudinary: uniqueVisible.size,
        flightCloudinaryMentions: flightCloudinary,
        flightEscapedNextImage: flightImages,
      },
      gtagStrategy: {
        lazyOnload: /gtag\/js\?id=AW-17616410969/.test(html) && /lazyOnload|strategy/.test(html),
        hasGtagSrc: html.includes("googletagmanager.com/gtag/js?id=AW-17616410969"),
        hasStub: html.includes("gtag-init") && html.includes("dataLayer"),
      },
    },
    null,
    2,
  ),
)
