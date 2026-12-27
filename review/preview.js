// index.html sends a page to draw. This file draws it at the frame's real width, so breakpoints
// behave as they do in a browser, then reports sizes and colours back.
// preview.html uses it with Tailwind, and preview-bootstrap.html uses it with Bootstrap.
{
const page = document.getElementById('page'), mark = document.getElementById('mark');
let n = 0, want = '', cls = '';
const send = m => parent.postMessage(m, '*');
const pause = ms => new Promise(r => setTimeout(r, ms));

// The marker gets a new z-index class with every page. Once it applies, Tailwind has finished.
async function draw(m) {
  const mine = ++n;
  want = m.checks; cls = m.cls;
  page.innerHTML = m.html;
  setMode(m.on);
  if (mark) {
    mark.className = `z-[${n}]`;
    const t0 = Date.now();
    while (getComputedStyle(mark).zIndex !== String(mine)) {
      if (Date.now() - t0 > 5000) throw mine === n ? 'compile' : 'replaced';
      await pause(25);
      if (mine !== n) throw 'replaced';
    }
  }
  document.body.style.visibility = 'visible';
}
// Switches between the two states of a page, such as light and dark or closed and open.
function setMode(on) {
  document.documentElement.className = on && cls ? cls : '';
  for (const e of page.querySelectorAll('[data-demo]')) { const a = e.dataset.demo; a.startsWith('aria-') ? e.setAttribute(a, !!on) : e.toggleAttribute(a, !!on); }
}
function run(code) { const s = document.createElement('script'); s.textContent = `{${code}\n}`; page.append(s); }
addEventListener('error', e => { if (e.message) send({ type: 'failed', why: 'js:' + e.message.replace(/^Uncaught |Failed to execute '\w+' on '\w+': /g, '') }); });
const report = () => send({ type: 'height', h: page.offsetHeight, checks: want === 'contrast' ? contrast() : want === 'access' ? access() : null });
new ResizeObserver(report).observe(page);

/* ---------- Colours ---------- */
const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
const seen = {};
const rgba = c => seen[c] ??= (ctx.clearRect(0, 0, 1, 1), ctx.fillStyle = c, ctx.fillRect(0, 0, 1, 1), [...ctx.getImageData(0, 0, 1, 1).data]);
const over = ([r, g, b, a], under) => [r, g, b].map((v, i) => v * a / 255 + under[i] * (1 - a / 255));
const light = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
function behind(e) {
  const list = [];
  for (; e; e = e.parentElement) list.unshift(rgba(getComputedStyle(e).backgroundColor));
  return list.reduce((under, c) => over(c, under), [255, 255, 255]);
}
const leaves = () => [...page.querySelectorAll('*')].filter(e => !e.children.length && !/STYLE|SCRIPT|OPTION/.test(e.tagName) && e.textContent.trim() && e.getBoundingClientRect().width);
const contrast = () => leaves().map(e => {
  const s = getComputedStyle(e), bg = behind(e), [a, b] = [light(over(rgba(s.color), bg)), light(bg)].sort((x, y) => y - x);
  const px = parseFloat(s.fontSize), large = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700);
  const ratio = Math.floor((a + .05) / (b + .05) * 10) / 10, need = large ? 3 : 4.5, ok = ratio >= need;
  return { ok, text: `“${e.textContent.trim().slice(0, 32)}” has a contrast of ${ratio.toFixed(1)}:1. It ${ok ? 'passes' : 'fails'} WCAG AA, which needs ${need}:1.` };
});

