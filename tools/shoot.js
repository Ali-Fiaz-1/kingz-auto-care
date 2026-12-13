// usage: node shoot.js <out-dir> <width> <height> <plan.json>
// Drives a headless Chrome over its debugging protocol to take full-size screenshots of the local page.
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const [outDir, width, height, planFile] = process.argv.slice(2);
const plan = JSON.parse(fs.readFileSync(planFile, 'utf8'));
const port = 9300 + Math.floor(Math.random() * 500);
const profile = path.join(outDir, 'cdp-profile-' + port);
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new', '--no-first-run', '--hide-scrollbars', '--disable-extensions',
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, `--window-size=${width},${height}`, 'about:blank'
], { stdio: 'ignore' });
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let page;
  for (let i = 0; i < 80 && !page; i++) {
    await wait(250);
    try { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch {}
  }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => (ws.onopen = r));
  let id = 0; const pending = new Map(); const problems = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) pending.get(m.id)?.(m);
    if (m.method === 'Runtime.exceptionThrown') problems.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) problems.push(m.params.response.status + ' ' + m.params.response.url);
  };
  const send = (method, params = {}) => new Promise(r => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable'); await send('Network.enable'); await send('Page.enable');
  const mobile = +width < 700;
  await send('Emulation.setDeviceMetricsOverride', { width: +width, height: +height, deviceScaleFactor: 1, mobile });
  if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await send('Page.navigate', { url: 'http://localhost:8100/' });
  await wait(1000);
  const run = async code => (await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true })).result?.result?.value;
  for (const step of plan) {
    if (step.js) { const v = await run(step.js); if (v !== undefined) console.log(step.name || 'js', JSON.stringify(v)); }
    if (step.wait) await wait(step.wait);
    if (step.shot) {
      const r = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(outDir, step.shot + '.png'), Buffer.from(r.result.data, 'base64'));
    }
  }
  console.log('problems:', problems.length ? problems : 'none');
  ws.close(); chrome.kill(); process.exit(0);
})().catch(e => { console.error(e); chrome.kill(); process.exit(1); });
