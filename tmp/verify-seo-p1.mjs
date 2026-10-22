const base = process.argv[2] || "http://127.0.0.1:3520"

function meta(html, attr, value) {
  const re = new RegExp(`<meta[^>]*${attr}="${value}"[^>]*>`, "i")
  const tag = html.match(re)?.[0] || ""
  return tag.match(/content="([^"]*)"/)?.[1] || null
}

function canonical(html) {
  return html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] || null
}

function h1(html) {
  const m = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)
  return m ? m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() : null
}

function jsonLd(html) {
  return [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => {
    try {
      return JSON.parse(m[1])
    } catch {
      return m[1].slice(0, 80)
    }
  })
}

const pages = [
  "/activities",
  "/activities/raid-buggy-1-jour",
  "/activities/raid-buggy-5-jours-4-nuits-ouarzazate-chegaga-agafay",
  "/activities/raid-buggy-4-jours-3-nuits",
  "/activities/quad-1-jour-marrakech-agafay",
  "/blog/buggy-vs-quad-quelle-aventure-choisir-maroc",
  "/blog/top-5-paysages-incontournables-raid-maroc",
  "/sitemap.xml",
]

const out = {}
for (const p of pages) {
  const r = await fetch(base + p)
  const html = await r.text()
  if (p === "/sitemap.xml") {
    out[p] = {
      status: r.status,
      has1: html.includes("/activities/raid-buggy-1-jour"),
      has5: html.includes("/activities/raid-buggy-5-jours-4-nuits-ouarzazate-chegaga-agafay"),
      hasHub: html.includes(`${new URL(base).origin === "http://127.0.0.1:3520" ? "" : ""}`) || html.includes("/activities"),
      slugRenamed: html.includes("/activities/raid-buggy-1-jour-agafay"),
    }
    continue
  }
  out[p] = {
    status: r.status,
    title: html.match(/<title>([^<]+)<\/title>/)?.[1],
    description: meta(html, "name", "description"),
    canonical: canonical(html),
    h1: h1(html),
    og: meta(html, "property", "og:image") || html.match(/property="og:image"[^>]*content="([^"]+)"/)?.[1],
    jsonLdTypes: jsonLd(html).map((j) => j["@type"] || j),
    hasQuadLink: html.includes("/activities/quad-1-jour-marrakech-agafay"),
    hasBuggy1: html.includes("/activities/raid-buggy-1-jour"),
    hasBuggy5: html.includes("/activities/raid-buggy-5-jours-4-nuits-ouarzazate-chegaga-agafay"),
    hasGtag: html.includes("AW-17616410969"),
    hasWhatsApp: html.includes("wa.me/+212601921044"),
    h2quad: html.includes("Raids quad") || html.includes('id="raids-quad"'),
    h2buggy: html.includes("Raids buggy") || html.includes('id="raids-buggy"'),
  }
}

console.log(JSON.stringify(out, null, 2))
