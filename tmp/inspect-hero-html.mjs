const base = process.argv[2] || "http://127.0.0.1:3480"
const html = await fetch(base + "/").then((r) => r.text())

const imgMatches = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0])
const heroImgs = imgMatches.filter((tag) => /1_pawkve|fetchpriority="high"|data-nimg="fill"/i.test(tag))
const preloads = [...html.matchAll(/<link\b[^>]*rel="preload"[^>]*>/gi)].map((m) => m[0])
const heroPreloads = preloads.filter((tag) => /1_pawkve|_next\/image/i.test(tag))
const scripts = [...html.matchAll(/<script\b[^>]*>/gi)].map((m) => m[0])
const stylesheets = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/gi)].map((m) => m[0])
const heroSection = html.match(/hero-kenburns[\s\S]{0,1200}/)?.[0]?.slice(0, 1200)

console.log(
  JSON.stringify(
    {
      base,
      htmlBytes: Buffer.byteLength(html),
      youtube: /youtube|ytimg|kr0WuXVkSto/i.test(html),
      heroImageUrl: html.includes("1_pawkve"),
      fetchPriorityHigh: /fetchpriority="high"/i.test(html),
      decodingAsync: /decoding="async"/i.test(html),
      decodingSync: /decoding="sync"/i.test(html),
      loadingLazyOnHero: heroImgs.some((t) => /loading="lazy"/i.test(t)),
      gtag: html.includes("AW-17616410969"),
      kenBurnsClass: html.includes("hero-kenburns"),
      heroImgs: heroImgs.slice(0, 4),
      heroPreloads,
      stylesheetCount: stylesheets.length,
      stylesheets: stylesheets.slice(0, 6),
      scriptSrcs: scripts
        .map((s) => {
          const src = s.match(/src="([^"]+)"/)?.[1]
          const strat = s.match(/data-nscript="([^"]+)"/)?.[1]
          return { src: src?.slice(0, 160), nscript: strat, tag: s.slice(0, 180) }
        })
        .slice(0, 20),
      heroSectionSnippet: heroSection,
    },
    null,
    2,
  ),
)
