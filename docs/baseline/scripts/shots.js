// Repeatable reference pictures. Time and randomness are frozen through the switches the site already has
// (self.manualClock, self.manualPage); face films are blocked, so no visitor flies through a picture.
// usage: node shots.js <base url> <out dir> <width> <height> <cards | page keys, comma separated>
const { chromium } = require('playwright'), fs = require('fs');
const [, , BASE, OUT, W, H, WHAT] = process.argv, phone = +W < 700, tag = `${W}x${H}`;
const CARDS = ['about', 'education', 'experience', 'skills', 'projects', 'contact'];
const freeze = () => {
  self.manualClock = true; self.manualPage = true;
  let s = 12345; Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
};
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost' } : undefined });
  const open = async () => {
    const c = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone }), p = await c.newPage();
    p.on('pageerror', e => console.log(tag, 'PAGE ERROR', e.message.slice(0, 160)));
    await p.addInitScript(freeze); await p.route(/\.(mp4|webm)$/, r => r.abort());
    await p.goto(BASE, { waitUntil: 'networkidle' });
    await p.waitForFunction(() => self.dbg && self.step, null, { timeout: 60000 });
    await p.evaluate(() => document.fonts.ready); return p;
  };
  // run the main loop for `sec` seconds in fixed steps, drawing only the last one
  const run = async (p, sec) => { for (let k = 0; k < 4; k++) { await p.evaluate(n => { self.noDraw = true; for (let i = 0; i < n; i++) step(.0125) }, sec * 20); await p.waitForTimeout(120) } await p.evaluate(() => { self.noDraw = false; step(0); step(0) }) };
  const shot = (p, n) => p.screenshot({ path: `${OUT}/${tag}-${n}.png`, animations: 'disabled' });
  if (WHAT === 'cards') {
    const p = await open();
    for (let i = 0; i < 6; i++) { if (i) await p.evaluate(() => dbg.step1(1)); await run(p, 3); const at = await p.evaluate(() => dbg.s.cur); if (at !== i) console.log('WRONG CARD', i, at); await shot(p, `card-${i + 1}-${CARDS[i]}`) }
  } else for (const key of WHAT.split(',')) {
    const p = await open(); await run(p, 3);
    await p.evaluate(k => { self.noDraw = true; dbg.launch(k, document.querySelector('#next')) }, key);
    await p.waitForSelector('#page.show', { timeout: 30000 }); await p.waitForTimeout(1000);
    await p.evaluate(async () => { await self.deskReady; await self.siteReady; await document.fonts.ready }); await p.waitForLoadState('networkidle');
    const at = async (k, sec, n) => { await p.evaluate(([k, s]) => { const e = document.querySelector('#page'); e.scrollTop = k * (e.scrollHeight - e.clientHeight); pageStep(s) }, [k, sec]); await p.waitForTimeout(900); await p.evaluate(() => pageStep(.04)); await shot(p, `page-${key}-${n}`) };
    await at(0, 9.5, 'top'); await at(.5, 5, 'middle'); await p.context().close();
  }
  await b.close(); console.log(tag, WHAT, 'ok');
})().catch(e => { console.error(tag, WHAT, e.message); process.exit(1) });
