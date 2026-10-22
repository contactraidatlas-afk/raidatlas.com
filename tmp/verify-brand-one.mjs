const url = process.argv[2] || "http://127.0.0.1:3000/activities/quad-1-jour-marrakech-agafay"
const r = await fetch(url)
const html = await r.text()
console.log(
  JSON.stringify(
    {
      status: r.status,
      len: html.length,
      start: html.slice(0, 180),
      og: [...html.matchAll(/property="og:image"[^>]*content="[^"]+"/g)].map((m) => m[0]),
      icon: html.includes("favicon.ico"),
      logo: html.includes("logo.png"),
      error: html.includes("Application error") || html.includes("__next_error") || html.includes("Unhandled Runtime"),
    },
    null,
    2,
  ),
)
