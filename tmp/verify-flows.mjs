const base = process.argv[2] || "http://127.0.0.1:3482"

async function page(path) {
  const res = await fetch(base + path)
  const html = await res.text()
  return { path, status: res.status, html }
}

const home = await page("/")
const activities = await page("/activities")
const quad = await page("/activities/quad-1-jour-marrakech-agafay")
const contact = await page("/contact")

function has(html, re) {
  return re.test(html)
}

console.log(
  JSON.stringify(
    {
      home: {
        status: home.status,
        hero: home.html.includes("1_pawkve"),
        kenBurns: home.html.includes("hero-kenburns"),
        youtube: /youtube|ytimg|kr0WuXVkSto/i.test(home.html),
        h1: home.html.includes("Raids Quad et Buggy au Maroc"),
        ctaActivities: home.html.includes('href="/activities"'),
        whatsapp: home.html.includes("wa.me/+212601921044"),
        quadLink: home.html.includes("/activities/quad-1-jour-marrakech-agafay"),
        buggyLink: home.html.includes("raid-buggy-1-jour"),
        gtag: home.html.includes("AW-17616410969"),
        nav: home.html.includes("Raid Atlas") || home.html.includes("logo"),
        fetchPriority: /fetchpriority="high"/i.test(home.html) || /fetchPriority="high"/.test(home.html),
      },
      activities: {
        status: activities.status,
        listing: activities.html.includes("quad-1-jour") || activities.html.includes("/activities/"),
      },
      quad: {
        status: quad.status,
        email: /email/i.test(quad.html),
        whatsapp: quad.html.includes("WhatsApp") || quad.html.includes("wa.me"),
        reserve: /réserver|reserver|demande|devis|form/i.test(quad.html),
        nameField: /name="name"|id="name"|Nom/i.test(quad.html),
      },
      contact: {
        status: contact.status,
        form: /<form/i.test(contact.html),
      },
    },
    null,
    2,
  ),
)
