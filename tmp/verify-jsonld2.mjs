const html = await fetch("http://127.0.0.1:3520/activities/raid-buggy-1-jour").then((r) => r.text())
const idx = html.indexOf("application/ld+json")
console.log({
  firstLd: idx,
  snippet: html.slice(Math.max(0, idx - 80), idx + 200),
  touristInRaw: html.includes('"@type":"TouristTrip"') || html.includes('\\"@type\\":\\"TouristTrip\\"'),
  breadcrumbName: html.includes("Raid Buggy 1 Jour à Agafay depuis Marrakech"),
})
