// Temporary verification harness: loads the studio, switches through all species,
// captures a screenshot of each and reports scene buffer sizes + JS errors.
import fs from 'node:fs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const list = await (await fetch('http://127.0.0.1:9333/json/list')).json();
const page = list.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
const errs = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown')
    errs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error')
    errs.push('console.error: ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
};
const send = (method, params = {}) =>
  new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) errs.push('eval: ' + r.result.exceptionDetails.text);
  return r.result?.result?.value;
};
await new Promise((r) => (ws.onopen = r));
await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://127.0.0.1:5500/index.html' });
await sleep(3500);

console.log('title:', await evalJs('document.title'));
for (const key of ['peony', 'sakura', 'wisteria', 'orchid', 'ranunculus']) {
  const t0 = Date.now();
  await evalJs(`document.querySelector('[data-flower="${key}"]').click()`);
  // wait for the close->swap->open transition to finish
  await sleep(5200);
  const info = await evalJs(`(function(){
    const m = FLOWER_META[currentFlower];
    return JSON.stringify({
      flower: currentFlower,
      badge: document.getElementById('badge').textContent,
      pts: B.pts.n, hair: B.hair.n, fil: B.fil.n, conn: B.conn.n,
      phase: bloom.phase, progress: +bloom.progress.toFixed(2),
      ref: document.getElementById('refLink').getAttribute('href')
    });
  })()`);
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`.shots/shot-${key}.png`, Buffer.from(shot.result.data, 'base64'));
  console.log(key, '->', info, `(${Date.now() - t0}ms)`);
}
console.log('errors:', errs.length ? errs : '(none)');
ws.close();
process.exit(0);
