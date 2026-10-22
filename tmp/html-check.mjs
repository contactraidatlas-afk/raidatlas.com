const html = await fetch("http://127.0.0.1:3470/").then((r) => r.text())
const activity = await fetch("http://127.0.0.1:3470/activities/quad-1-jour-marrakech-agafay").then((r) =>
  r.text(),
)
console.log(
  JSON.stringify(
    {
      logoPng: html.includes("/logo.png") || html.includes("%2Flogo.png"),
      logoSvgNav: /alt="Raid Atlas Logo"[\s\S]{0,400}logo\.svg/.test(html),
      logoLazy: /alt="Raid Atlas Logo"[\s\S]{0,400}loading="lazy"/.test(html),
      fetchPriority: html.includes("fetchpriority") || html.includes("fetchPriority"),
      youtubeSsr: html.includes("youtube.com/embed"),
      heroPoster: html.includes("1_pawkve"),
      gtag: html.includes("AW-17616410969"),
      whatsapp: html.includes("wa.me/+212601921044"),
      activities: html.includes("/activities"),
      quadLink: html.includes("quad-1-jour-marrakech-agafay"),
      h1: html.includes("Raids Quad et Buggy au Maroc"),
      bookingEmail: activity.includes("Réserver par Email"),
      bookingWa: activity.includes("Réserver via WhatsApp"),
    },
    null,
    2,
  ),
)
