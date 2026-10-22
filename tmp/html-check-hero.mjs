const base = process.argv[2] || "http://127.0.0.1:3514"
const html = await fetch(base + "/").then((r) => r.text())
const activity = await fetch(base + "/activities/quad-1-jour-marrakech-agafay").then((r) =>
  r.text(),
)
const thankYou = await fetch(base + "/thank-you").then((r) => r.text())
console.log(
  JSON.stringify(
    {
      youtube: html.includes("youtube") || html.includes("ytimg") || html.includes("kr0WuXVkSto"),
      heroImage: html.includes("1_pawkve"),
      fetchPriority: /fetchpriority="high"/i.test(html),
      heroPreload: /rel="preload"[^>]*1_pawkve|1_pawkve[^>]*rel="preload"/i.test(html) || html.includes("1_pawkve.jpg"),
      kenBurns: html.includes("hero-kenburns"),
      belowFold: html.includes("home-below-fold"),
      gtagId: html.includes("AW-17616410969"),
      gtagLazy: /gtag\/js\?id=AW-17616410969/.test(html),
      gtagStub: html.includes("gtag-init") && html.includes("dataLayer"),
      conversionLabel: thankYou.includes("lK0-CNj_rawbENmylNBB") || html.includes("lK0-CNj_rawbENmylNBB"),
      whatsapp: html.includes("wa.me/+212601921044"),
      activities: html.includes("/activities"),
      quadLink: html.includes("quad-1-jour-marrakech-agafay"),
      buggyLink: html.includes("raid-buggy-1-jour"),
      h1: html.includes("Raids Quad et Buggy au Maroc"),
      canonical: html.includes('rel="canonical"') && html.includes("raidatlas.com"),
      jsonld: html.includes("application/ld+json"),
      sticky: html.includes("StickyButtons") || html.includes("Réserver") || html.includes("tel:+212"),
      bookingEmail: activity.includes("Email"),
      bookingWa: activity.includes("WhatsApp"),
      htmlBytes: Buffer.byteLength(html),
    },
    null,
    2,
  ),
)
