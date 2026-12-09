// Screenshot with proper device emulation over the DevTools protocol.
// usage: node cdi-shot.mjs <devtools-port> <url> <width> <out.png> <mobile|desktop> [maxHeight]
import { writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

const [port, url, widthArg, outPath, modeArg, maxHeightArg, yArg, evalArg] = process.argv.slice(2);
const width = Number(widthArg);
const mobile = modeArg === "mobile";
const maxHeight = Number(maxHeightArg ?? 2600);
const offsetY = Number(yArg ?? 0);

const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const page = targets.find((target) => target.type === "page");
const socket = new WebSocket(page.webSocketDebuggerUrl);

let nextId = 0;
const pending = new Map();
socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message);
    pending.delete(message.id);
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
await send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile });
await send("Page.navigate", { url });
await delay(3500);

const rendered = async () => {
  const probe = await send("Runtime.evaluate", {
    expression: "JSON.stringify({ main: document.querySelector('#main')?.children.length ?? 0, title: document.title })",
    returnByValue: true
  });
  return JSON.parse(probe.result.result.value);
};

let state = await rendered();
for (let attempt = 0; attempt < 4 && state.main === 0; attempt += 1) {
  await delay(2000);
  state = await rendered();
}
if (state.main === 0) {
  console.error(`not rendered: ${url} (title: ${state.title})`);
  socket.close();
  process.exit(1);
}

if (evalArg) {
  await send("Runtime.evaluate", { expression: evalArg, awaitPromise: true });
  await delay(700);
}

const metrics = await send("Runtime.evaluate", {
  expression: "JSON.stringify({ height: document.documentElement.scrollHeight, width: document.documentElement.scrollWidth })",
  returnByValue: true
});
const { height: contentHeight, width: contentWidth } = JSON.parse(metrics.result.result.value);
const height = Math.min(contentHeight - offsetY, maxHeight);

const shot = await send("Page.captureScreenshot", {
  format: "png",
  captureBeyondViewport: true,
  clip: { x: 0, y: offsetY, width, height, scale: 1 }
});
await writeFile(outPath, Buffer.from(shot.result.data, "base64"));
console.log(`saved ${outPath} ${width}x${height} (content ${contentWidth}x${contentHeight})`);
socket.close();
