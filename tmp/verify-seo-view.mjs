import { spawn } from "node:child_process"
import http from "node:http"

const BASE = "http://127.0.0.1:3520"
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
const PORT = 9244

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

const chrome = spawn(CHROME, [`--remote-debugging-port=${PORT}`, "--headless=new", "--disable-gpu", "--user-data-dir=" + process.env.TEMP + "\\ra-seo-view"], {
  stdio: "ignore",
})
await sleep(1200)
try {
  const tabs = await getJson(`http://127.0.0.1:${PORT}/json`)
  const page = tabs.find((t) => t.type === "page") || tabs[0]
  const client = new CdpClient(page.webSocketDebuggerUrl)
  await client.connect()
  const { sessionId } = await client.send("Target.attachToTarget", { targetId: page.id, flatten: true })
  const s = (method, params) => client.send(method, params, sessionId)
  await s("Page.enable")
  await s("Runtime.enable")

  async function snapshot(width, height, path) {
    await s("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: width < 800 ? 2.625 : 1,
      mobile: width < 800,
    })
    await s("Page.navigate", { url: BASE + path })
    await sleep(2500)
    const r = await s("Runtime.evaluate", {
      expression: `(() => {
        const h1 = document.querySelector('h1')
        const form = document.querySelector('form, [class*="booking"], input[type="email"]')
        const wa = [...document.querySelectorAll('a')].find(a => (a.href || '').includes('wa.me'))
        const jumpQuad = document.querySelector('a[href="#raids-quad"]')
        const jumpBuggy = document.querySelector('a[href="#raids-buggy"]')
        const quadH2 = document.querySelector('#raids-quad h2')
        const buggyH2 = document.querySelector('#raids-buggy h2')
        const booking = document.querySelector('input, textarea, select')
        const box = (el) => el && {
          text: (el.textContent || '').trim().slice(0, 90),
          w: Math.round(el.getBoundingClientRect().width),
          h: Math.round(el.getBoundingClientRect().height),
        }
        return {
          h1: box(h1),
          jumpQuad: box(jumpQuad),
          jumpBuggy: box(jumpBuggy),
          quadH2: box(quadH2),
          buggyH2: box(buggyH2),
          wa: !!(wa && (wa.offsetWidth || wa.getClientRects().length)),
          booking: !!booking,
          overflowX: document.documentElement.scrollWidth > window.innerWidth + 2,
        }
      })()`,
      returnByValue: true,
    })
    return r.result?.value
  }

  const result = {
    activitiesMobile: await snapshot(412, 823, "/activities"),
    activitiesDesktop: await snapshot(1280, 800, "/activities"),
    buggy1Mobile: await snapshot(412, 823, "/activities/raid-buggy-1-jour"),
    buggy5Mobile: await snapshot(412, 823, "/activities/raid-buggy-5-jours-4-nuits-ouarzazate-chegaga-agafay"),
  }
  console.log(JSON.stringify(result, null, 2))
  client.close()
} finally {
  chrome.kill()
}
