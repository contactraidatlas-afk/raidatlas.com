import { spawn } from "node:child_process"

const url = process.argv[2]
const out = process.argv[3]
const saveAssets = process.argv.includes("--trace")
const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"

const args = [
  "lighthouse",
  url,
  "--only-categories=performance",
  "--form-factor=mobile",
  "--screenEmulation.mobile",
  "--throttling-method=simulate",
  "--output=json",
  `--output-path=${out}`,
  `--chrome-flags=--headless=new --incognito --disable-extensions`,
  `--chrome-path=${chrome}`,
  "--quiet",
]
if (saveAssets) args.push("--save-assets")

const child = spawn("npx", args, { stdio: "inherit", shell: true })
child.on("exit", (code) => process.exit(code ?? 1))
