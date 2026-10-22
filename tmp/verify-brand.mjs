const base = process.argv[2] || "http://127.0.0.1:3000"
const pages = ["/", "/about", "/contact", "/blog", "/activities", "/activities/quad-1-jour-marrakech-agafay"]

function pick(html, re) {
  return [...html.matchAll(re)].map((m) => m[0]).slice(0, 3)
}

const pagesOut = {}
for (const p of pages) {
  const html = await fetch(base + p).then((r) => r.text())
  pagesOut[p] = {
    og: pick(html, /property="og:image"[^>]*content="[^"]+"/g),
    twitter: pick(html, /name="twitter:image"[^>]*content="[^"]+"/g),
    icon: pick(html, /rel="(?:shortcut )?icon"[^>]*>/g),
    apple: pick(html, /rel="apple-touch-icon"[^>]*>/g),
    logoPng: html.includes("/logo.png") || html.includes("%2Flogo.png"),
    logoSvg: html.includes("logo.svg"),
    favicon: html.includes("favicon.ico"),
    ogImage: html.includes("og-image.jpg"),
    jsonLdHasLogoPng: html.includes("logo.png"),
  }
}

const files = {}
for (const f of ["/logo.png", "/og-image.jpg", "/favicon.ico", "/manifest.webmanifest"]) {
  const r = await fetch(base + f)
  files[f] = {
    status: r.status,
    type: r.headers.get("content-type"),
    bytes: Number(r.headers.get("content-length")),
  }
}

console.log(JSON.stringify({ pages: pagesOut, files }, null, 2))
