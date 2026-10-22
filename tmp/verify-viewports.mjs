import { spawn } from "node:child_process"
import http from "node:http"

const BASE = process.argv[2] || "http://127.0.0.1:3482"
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
const PORT = 9231

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

function getJson(url) {
  return new Promise((resolve, reject) => {
    http
      .get(url, (res) => {
        let data = ""
        res.on("data", (c) => (data += c))
        res.on("end", () => resolve(JSON.parse(data)))
      })
      .on("error", reject)
  })
}

class CdpClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl
    this.id = 0
    this.pending = new Map()
  }
  async connect() {
    this.ws = new WebSocket(this.wsUrl)
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve)
      this.ws.addEventListener("error", reject)
    })
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data)
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id)
        this.pending.delete(msg.id)
        if (msg.error) reject(new Error(JSON.stringify(msg.error)))
        else resolve(msg.result)
      }
    })
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id
    const payload = { id, method, params }
    if (sessionId) payload.sessionId = sessionId
    const pr = new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject })
    })
    this.ws.send(JSON.stringify(payload))
    return pr
  }
  close() {
    this.ws.close()
  }
}

const chrome = spawn(
  CHROME,
  [
    `--remote-debugging-port=${PORT}`,
    "--headless=new",
    "--incognito",
    "--disable-extensions",
    "--no-first-run",
    "--disable-gpu",
    `--user-data-dir=${process.env.TEMP}\\ra-hero-vp`,
    "about:blank",
  ],
  { stdio: "ignore" },
)

await sleep(1800)

try {
  const tabs = await getJson(`http://127.0.0.1:${PORT}/json/list`)
  const page = tabs.find((t) => t.type === "page") || tabs[0]
  const client = new CdpClient(page.webSocketDebuggerUrl)
  await client.connect()
  const { sessionId } = await client.send("Target.attachToTarget", { targetId: page.id, flatten: true })
  const s = (method, params) => client.send(method, params, sessionId)
  await s("Page.enable")
  await s("Runtime.enable")

  async function snapshot(width, height, dpr, path = "/") {
    await s("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: dpr,
      mobile: width < 800,
    })
    await s("Page.navigate", { url: BASE + path })
    await sleep(2500)
    const r = await s("Runtime.evaluate", {
      expression: `(() => {
        const heroImg = document.querySelector('img[alt*="Agafay"]')
        const h1 = document.querySelector('h1')
        const cta = [...document.querySelectorAll('a')].find(a => /Explorer les Aventures/i.test(a.textContent || ''))
        const wa = [...document.querySelectorAll('a')].find(a => /WhatsApp/i.test(a.textContent || '') || (a.href || '').includes('wa.me'))
        const nav = document.querySelector('header, nav, a[href="/"]')
        const activity = document.querySelector('a[href*="/activities/"]')
        const sticky = document.querySelector('[class*="fixed"][class*="bottom"]')
        const form = document.querySelector('form')
        const box = (el) => el && {
          text: (el.textContent || '').trim().slice(0, 80),
          href: el.href || el.getAttribute('href'),
          w: Math.round(el.getBoundingClientRect().width),
          h: Math.round(el.getBoundingClientRect().height),
          visible: !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length),
        }
        return {
          viewport: { width: window.innerWidth, height: window.innerHeight },
          hero: heroImg && {
            complete: heroImg.complete,
            w: Math.round(heroImg.getBoundingClientRect().width),
            h: Math.round(heroImg.getBoundingClientRect().height),
            opacity: getComputedStyle(heroImg).opacity,
            transform: getComputedStyle(heroImg).transform,
          },
          h1: box(h1),
          cta: box(cta),
          wa: box(wa),
          nav: !!nav,
          activity: box(activity),
          sticky: !!sticky,
          form: form && { fields: [...form.querySelectorAll('input, textarea, select, button')].map(el => el.name || el.id || el.type).slice(0, 12) },
        }
      })()`,
      returnByValue: true,
    })
    return r.result?.value
  }

  const mobileHome = await snapshot(412, 823, 2.625, "/")
  const desktopHome = await snapshot(1280, 800, 1, "/")
  const mobileActivity = await snapshot(412, 823, 2.625, "/activities/quad-1-jour-marrakech-agafay")
  const desktopActivity = await snapshot(1280, 800, 1, "/activities/quad-1-jour-marrakech-agafay")
  console.log(JSON.stringify({ mobileHome, desktopHome, mobileActivity, desktopActivity }, null, 2))
  client.close()
} finally {
  chrome.kill()
}
