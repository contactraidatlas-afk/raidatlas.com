import { readFileSync } from "node:fs"

const files = {
  home: ".next/server/app/index.html",
  activities: ".next/server/app/activities.html",
  buggy1: ".next/server/app/activities/raid-buggy-1-jour.html",
  buggy3: ".next/server/app/activities/raid-buggy-3-jours-2-nuits.html",
  buggy4: ".next/server/app/activities/raid-buggy-4-jours-3-nuits.html",
  buggy5: ".next/server/app/activities/raid-buggy-5-jours-4-nuits-ouarzazate-chegaga-agafay.html",
  quad1: ".next/server/app/activities/quad-1-jour-marrakech-agafay.html",
  quad5: ".next/server/app/activities/raid-quad-5-jours-4-nuits-ouarzazate-chegaga-agafay.html",
  guide: ".next/server/app/blog/guide-complet-raid-quad-maroc-atlas-agafay.html",
  landscapes: ".next/server/app/blog/top-5-paysages-incontournables-raid-maroc.html",
}

function meta(html, attr, value) {
  const re = new RegExp(`<meta[^>]*${attr}="${value}"[^>]*>`, "i")
  const tag = html.match(re)?.[0] || html.match(new RegExp(`<meta[^>]*${attr}='${value}'[^>]*>`, "i"))?.[0] || ""
  return tag.match(/content="([^"]*)"/)?.[1] || tag.match(/content='([^']*)'/)?.[1] || null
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
      return { parseError: m[1].slice(0, 80) }
    }
  })
}

function tripName(ld) {
  const trip = ld.find((j) => j["@type"] === "TouristTrip" || (Array.isArray(j["@type"]) && j["@type"].includes("TouristTrip")))
  return trip?.name || null
}

const out = {}
for (const [key, path] of Object.entries(files)) {
  const html = readFileSync(path, "utf8")
  const ld = jsonLd(html)
  out[key] = {
    title: html.match(/<title>([^<]+)<\/title>/)?.[1],
    description: meta(html, "name", "description"),
    canonical: canonical(html),
    h1: h1(html),
    ogTitle: meta(html, "property", "og:title"),
    ogDesc: meta(html, "property", "og:description"),
    ogImage: meta(html, "property", "og:image"),
    twitterTitle: meta(html, "name", "twitter:title"),
    jsonLdTypes: ld.map((j) => j["@type"] || j.parseError),
    tripName: tripName(ld),
    jsonLdCount: ld.length,
    toutCompris: /tout compris/i.test(html),
    sahara: /Sahara/i.test(html),
    ouarzazate: /Ouarzazate/i.test(html),
    chegaga: /Chegaga/i.test(html),
    zagora: /Zagora/i.test(html),
    ounagha: /Ounagha/i.test(html),
    ads: html.includes("AW-17616410969"),
    whatsapp: html.includes("wa.me/+212601921044") || html.includes("wa.me/212601921044"),
    links: {
      activities: html.includes("/activities"),
      buggy1: html.includes("/activities/raid-buggy-1-jour"),
      buggy3: html.includes("/activities/raid-buggy-3-jours-2-nuits"),
      buggy5: html.includes("/activities/raid-buggy-5-jours-4-nuits-ouarzazate-chegaga-agafay"),
      quad1: html.includes("/activities/quad-1-jour-marrakech-agafay"),
      quad5: html.includes("/activities/raid-quad-5-jours-4-nuits-ouarzazate-chegaga-agafay"),
    },
  }
}

console.log(JSON.stringify(out, null, 2))

function snip(html, re, n = 3) {
  const outSnips = []
  const r = new RegExp(re, "gi")
  let m
  while ((m = r.exec(html)) && outSnips.length < n) {
    const i = Math.max(0, m.index - 90)
    outSnips.push(html.slice(i, m.index + m[0].length + 140).replace(/\s+/g, " ").trim())
  }
  return outSnips
}

function uniqueHrefs(html) {
  return [...html.matchAll(/href="(\/activities\/[^"]+)"/g)]
    .map((m) => m[1])
    .filter((v, i, a) => a.indexOf(v) === i)
}

const extra = {}
for (const [key, path] of Object.entries({
  guide: files.guide,
  landscapes: files.landscapes,
  buggy3: files.buggy3,
  buggy4: files.buggy4,
  buggy5: files.buggy5,
  quad5: files.quad5,
  quad1: files.quad1,
})) {
  const html = readFileSync(path, "utf8")
  extra[key] = {
    hrefs: uniqueHrefs(html),
    sahara: snip(html, "Sahara"),
    faq: snip(html, "d.marre . Ouarzazate|D.?o.? part le raid"),
    notIncludedEmpty: /Non inclus[\s\S]{0,80}<\/h3>\s*<\/div>/i.test(html) || /notIncluded/.test(html),
  }
}
console.log("---SNIPS---")
console.log(JSON.stringify(extra, null, 2))
