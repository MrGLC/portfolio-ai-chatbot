// Capturas del sitio servido (npm run build && npx vite preview) con Chromium headless vía CDP, sin dependencias.
// uso: node scripts/capturas.mjs <chromium> <url-base> <carpeta-capturas> [joya|capturas|todo]
//   joya:     regenera public/media/joya-N.webp (la imagen fija de cada paso, del mismo 3D)
//   capturas: pantallas 1440×900 y 384×832 (es, en, ?para=equipo), public/og.png, LCP y JS cargado
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [chromium, BASE, CAPTURAS, modo = 'todo'] = process.argv.slice(2);
const PUBLIC = new URL('../public/', import.meta.url).pathname;
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const proc = spawn(chromium, [
  '--headless=new', '--remote-debugging-port=9333', '--no-first-run', '--no-default-browser-check',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--mute-audio',
  `--user-data-dir=${join(tmpdir(), 'capturas-perfil')}`, 'about:blank',
], { stdio: 'ignore' });

let ws;
for (let i = 0; i < 50 && !ws; i++) {
  await esperar(200);
  try {
    const p = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((x) => x.type === 'page');
    if (p) ws = new WebSocket(p.webSocketDebuggerUrl);
  } catch {}
}
await new Promise((r) => ws.addEventListener('open', r));
let n = 0;
const pend = new Map();
const errores = [];
ws.addEventListener('message', (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pend.has(d.id)) return pend.get(d.id)(d), pend.delete(d.id);
  if (d.method === 'Runtime.exceptionThrown') errores.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text);
  if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errores.push(d.params.args.map((a) => a.value ?? a.description).join(' '));
});
const cdp = (method, params = {}) =>
  new Promise((r) => { const id = ++n; pend.set(id, r); ws.send(JSON.stringify({ id, method, params })); })
    .then((d) => { if (d.error) throw new Error(`${method}: ${d.error.message}`); return d.result; });
const ev = async (expr) => (await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.value;

await cdp('Page.enable');
await cdp('Runtime.enable');

async function abrir(url, w, h, movil = false) {
  await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: movil });
  await cdp('Page.navigate', { url });
  for (let i = 0; i < 50; i++) { await esperar(100); if ((await ev('document.readyState')) === 'complete') break; }
  await esperar(800);
}
const foto = async (archivo, extra = {}) =>
  writeFileSync(archivo, Buffer.from((await cdp('Page.captureScreenshot', { format: 'png', ...extra })).data, 'base64'));

if (modo === 'joya' || modo === 'todo') {
  await abrir(`${BASE}/?lang=es`, 1440, 900);
  await ev(`document.getElementById('metodo').scrollIntoView(); true`);
  for (let i = 0; i < 60; i++) { await esperar(250); if (await ev(`!!document.querySelector('.gem-slot canvas')`)) break; }
  await esperar(2500);
  for (let p = 0; p < 5; p++) {
    await ev(`document.querySelectorAll('.steps button')[${p}].click(); true`);
    await esperar(1800);
    const clip = await ev(`(() => { const b = document.querySelector('.gem-slot').getBoundingClientRect(); return {x:b.x,y:b.y+scrollY,width:b.width,height:b.height,scale:1}; })()`);
    const { data } = await cdp('Page.captureScreenshot', { format: 'webp', quality: 80, clip });
    writeFileSync(join(PUBLIC, 'media', `joya-${p + 1}.webp`), Buffer.from(data, 'base64'));
  }
  console.log('joya: canvas 3D presente =', await ev(`!!document.querySelector('.gem-slot canvas')`));
}

if (modo === 'capturas' || modo === 'todo') {
  const vistas = [['es', ''], ['en', ''], ['es', 'para=equipo&'], ['en', 'para=equipo&']];
  for (const [w, h] of [[1440, 900], [384, 832]]) {
    for (const [lang, q] of vistas) {
      await abrir(`${BASE}/?${q}lang=${lang}`, w, h, w < 500);
      await foto(join(CAPTURAS, `T-2874-${q ? 'equipo-' : ''}${lang}-${w}.png`));
    }
    await abrir(`${BASE}/?lang=es`, w, h, w < 500);
    const alto = await ev('document.documentElement.scrollHeight');
    await ev(`document.getElementById('metodo').scrollIntoView(); true`);
    await esperar(w < 500 ? 800 : 4000);
    await foto(join(CAPTURAS, `T-2874-metodo-es-${w}.png`));
    await ev('scrollTo(0,0); true');
    await esperar(300);
    await foto(join(CAPTURAS, `T-2874-completa-es-${w}.png`), { captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: alto, scale: 1 } });
  }
  await abrir(`${BASE}/?lang=es`, 1200, 630);
  await foto(join(PUBLIC, 'og.png'));

  await cdp('Network.enable');
  await cdp('Network.setCacheDisabled', { cacheDisabled: true });
  const LCP = `new Promise(r => new PerformanceObserver(l => { const e = l.getEntries().at(-1); r({ms: Math.round(e.startTime), el: e.element?.tagName}); }).observe({type:'largest-contentful-paint', buffered:true}))`;
  const CARGADO = `performance.getEntriesByType('resource').filter(e => /\\.(js|mp4|webp)$/.test(e.name)).map(e => e.name.split('/').pop() + ' ' + Math.round(e.transferSize/1024) + 'KB')`;
  await abrir(`${BASE}/?lang=es`, 1440, 900);
  console.log('escritorio', JSON.stringify({ lcp: await ev(LCP), cargado: await ev(CARGADO) }));
  await abrir(`${BASE}/?lang=es`, 384, 832, true);
  const lcp = await ev(LCP);
  await ev(`document.getElementById('metodo').scrollIntoView(); true`);
  await esperar(1500);
  console.log('movil', JSON.stringify({ lcp, cargadoTrasBajarAlMetodo: await ev(CARGADO) }));
}
console.log('errores de consola:', JSON.stringify(errores));
ws.close();
proc.kill();
process.exit(0);
