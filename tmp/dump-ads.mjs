import { spawn } from "node:child_process"
import http from "node:http"

const BASE = process.argv[2]
const WAIT_MS = Number(process.argv[3] || 8000)
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
const PORT = 9234
const REQUEST_ID = "11111111-1111-4111-8111-111111111111"

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const getJson = (url) =>
  new Promise((resolve, reject) => {
    http
      .get(url, (res) => {
        let data = ""
        res.on("data", (c) => (data += c))
        res.on("end", () => resolve(JSON.parse(data)))
      })
      .on("error", reject)
  })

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

const INSTALL = `
window.dataLayer = window.dataLayer || [];
window.__probeEvents = [];
const _push = window.dataLayer.push.bind(window.dataLayer);
window.dataLayer.push = function() {
  try { window.__probeEvents.push({ t: performance.now(), args: Array.from(arguments) }); } catch (e) {}
  return _push.apply(this, arguments);
};
`

const chrome = spawn(
  CHROME,
  [
    `--remote-debugging-port=${PORT}`,
    "--headless=new",
    "--incognito",
    "--disable-extensions",
    "--no-first-run",
    `--user-data-dir=${process.env.TEMP}\\ra-ads-dump`,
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
  const s = (m, p) => client.send(m, p, sessionId)
  await s("Page.enable")
  await s("Runtime.enable")
  await s("Page.addScriptToEvaluateOnNewDocument", { source: INSTALL })

  const evalJson = async (expression) => {
    const r = await s("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: false })
    return r.result?.value
  }

  await s("Page.navigate", { url: BASE + "/" })
  await sleep(WAIT_MS)
  const home = await evalJson(`({
    href: location.href,
    gtag: typeof window.gtag,
    scripts: [...document.scripts].map(s => s.src).filter(s => /gtag|googletagmanager/i.test(s)),
    dataLayer: (window.dataLayer || []).map(x => x),
    probe: window.__probeEvents || [],
  })`)

  await evalJson(`sessionStorage.setItem("raidatlas-pending-inquiry", "${REQUEST_ID}")`)
  await s("Page.navigate", { url: BASE + "/thank-you?request=" + REQUEST_ID })
  await sleep(WAIT_MS)
  const t1 = await evalJson(`({
    href: location.href,
    gtag: typeof window.gtag,
    scripts: [...document.scripts].map(s => s.src).filter(s => /gtag|googletagmanager/i.test(s)),
    dataLayer: (window.dataLayer || []).map(x => x),
    probe: window.__probeEvents || [],
    pending: sessionStorage.getItem("raidatlas-pending-inquiry"),
    sent: sessionStorage.getItem("raidatlas-ads-inquiry:${REQUEST_ID}"),
  })`)

  await s("Page.navigate", { url: BASE + "/thank-you?request=" + REQUEST_ID })
  await sleep(WAIT_MS)
  const t2 = await evalJson(`({
    href: location.href,
    gtag: typeof window.gtag,
    dataLayer: (window.dataLayer || []).map(x => x),
    probe: window.__probeEvents || [],
    pending: sessionStorage.getItem("raidatlas-pending-inquiry"),
    sent: sessionStorage.getItem("raidatlas-ads-inquiry:${REQUEST_ID}"),
  })`)

  console.log(JSON.stringify({ home, t1, t2 }, null, 2))
  client.close()
} finally {
  chrome.kill()
}
