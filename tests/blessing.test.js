const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');
const D = path.resolve(__dirname, '..');
const URL = 'file://' + D + '/index.html';
const O = D + '/test_shots/';
const exe = process.env.CHROME_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  require('os').homedir() + '/Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
].find((p) => fs.existsSync(p)) || '';
fs.mkdirSync(O, { recursive: true });
const log = (...a) => console.log(new Date().toISOString(), ...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FULL = '把时间、日子和温度都装进这份小礼物里：愿你每一刻都被惦记，每一天都有好心情，每一度都是暖意。圣诞快乐！';
const results = [];
const check = (name, ok, detail) => { results.push({ name, ok, detail }); log(ok ? 'PASS' : 'FAIL', name, detail || ''); };

(async () => {
  const browser = await chromium.launch({ executablePath: exe || undefined, headless: true, args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errors = [], ext = [];
  async function mk(opts = {}) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...opts });
    const p = await ctx.newPage();
    p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    p.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    p.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) ext.push(r.url()); });
    await p.goto(URL);
    await p.waitForFunction(() => window.__tree && window.__nowShow && window.__nowShow() > 0.5);
    await p.evaluate(() => window.__tree.controls.autoRotate = false);
    return { ctx, p };
  }
  const state = (p) => p.evaluate(() => ({
    open: document.getElementById('blessing').classList.contains('show'),
    btnOn: document.getElementById('blessBtn').classList.contains('on'),
    text: window.__tree.blessingText(),
    sig: window.__tree.blessingSignature(),
    total: document.querySelectorAll('.bl-ch').length,
    visible: document.querySelectorAll('.bl-ch.on').length,
    sigVisible: document.querySelectorAll('.bl-sign-ch.on').length,
    visibleChars: Array.from(document.querySelectorAll('.bl-ch.on')).map((e) => e.textContent).join(''),
    card: (() => { const r = document.getElementById('blessCard').getBoundingClientRect(); return { x0: r.left, x1: r.right, y0: r.top, y1: r.bottom }; })(),
  }));

  // Desktop: click-open, partial typing, click-to-skip, complete typing, close.
  const A = await mk();
  const p = A.p;
  await p.click('#blessBtn');
  await p.waitForSelector('#blessing.show');
  await sleep(350);
  let s = await state(p);
  check('blessing: opens with full text and 巧玲 signature in DOM', s.open && s.btnOn && s.text === FULL && s.sig === '巧玲', JSON.stringify({ open: s.open, btnOn: s.btnOn, text: s.text, sig: s.sig }));
  check('blessing: starts typing in visible characters', s.visible > 0 && s.visible < s.total && s.visibleChars === FULL.slice(0, s.visible), JSON.stringify({ visible: s.visible, total: s.total }));
  await sleep(900);
  s = await state(p);
  check('blessing: continues char-by-char, not all at once', s.visible < s.total, JSON.stringify({ visible: s.visible, total: s.total }));
  await p.click('#blessCard');
  await sleep(150);
  s = await state(p);
  check('blessing: click card skips to full message and signature', s.open && s.visible === s.total && s.sigVisible === 2, JSON.stringify({ visible: s.visible, total: s.total, sigVisible: s.sigVisible }));
  await p.screenshot({ path: O + 'blessing_desktop_complete.png' });
  await p.click('#blessCard');
  await sleep(500);
  s = await state(p);
  check('blessing: click card again closes', !s.open && !s.btnOn, JSON.stringify({ open: s.open, btnOn: s.btnOn }));

  // Reopen and let the typewriter finish naturally.
  await p.click('#blessBtn');
  await sleep(7600);
  s = await state(p);
  check('blessing: finishes naturally and reveals signature', s.open && s.visible === s.total && s.sigVisible === 2, JSON.stringify({ visible: s.visible, total: s.total, sigVisible: s.sigVisible }));
  await p.screenshot({ path: O + 'blessing_desktop_done.png' });
  await p.keyboard.press('Escape');
  await sleep(500);
  s = await state(p);
  check('blessing: Escape closes', !s.open && !s.btnOn, JSON.stringify({ open: s.open, btnOn: s.btnOn }));

  // Opening blessing closes the spell panel and reverts a modal-friendly state.
  await p.click('#spellBtn');
  await p.waitForSelector('#spellPanel.show');
  await p.evaluate(() => window.__tree.openBlessing());
  await sleep(300);
  const coexist = await p.evaluate(() => ({
    bless: document.getElementById('blessing').classList.contains('show'),
    spell: document.getElementById('spellPanel').classList.contains('show'),
  }));
  check('blessing: opening closes the spell panel', coexist.bless && !coexist.spell, JSON.stringify(coexist));
  await p.click('#blessClose');
  await sleep(500);
  s = await state(p);
  check('blessing: close button closes', !s.open && !s.btnOn, JSON.stringify({ open: s.open, btnOn: s.btnOn }));
  await A.ctx.close();

  // Mobile: bottom sheet remains inside the viewport and fits its content.
  const B = await mk({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const m = B.p;
  await m.locator('#blessBtn').tap();
  await m.waitForSelector('#blessing.show');
  await sleep(1800);
  const mobile = await m.evaluate(() => {
    const card = document.getElementById('blessCard');
    const r = card.getBoundingClientRect();
    return { x0: r.left, x1: r.right, y0: r.top, y1: r.bottom, sw: card.scrollWidth, cw: card.clientWidth, sh: card.scrollHeight, ch: card.clientHeight, iw: innerWidth, ih: innerHeight };
  });
  check('blessing mobile: card inside viewport, no horizontal clipping', mobile.x0 >= 0 && mobile.x1 <= mobile.iw && mobile.y0 >= 0 && mobile.y1 <= mobile.ih + 1 && mobile.sw <= mobile.cw + 1, JSON.stringify(mobile));
  check('blessing mobile: card content fits without vertical scroll', mobile.sh <= mobile.ch + 1, JSON.stringify({ sh: mobile.sh, ch: mobile.ch }));
  await m.screenshot({ path: O + 'blessing_mobile.png' });
  await B.ctx.close();

  check('blessing: no console errors or external requests', errors.length === 0 && ext.length === 0, JSON.stringify({ errors, ext }));
  await browser.close();
  const failed = results.filter((r) => !r.ok);
  log('SUMMARY', JSON.stringify({ total: results.length, failed: failed.length }));
  if (failed.length) process.exitCode = 1;
})().catch((e) => { console.error(e); process.exit(1); });
