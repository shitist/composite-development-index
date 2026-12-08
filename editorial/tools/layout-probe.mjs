// Layout and console probe over the DevTools protocol.
// usage: node cdi-layout-probe.mjs <devtools-port> <url> <width> [mobile]
import { setTimeout as delay } from "node:timers/promises";

const [port, url, widthArg, mobileArg] = process.argv.slice(2);
const width = Number(widthArg ?? 390);

const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const page = targets.find((target) => target.type === "page");
const socket = new WebSocket(page.webSocketDebuggerUrl);

let nextId = 0;
const pending = new Map();
const problems = [];

socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message);
    pending.delete(message.id);
    return;
  }
  if (message.method === "Runtime.exceptionThrown") {
    problems.push(`exception: ${message.params.exceptionDetails.text} ${message.params.exceptionDetails.exception?.description ?? ""}`);
  }
  if (message.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(message.params.type)) {
    problems.push(`console.${message.params.type}: ${message.params.args.map((a) => a.value ?? a.description).join(" ")}`);
  }
  if (message.method === "Log.entryAdded" && ["error", "warning"].includes(message.params.entry.level)) {
    problems.push(`log.${message.params.entry.level}: ${message.params.entry.text} ${message.params.entry.url ?? ""}`);
  }
});

await new Promise((resolve) => socket.addEventListener("open", resolve));
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const id = ++nextId;
    pending.set(id, resolve);
    socket.send(JSON.stringify({ id, method, params }));
  });

await send("Page.enable");
await send("Runtime.enable");
await send("Log.enable");
await send("Emulation.setDeviceMetricsOverride", {
  width,
  height: 900,
  deviceScaleFactor: 1,
  mobile: mobileArg === "mobile"
});
await send("Page.navigate", { url });
await delay(3500);

const expression = `(() => {
  const viewport = document.documentElement.clientWidth;
  const offenders = [];
  for (const element of document.querySelectorAll("body *")) {
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;
    if (rect.right > viewport + 1 || rect.left < -1) {
      offenders.push({
        tag: element.tagName.toLowerCase(),
        cls: String(element.className ?? "").slice(0, 48),
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        width: Math.round(rect.width)
      });
    }
  }
  return JSON.stringify({
    viewport,
    scrollWidth: document.documentElement.scrollWidth,
    bodyScrollWidth: document.body.scrollWidth,
    offenders: offenders.slice(0, 20)
  });
})()`;

const evaluated = await send("Runtime.evaluate", { expression, returnByValue: true });
console.log(evaluated.result?.result?.value ?? JSON.stringify(evaluated));
console.log(problems.length ? `problems:\n  ${problems.join("\n  ")}` : "problems: none");
socket.close();
