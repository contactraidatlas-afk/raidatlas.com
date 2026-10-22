import { spawn } from "node:child_process"
import http from "node:http"

const BASE = process.argv[2] || "http://127.0.0.1:3490"
const WAIT_MS = Number(process.argv[3] || 8000)
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
const PORT = 9233
const REQUEST_ID = "11111111-1111-4111-8111-111111111111"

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

const INSTALL = `(() => {
  if (window.__adsProbe) return
  window.__adsProbe = { events: [], gtagType: typeof window.gtag, scriptSrcs: [] }
  const pushEvent = (source, args) => {
    window.__adsProbe.events.push({
      t: performance.now(),
      source,
      args: Array.from(args || []).map((a) => {
        if (a && typeof a === "object") return a
        return a
      }),
    })
  }
  const wrap = () => {
    window.__adsProbe.gtagType = typeof window.gtag
    if (typeof window.gtag === "function" && !window.gtag.__probed) {
      const orig = window.gtag
      const wrapped = function () {
        pushEvent("gtag", arguments)
        return orig.apply(this, arguments)
      }
      wrapped.__probed = true
      window.gtag = wrapped
    }
    window.dataLayer = window.dataLayer || []
    if (!window.dataLayer.__probed) {
      const origPush = window.dataLayer.push.bind(window.dataLayer)
      window.dataLayer.push = function () {
        pushEvent("dataLayer", arguments)
        return origPush.apply(this, arguments)
      }
      window.dataLayer.__probed = true
    }
  }
  wrap()
  const obs = new MutationObserver(() => {
    wrap()
    for (const s of document.querySelectorAll("script[src]")) {
      if (/gtag|googletagmanager/i.test(s.src) && !window.__adsProbe.scriptSrcs.includes(s.src)) {
        window.__adsProbe.scriptSrcs.push(s.src)
      }
    }
  })
  obs.observe(document.documentElement, { childList: true, subtree: true })
  setInterval(wrap, 100)
})()`

const chrome = spawn(
  CHROME,
  [
    `--remote-debugging-port=${PORT}`,
    "--headless=new",
    "--incognito",
    "--disable-extensions",
    "--no-first-run",
    "--disable-gpu",
    `--user-data-dir=${process.env.TEMP}\\ra-ads-probe`,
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
  await s("Page.addScriptToEvaluateOnNewDocument", { source: INSTALL })

  async function snapshot(label) {
    const r = await s("Runtime.evaluate", {
      expression: `JSON.parse(JSON.stringify({
        label: ${JSON.stringify(label)},
        href: location.href,
        gtagType: typeof window.gtag,
        scriptSrcs: (window.__adsProbe && window.__adsProbe.scriptSrcs) || [],
        events: (window.__adsProbe && window.__adsProbe.events) || [],
        pending: sessionStorage.getItem("raidatlas-pending-inquiry"),
        sent: sessionStorage.getItem("raidatlas-ads-inquiry:${REQUEST_ID}"),
      }))`,
      returnByValue: true,
    })
    return r.result?.value
  }

  await s("Page.navigate", { url: BASE + "/" })
  await sleep(WAIT_MS)
  const home = await snapshot("home")

  await s("Runtime.evaluate", {
    expression: `sessionStorage.setItem("raidatlas-pending-inquiry", ${JSON.stringify(REQUEST_ID)})`,
    returnByValue: true,
  })
  await s("Page.navigate", { url: BASE + "/thank-you?request=" + REQUEST_ID })
  await sleep(WAIT_MS)
  const thankYou1 = await snapshot("thank-you-1")

  await s("Page.navigate", { url: BASE + "/thank-you?request=" + REQUEST_ID })
  await sleep(WAIT_MS)
  const thankYou2 = await snapshot("thank-you-2")

  const summarize = (snap) => {
    const events = snap.events || []
    const conversion = events.filter((e) => {
      const args = e.args || []
      return args[0] === "event" && args[1] === "conversion"
    })
    const config = events.filter((e) => argsHasConfig(e.args))
    return {
      href: snap.href,
      gtagType: snap.gtagType,
      scriptSrcs: snap.scriptSrcs,
      pending: snap.pending,
      sent: snap.sent,
      eventCount: events.length,
      configCount: config.length,
      conversionCount: conversion.length,
      conversions: conversion.map((e) => e.args),
      configEvents: config.map((e) => e.args),
    }
  }
  function argsHasConfig(args) {
    return Array.isArray(args) && args[0] === "config"
  }

  console.log(
    JSON.stringify(
      {
        waitMs: WAIT_MS,
        home: summarize(home),
        thankYou1: summarize(thankYou1),
        thankYou2: summarize(thankYou2),
      },
      null,
      2,
    ),
  )
  client.close()
} finally {
  chrome.kill()
}
