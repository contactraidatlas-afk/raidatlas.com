import { spawn } from "node:child_process"
import fs from "node:fs"
import http from "node:http"

const BASE = process.argv[2] || "http://127.0.0.1:3480"
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
const PORT = 9229
const OUT = "tmp/hero-runtime.json"

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

function getJson(url) {
  return new Promise((resolve, reject) => {
    http
      .get(url, (res) => {
        let data = ""
        res.on("data", (c) => (data += c))
        res.on("end", () => {
          try {
            resolve(JSON.parse(data))
          } catch {
            reject(new Error("JSON parse failed for " + url + ": " + data.slice(0, 200)))
          }
        })
      })
      .on("error", reject)
  })
}

class CdpClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl
    this.ws = null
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
    `--user-data-dir=${process.env.TEMP}\\ra-hero-cdp`,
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

  const { sessionId } = await client.send("Target.attachToTarget", {
    targetId: page.id,
    flatten: true,
  })
  const s = (method, params) => client.send(method, params, sessionId)

  await s("Page.enable")
  await s("Runtime.enable")
  await s("Network.enable")
  await s("Emulation.setDeviceMetricsOverride", {
    width: 412,
    height: 823,
    deviceScaleFactor: 2.625,
    mobile: true,
  })
  await s("Network.setCacheDisabled", { cacheDisabled: true })

  await s("Page.navigate", { url: BASE + "/" })
  await sleep(4000)

  const runtime = await s("Runtime.evaluate", {
    expression: `(async () => {
      const img = document.querySelector('img[alt*="Agafay"]') || document.querySelector('img[data-nimg="fill"]')
      const wrap = document.querySelector('.hero-kenburns')
      const section = document.querySelector('section.relative')
      const overlay = section ? section.querySelector('.z-10') : null
      const cs = img ? getComputedStyle(img) : null
      const wrapCs = wrap ? getComputedStyle(wrap) : null
      const overlayCs = overlay ? getComputedStyle(overlay) : null
      const entries = performance.getEntriesByType('largest-contentful-paint')
      const nav = performance.getEntriesByType('navigation')[0]
      const resources = performance.getEntriesByType('resource')
      const heroRes = resources.filter(r => /1_pawkve|_next\\/image/.test(r.name))
      observerExists: true
      return {
        readyState: document.readyState,
        img: img && {
          complete: img.complete,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          currentSrc: img.currentSrc,
          decoding: img.getAttribute('decoding'),
          fetchPriority: img.getAttribute('fetchpriority') || img.fetchPriority,
          loading: img.getAttribute('loading'),
          sizes: img.getAttribute('sizes'),
          srcset: (img.getAttribute('srcset') || '').slice(0, 500),
          widthAttr: img.getAttribute('width'),
          heightAttr: img.getAttribute('height'),
          clientWidth: img.clientWidth,
          clientHeight: img.clientHeight,
        },
        imgStyle: cs && {
          opacity: cs.opacity,
          transform: cs.transform,
          visibility: cs.visibility,
          display: cs.display,
          objectFit: cs.objectFit,
          position: cs.position,
          willChange: cs.willChange,
          filter: cs.filter,
          contentVisibility: cs.contentVisibility,
        },
        wrapStyle: wrapCs && {
          opacity: wrapCs.opacity,
          transform: wrapCs.transform,
          animationName: wrapCs.animationName,
          animationDuration: wrapCs.animationDuration,
          animationPlayState: wrapCs.animationPlayState,
          willChange: wrapCs.willChange,
          visibility: wrapCs.visibility,
        },
        overlayStyle: overlayCs && {
          opacity: overlayCs.opacity,
          background: overlayCs.backgroundImage || overlayCs.background,
          zIndex: overlayCs.zIndex,
        },
        lcpEntries: entries.map(e => ({
          startTime: e.startTime,
          size: e.size,
          url: e.url,
        })),
        nav: nav && {
          ttfb: nav.responseStart,
          dcl: nav.domContentLoadedEventEnd,
          load: nav.loadEventEnd,
        },
        heroResources: heroRes.slice(0, 6).map(r => ({
          name: r.name.slice(0, 180),
          duration: r.duration,
          transferSize: r.transferSize,
          decodedBodySize: r.decodedBodySize,
          startTime: r.startTime,
          responseEnd: r.responseEnd,
          initiatorType: r.initiatorType,
        })),
      }
    })()`,
    returnByValue: true,
    awaitPromise: true,
  })

  const value = runtime.result?.value
  fs.writeFileSync(OUT, JSON.stringify(value, null, 2))
  console.log(JSON.stringify(value, null, 2))
  client.close()
} finally {
  chrome.kill()
}