/* ---------- A few accessibility checks, like a small part of Lighthouse ---------- */
function access() {
  const out = [], add = (ok, yes, no) => out.push({ ok, text: ok ? yes : no }), all = s => [...page.querySelectorAll(s)];
  for (const e of all('img')) add(e.hasAttribute('alt'), e.alt ? `The picture has the text “${e.alt}”.` : 'The picture is marked as decoration.', 'A picture has no alt attribute.');
  for (const e of all('input, select, textarea')) add(!!(e.labels.length || e.ariaLabel), 'The field has a label.', 'A field has no label. A placeholder does not count.');
  const h = all('h1, h2, h3, h4, h5, h6').map(e => +e.tagName[1]), jump = h.findIndex((x, i) => x > (h[i - 1] || 0) + 1);
  if (h.length) add(jump < 0, 'The heading levels are in order.', `The heading levels jump from ${jump ? 'h' + h[jump - 1] : 'nothing'} to h${h[jump]}.`);
  for (const e of all('[onclick]')) add(/^(BUTTON|A|INPUT)$/.test(e.tagName), `“${e.textContent.trim()}” works with the keyboard.`, `“${e.textContent.trim()}” is a <${e.tagName.toLowerCase()}>, so the keyboard cannot reach it.`);
  for (const e of all('button, a, [onclick]')) { const r = e.getBoundingClientRect(); add(r.width >= 24 && r.height >= 24, `“${e.textContent.trim()}” is large enough to tap.`, `“${e.textContent.trim()}” is only ${Math.round(r.width)} × ${Math.round(r.height)}px. WCAG AA asks for at least 24 × 24px.`); }
  return out;
}

/* ---------- Measuring, for the layout check ---------- */
function measure() {
  // Transitions jump to their end and repeating animations go back to their start, so every page is measured at rest.
  for (const a of document.getAnimations()) { try { a.finish(); } catch { a.cancel(); } }
  const items = [...page.querySelectorAll('*')].filter(e => !/STYLE|SCRIPT/.test(e.tagName)).map(e => {
    let r = e.getBoundingClientRect();
    const text = e.textContent.trim(), leaf = !e.children.length, s = getComputedStyle(e);
    if (leaf && text && r.width) { const g = document.createRange(); g.selectNodeContents(e); r = g.getBoundingClientRect(); }
    const label = leaf ? text || e.alt : '';
    return { leaf, name: `<${e.tagName.toLowerCase()}>` + (label ? ` “${label.slice(0, 40)}”` : ''), box: [r.x, r.y, r.width, r.height].map(Math.round),
      bg: rgba(s.backgroundColor), ink: leaf && text ? rgba(s.color) : [], weight: leaf && text ? s.fontWeight : '',
      line: parseFloat(s.borderTopWidth) || parseFloat(s.borderBottomWidth) ? rgba(parseFloat(s.borderTopWidth) ? s.borderTopColor : s.borderBottomColor) : [],
      motion: [s.transitionDuration === '0s' ? '' : [s.transitionProperty, s.transitionDuration], s.animationName, s.animationDuration].join('|') };
  });
  return { items, overflow: document.documentElement.scrollWidth > innerWidth + 1 };
}
addEventListener('message', async e => {
  if (e.source !== parent) return;
  const m = e.data;
  try {
    if (m.type === 'draw') { await draw(m); report(); send({ type: 'drawn' }); if (m.script) { run(m.script); report(); } }
    if (m.type === 'mode') { setMode(m.on); report(); }
    if (m.type === 'measure') {
      setMode(m.on);
      const t0 = Date.now();
      while (Math.abs(innerWidth - m.w) > 1 && Date.now() - t0 < 3000) await pause(25);
      if (Math.abs(innerWidth - m.w) > 1) throw 'resize';
      await Promise.all([Promise.race([document.fonts.ready, pause(2500)]), ...[...document.images].map(i => i.decode().catch(() => 0))]);
      send({ type: 'measured', id: m.id, ...measure() });
    }
  } catch (x) { if (x !== 'replaced') send({ type: 'failed', id: m.id, why: String(x) }); }
});
document.addEventListener('click', e => { if (e.target.closest('a')) e.preventDefault(); });
document.addEventListener('submit', e => e.preventDefault());
send({ type: 'ready' });
}
