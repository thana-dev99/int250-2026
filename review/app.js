{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const BREAKS = [['sm', 640], ['md', 768], ['lg', 1024], ['xl', 1280]];

/* ---------- Saved work ---------- */
const KEY = 'int250-review';
let st = {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };

/* ---------- Pages inside the page ---------- */
const kite = ([a, b]) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 200" width="160" height="200"><path d="M80 130C60 150 110 160 84 178S70 190 78 198" fill="none" stroke="#1c1917" stroke-width="2.5"/><path d="M80 150l-14-8v14zM80 150l14-8v14zM92 172l-13-9v14zM92 172l14-5v14z" fill="${a}"/><path d="M80 4L20 56h60z" fill="${a}"/><path d="M80 4l60 52H80z" fill="${b}"/><path d="M20 56l60 76V56z" fill="${b}"/><path d="M140 56l-60 76V56z" fill="${a}"/><path d="M80 4l60 52-60 76z" fill="#000" opacity=".1"/><path d="M80 4v128M20 56h120" stroke="#1c1917" stroke-width="3"/></svg>`);
const withArt = h => h.replace(/kite-(\w+)\.svg/g, (m, c) => kite(KITES[c]));
// Puts the student's text into the page. Quotes stay as they are inside CSS, but nothing can close the style element.
const fill = (code, vals, safe) => code.replace(/\[\[(\d)\]\]/g, (m, i) => safe(vals[i] ?? ''));
const script = (t, vals) => t.script && fill(t.script, vals, v => v);
const build = (t, vals) => withArt(t.code.split(/(<style[\s\S]*?<\/style>)/).map((part, i) => fill(part, vals, i % 2 ? v => v.replace(/</g, '') : t.raw ? v => v : esc)).join(''));

const frames = new Set();
class Frame {
  constructor(el, kit) {
    for (const f of frames) if (!f.el.isConnected) frames.delete(f);
    this.el = el; this.ready = false; this.wait = {}; this.view = {}; frames.add(this);
    el.src = kit === 'bootstrap' ? 'preview-bootstrap.html' : 'preview.html';
  }
  draw(html) { this.html = html; if (this.ready) this.el.contentWindow?.postMessage({ type: 'draw', html, ...this.view }, '*'); }
  mode(on) { this.view.on = on; if (this.ready) this.el.contentWindow?.postMessage({ type: 'mode', on }, '*'); }
  hear(m) {
    if (m.type === 'ready') { this.ready = true; if (this.html) this.draw(this.html); }
    if (m.type === 'height') this.onheight?.(m.h, m.checks);
    if (m.type === 'drawn') this.ondrawn?.();
    if (m.type === 'measured') this.wait[m.id]?.ok(m);
    if (m.type === 'failed') { if (m.id) this.wait[m.id]?.fail(m.why); else this.onfail?.(m.why); }
  }
}
addEventListener('message', e => { for (const f of frames) if (f.el.contentWindow === e.source) f.hear(e.data); });

/* A screen shows one page at a chosen width. tape: adds the width control. ruler: keeps one scale from 0 to 1280px. */
function Screen(host, { w = 375, tape = false, ruler = false, title = 'Page preview', kit } = {}) {
  host.innerHTML = `${tape && !ruler ? `<div class="row">${DEVICES.map(d => `<button data-w="${d.w}">${d.name} ${d.w}</button>`).join('')}</div><div class="row modes" hidden><button data-on=""></button><button data-on="1"></button></div><div class="tape"></div>` : ''}
  <div class="stage">${ruler ? '<div class="ghost"></div>' : ''}<div class="screen"><iframe title="${title}"></iframe></div></div>
  ${ruler ? `<div class="tape"></div><div class="marks">${BREAKS.map(([n, x]) => `<span style="left:${x / 12.8}%" data-b="${x}">${n}<small> ${x}px</small></span>`).join('')}</div><p class="now" aria-live="polite"></p>` : ''}${tape && !ruler ? '<ul class="checks" aria-live="polite" hidden></ul>' : ''}`;
  const q = s => host.querySelector(s), stage = q('.stage'), scr = q('.screen'), ifr = q('iframe'), tp = q('.tape');
  let h = 400;
  if (tp) tp.innerHTML = `<div class="strip"><b></b></div><input type="range" id="${host.id}-width" min="320" max="1280" step="1" aria-label="Page width in pixels">`;
  const f = new Frame(ifr, kit), inp = q('input');
  function fit() {
    const space = stage.clientWidth; if (!space) return;
    const s = ruler ? space / 1280 : Math.min(1, (space - 4) / w), edge = ruler ? 0 : 4;
    const H = ruler ? stage.clientHeight : Math.min(h * s, 560);
    scr.style.width = w * s + edge + 'px'; scr.style.height = H + edge + 'px';
    ifr.style.width = w + 'px'; ifr.style.height = H / s + 'px'; ifr.style.transform = `scale(${s})`;
    if (!tp) return;
    const a = ruler ? 320 * space / 1280 : 96, len = space - a;
    inp.style.left = a - 9 + 'px'; inp.style.width = len + 18 + 'px'; inp.value = w;
    q('.strip').style.width = a + (w - 320) / 960 * len + 'px'; q('.strip b').textContent = w + 'px';
    inp.setAttribute('aria-valuetext', w + ' pixels');
    host.querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.w === w));
    if (ruler) {
      const on = BREAKS.filter(b => w >= b[1]);
      host.querySelectorAll('[data-b]').forEach(b => b.classList.toggle('on', w >= +b.dataset.b));
      q('.now').textContent = on.length ? `Active here: classes with no prefix, ${on.map(b => b[0] + ':').join(' ')}` : 'Active here: only classes with no prefix';
    }
  }
  f.onheight = (x, list) => {
    h = Math.max(60, x); if (!ruler) fit();
    const ul = q('.checks'); if (!ul) return;
    ul.hidden = !list; if (list) ul.innerHTML = list.map(c => `<li class="${c.ok ? 'yes' : 'no'}">${esc(c.text)}</li>`).join('');
  };
  const ro = new ResizeObserver(fit); ro.observe(stage);
  const press = () => host.querySelectorAll('[data-on]').forEach(b => b.setAttribute('aria-pressed', !!b.dataset.on === !!f.view.on));
  const api = {
    frame: f, draw: x => f.draw(x), width: x => { w = x; fit(); },
    view(v) { f.view = v; press(); },
    modes(m) { q('.modes').hidden = !m; if (m) host.querySelectorAll('[data-on]').forEach(b => { b.textContent = b.dataset.on ? m.on : m.off; }); },
  };
  if (inp) inp.oninput = () => { w = +inp.value; fit(); };
  host.addEventListener('click', e => {
    const d = e.target.dataset;
    if (d.w) { w = +d.w; fit(); }
    if (d.on !== undefined) { f.mode(!!d.on); press(); }
  });
  fit();
  return api;
}

/* Code with a box for each class attribute the student may change. */
function editor(host, t, key, change) {
  if (st[key]?.length !== t.start.length) st[key] = [...t.start];
  const vals = st[key];
  const code = esc(t.short || t.code + (t.script ? `\n\n<script>\n${t.script}\n</script>` : '')), used = {};
  // The first [[n]] becomes a box. If the same n comes back, as in a closing tag, it repeats what is in the box.
  host.innerHTML = code.split('\n').map(l => `<div>${l.split(/\[\[(\d)\]\]/).map((p, i, all) => {
    if (i % 2 === 0) return p;
    if (used[p]) return `<span data-same="${p}"></span>`;
    used[p] = true;
    return `<textarea rows="1" id="${key}-${p}" data-i="${p}" aria-label="Code for ${all[0].trim().replace(/&lt;| class=&quot;|"/g, '') || 'this line'}" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"></textarea>`;
  }).join('')}</div>`).join('');
  const same = () => host.querySelectorAll('[data-same]').forEach(e => { e.textContent = st[key][e.dataset.same]; });
  same();
  const grow = i => { i.style.height = 'auto'; i.style.height = i.scrollHeight + 4 + 'px'; };
  host.querySelectorAll('textarea').forEach(i => { i.value = vals[i.dataset.i]; grow(i); i.oninput = () => { if (/\n/.test(i.value)) i.value = i.value.replace(/\s*\n\s*/g, ' '); grow(i); st[key][i.dataset.i] = i.value; save(); same(); change(); }; });
}
const tabs = (host, list, cur) => host.innerHTML = list.map((t, i) => `<button data-i="${i}" aria-pressed="${i === cur}">${t.tab}</button>`).join('');
const later = (fn, ms = 180) => { let t; return () => { clearTimeout(t); t = setTimeout(fn, ms); }; };

/* ---------- Home ---------- */
const WEEK_NOS = Object.keys(LESSONS).map(Number), EXAM_ROWS = { 8: 'midterm', 17: 'final' };
const OPEN = EXAMS.filter(x => RELEASE.includes(x.id)); // RELEASE is in release.js
const progress = n => {
  const L = LESSONS[n], ans = st.q || {}, right = L.questions.filter(q => ans[q.id] === q.ok).length, tried = L.questions.some(q => ans[q.id] !== undefined);
  const made = L.matches.filter(m => st.made?.[m.id]).length;
  return { started: tried || made > 0, done: right === L.questions.length && made === L.matches.length, text: `${right} of ${L.questions.length} questions right, ${made} of ${L.matches.length} layouts matched` };
};
// A kite stays, even if the student answers the questions again later.
function reward(n) {
  if (!n || st.kites?.[n] || !progress(n).done) return;
  (st.kites ??= {})[n] = true; save();
  celebrate(`<h3>You earned the week ${n} kite</h3><p>Every question is right, and both layouts match.</p><a class="btn go" href="#play-kites">See your kites</a>`, kiteArt(n, true));
}
function homePage() {
  const next = WEEK_NOS.find(n => !progress(n).done), any = WEEK_NOS.some(n => progress(n).started);
  const mix = list => list.map(n => `<a href="#week-${n}" aria-label="Week ${n}" style="background:${n === 3 ? '#fff' : COLORS[n - 1]}">${n}</a>`).join('');
  const row = ([n, t, d, pic]) => {
    const L = LESSONS[n], test = EXAM_ROWS[n], open = L || OPEN.some(x => x.id === test), p = L && progress(n), tag = open ? 'a' : 'div';
    const art = pic ? `<svg viewBox="0 0 78 58" aria-hidden="true"><rect width="78" height="58" fill="${n === 3 ? '#fff6c4' : COLORS[n - 1]}"/>${pic}</svg>` : `<i aria-hidden="true">${n}</i>`;
    const state = L ? p.done ? 'All done' : p.started ? p.text : n === next ? 'Start here' : 'Open' : test ? open ? 'Practise for it' : 'Practice opens later' : pic ? 'Opens later' : '';
    return `<li class="${n === next ? 'ready' : ''} ${pic ? '' : 'exam'} ${open || !pic ? '' : 'soon'}"><${tag}${open ? ` href="#${L ? 'week-' + n : test}"` : ''}>${art}<span><b>${n}. ${t}</b><span>${d}</span>${state ? open ? `<u>${state}</u>` : `<em>${state}</em>` : ''}</span></${tag}></li>`;
  };
  $('#w1').innerHTML = WEEKS.slice(0, 8).map(row).join(''); $('#w2').innerHTML = WEEKS.slice(8).map(row).join('');
  const go = $('#next'), last = OPEN.at(-1); go.href = next ? `#week-${next}` : last ? '#' + last.id : '#weeks'; go.textContent = next ? `${any ? 'Continue with' : 'Start'} week ${next}` : last ? `Practise for the ${last.id}` : 'See all weeks';
  const more = WEEKS.filter(w => w[3] && !LESSONS[w[0]]).length;
  $('#lead').textContent = `Each week has key points, pages to fix, questions with explained answers, and layouts to match.${more ? ' New weeks open during the course.' : ''}`;
  for (const n of WEEK_NOS) if (progress(n).done) (st.kites ??= {})[n] = true;
  $('#plans').innerHTML = OPEN.map(x => `<div><h2>${x.name}</h2><p class="lead">${x.lead}</p><a class="btn" href="#${x.id}">Go to ${x.id} practice</a></div>`).join('') + (OPEN.length === 1 ? `<div class="mix">${mix(OPEN[0].weeks)}</div>` : '');
  $('#plans').closest('section').hidden = !OPEN.length;
}

/* ---------- The layout check ---------- */
const offline = 'The page preview did not load. Check your internet connection, then reload.';
const badCss = 'Tailwind could not read the theme code. Check for a missing semicolon, colon or bracket.';
const reason = x => x === 'compile' ? badCss : String(x).startsWith('js:') ? 'JavaScript error: ' + x.slice(3) : offline;
const screensOf = t => t.screens || DEVICES;
const testers = {};
let mid = 0, queue = Promise.resolve();

/* Draws a page in a hidden frame and measures it on each screen. */
async function measure(t, vals) {
  const kit = t.kit || 'tailwind';
  if (!testers[kit]) {
    const f = document.createElement('iframe'); f.className = 'test'; f.title = 'Layout checker'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true');
    document.body.append(f); testers[kit] = new Frame(f, kit);
  }
  const tester = testers[kit], limit = p => Promise.race([p, new Promise((ok, no) => setTimeout(() => no('offline'), 9000))]);
  await limit(new Promise((ok, no) => { tester.ondrawn = ok; tester.onfail = no; tester.view = { cls: t.mode?.cls }; tester.draw(build(t, vals)); }));
  const out = [];
  for (const { w, on } of screensOf(t)) {
    tester.el.style.width = w + 'px'; const id = ++mid;
    out.push(await limit(new Promise((ok, fail) => { tester.wait[id] = { ok, fail }; tester.el.contentWindow.postMessage({ type: 'measure', id, w, on }, '*'); })));
    delete tester.wait[id];
  }
  return out;
}
/* Compares the student's page with the answer. Returns one message per screen, empty where they match. */
function grade(t, vals) {
  const job = queue.then(async () => {
    const want = await measure(t, t.answer), got = await measure(t, vals);
    return want.map((a, i) => {
      const s = screensOf(t)[i], where = !t.screens ? `At ${s.w}px` : s.name, mine = got[i].items;
      const far = (x, y, d) => x.some((v, z) => Math.abs(v - y[z]) > d), find = f => a.items.findIndex((x, j) => f(x, mine[j]));
      const say = (k, text) => `${where}: <code>${esc(a.items[k].name)}</code> ${text}` + (got[i].overflow && !a.overflow ? ' The page also scrolls sideways.' : '');
      // Name the most useful difference: hidden or shown first, then text or a picture, then a container, then the look.
      let k = find((x, y) => !x.box[2] !== !y.box[2]);
      if (k >= 0) return say(k, a.items[k].box[2] ? 'is hidden, but it should show.' : 'shows, but it should be hidden.');
      const seen = (x, y) => x.box[2] && y.box[2];
      k = find((x, y) => seen(x, y) && x.weight !== y.weight); if (k >= 0) return say(k, 'has a different font weight.');
      k = find((x, y) => x.leaf && far(x.box, y.box, 2)); if (k < 0) k = find((x, y) => far(x.box, y.box, 2));
      if (k >= 0) return say(k, 'has a different size or position.');
      k = find((x, y) => seen(x, y) && far(x.bg, y.bg, 3)); if (k >= 0) return say(k, 'has a different background colour.');
      k = find((x, y) => seen(x, y) && far(x.ink, y.ink, 3)); if (k >= 0) return say(k, 'has a different text colour.');
      k = find((x, y) => seen(x, y) && far(x.line, y.line, 3)); if (k >= 0) return say(k, 'has a different border colour.');
      k = t.motion ? find((x, y) => x.motion !== y.motion) : -1; if (k >= 0) return say(k, 'has a different transition or animation.');
      return '';
    });
  });
  queue = job.catch(() => 0);
  return job;
}

/* A layout to copy: what it must do, the code, and both pages. In an exam there is no check or answer. */
function Match(host, t, key, exam) {
  const list = screensOf(t); let size = 0, passed = [], round = 0;
  host.innerHTML = `<div class="lab"><div><h3 style="margin-bottom:10px">What the page must do</h3><ul class="spec">${t.spec.map(s => `<li>${s}</li>`).join('')}</ul></div><div><div class="edit" style="margin-top:0"></div><div class="row">${exam ? '' : '<button class="go" data-do="check">Check my page</button><button data-do="hint">Give me a hint</button><button data-do="answer">Show one answer</button>'}<button data-do="reset">Reset</button></div><div class="hints" aria-live="polite"></div><div class="say" aria-live="polite"></div></div></div>
  <div class="view" style="margin-top:24px"><div class="row sizes"></div><div class="two"><div><h4>Target</h4><div id="${key}-target"></div></div><div><h4>Your page</h4><div id="${key}-yours"></div></div></div></div>`;
  const q = s => host.querySelector(s), say = q('.say');
  const target = Screen(q(`#${key}-target`), { title: 'Target page', kit: t.kit }), yours = Screen(q(`#${key}-yours`), { title: 'Your page', kit: t.kit });
  const vals = () => st[key];
  yours.frame.onfail = x => { say.className = 'say no'; say.textContent = reason(x); say.dataset.err = 1; };
  yours.frame.ondrawn = () => { if (say.dataset.err) { say.className = 'say'; say.textContent = ''; delete say.dataset.err; } };
  function sizes() {
    q('.sizes').innerHTML = list.map((s, i) => `<button data-s="${i}" aria-pressed="${i === size}">${s.name}${t.screens ? '' : ' ' + s.w}${passed.length ? passed[i] ? ': matches' : ': different' : ''}</button>`).join('');
    for (const [p, html] of [[target, build(t, t.answer)], [yours, build(t, vals())]]) { p.view({ on: list[size].on, cls: t.mode?.cls }); p.width(list[size].w); p.draw(html); }
  }
  const redraw = later(() => yours.draw(build(t, vals())));
  const edited = () => { round++; if (passed.length) { passed = []; sizes(); } say.className = 'say'; say.innerHTML = ''; redraw(); };
  editor(q('.edit'), t, key, edited);
  sizes();
  async function check(btn) {
    const mine = ++round; btn.disabled = true; say.className = 'say'; say.textContent = 'Checking three screens…';
    try {
      const bad = await grade(t, [...vals()]); if (mine !== round) return;
      passed = bad.map(b => !b);
      if (passed.every(Boolean)) {
        if (!st.shown?.[key]) { (st.made ??= {})[t.id] = true; save(); }
        reward(t.week);
        say.className = 'say yes'; say.innerHTML = `<p><b>Your page matches on all three screens.</b></p><p>${t.why}</p><p>Your classes may differ from this answer. The check looks only at these three screens.</p>`;
      } else { say.className = 'say no'; size = passed.indexOf(false); say.innerHTML = `<p><b>${passed.filter(Boolean).length} of 3 screens match.</b></p>` + bad.filter(Boolean).map(b => `<p>${b}</p>`).join('') + '<p>Fix the first screen first, then check again.</p>'; }
      sizes();
    } catch (x) { if (mine === round) { say.className = 'say no'; say.textContent = reason(x); } }
    finally { btn.disabled = false; }
  }
  host.onclick = e => {
    const { s, do: d } = e.target.dataset;
    if (d === 'hint') hintBox(q('.hints'), t, vals(), t.hints);
    else if (d) q('.hints').innerHTML = '';
    if (s) { size = +s; sizes(); q(`[data-s="${s}"]`).focus(); }
    if (d === 'check') check(e.target);
    if (d === 'answer' || d === 'reset') {
      st[key] = [...(d === 'answer' ? t.answer : t.start)]; (st.shown ??= {})[key] = d === 'answer'; save();
      editor(q('.edit'), t, key, edited); edited();
      if (d === 'answer') say.innerHTML = `<p>${t.why}</p><p>To count this layout as matched, reset it and write the classes yourself.</p>`;
    }
  };
}

/* ---------- One week ---------- */
let open = 0;
function weekPage(n) {
  open = n; const L = LESSONS[n], at = (st.at ??= {})[n] ??= { lab: 0, match: 0 }, id = `week-${n}`, near = m => m ? `<a class="btn" href="#week-${m}">Week ${m}: ${LESSONS[m].title}</a>` : '', i0 = WEEK_NOS.indexOf(n), test = OPEN.find(x => x.weeks.at(-1) === n);
  const page = $('#week'); page.style.setProperty('--main', n === 3 ? '#2accc4' : COLORS[n - 1]);
  page.innerHTML = `<section class="hero band"><div class="wrap intro" style="margin-bottom:0"><div><h1>Week ${n}: ${L.title}</h1></div>
    <div><p>${L.intro}</p><div class="row"><a class="btn" href="#${id}-key-points">Key points</a><a class="btn" href="#${id}-try-it">Try it</a><a class="btn" href="#${id}-check">Check yourself</a><a class="btn" href="#${id}-match">Match the layout</a></div></div></div></section>
  <section class="band" id="${id}-key-points"><div class="wrap"><h2>Key points</h2><p class="lead" style="margin-bottom:24px">The sources below each point were checked in January 2027. A point without a source is advice for this course.</p>${L.points.map(p => `<article class="point" id="${id}-${p.id}"><div><h3>${p.title}</h3>${p.text}${p.refs ? `<p class="refs">${p.refs.length > 1 ? 'Sources' : 'Source'}: ${p.refs.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join(', ')}</p>` : ''}</div><div>${p.side}</div>${L.demos.map((d, i) => d.on === p.id ? `<div data-demo-at="${i}"></div>` : '').join('')}</article>`).join('')}</div></section>
  <section class="band alt" id="${id}-try-it"><div class="wrap"><h2>Try it</h2><p class="lead">Each page has a mistake. Edit the code in the yellow boxes, and the page updates as you type.</p><div class="row tabs" id="ltabs"></div><div class="lab"><div id="ledit"></div><div class="view" id="lview"></div></div></div></section>
  <section class="band" id="${id}-check"><div class="wrap"><h2>Check yourself</h2><p class="lead">${L.questions.length} questions. Your answers are saved in this browser.</p><div id="qs" style="margin-top:22px"></div><div class="score" id="score" aria-live="polite"></div></div></section>
  <section class="band alt" id="${id}-match"><div class="wrap"><h2>Match the layout</h2><p class="lead">Write the classes that make your page look like the target. The check compares size, position, font weight and colours.</p><div class="row tabs" id="ctabs"></div><div id="cbox"></div>
    <div class="row pager">${near(WEEK_NOS[i0 - 1])}${test ? `<a class="btn go" href="#${test.id}">${test.name}</a>` : ''}${near(WEEK_NOS[i0 + 1])}</div></div></section>`;

  page.querySelectorAll('[data-demo-at]').forEach(h => Demo(h, L.demos[h.dataset.demoAt]));
  const lab = Screen($('#lview'), { tape: true, title: 'Your edited page', kit: L.kit });
  function openLab(i) {
    at.lab = i; const t = L.labs[i], key = 'lab-' + t.id; tabs($('#ltabs'), L.labs, i);
    $('#ledit').innerHTML = `<h3>${t.title}</h3><p style="margin-top:8px">${t.task}</p><div class="edit"></div><div class="row"><button class="go" data-do="hint">Give me a hint</button><button data-do="answer">Show one answer</button><button data-do="reset">Reset</button></div><div class="hints" aria-live="polite"></div><div class="say" aria-live="polite"></div>`;
    const draw = () => at.lab === i && open === n && (lab.frame.view.script = script(t, st[key]), lab.draw(build(t, st[key]))), say = $('#ledit .say');
    lab.frame.onfail = x => { say.textContent = reason(x); say.dataset.err = 1; }; lab.frame.ondrawn = () => { if (say.dataset.err) { say.textContent = ''; delete say.dataset.err; } };
    editor($('#ledit .edit'), t, key, later(draw));
    $('#ledit').onclick = e => {
      const d = e.target.dataset.do, tips = $('#ledit .hints'); if (!d) return;
      if (d === 'hint') return hintBox(tips, t, st[key], L.hints[t.id]);
      tips.innerHTML = '';
      st[key] = [...(d === 'answer' ? t.answer : t.start)]; save();
      editor($('#ledit .edit'), t, key, later(draw)); draw();
      say.innerHTML = d === 'answer' ? `<p>${t.why}</p><p>${t.tip || t.mode?.tip || 'Resize the page to test it.'}</p>` : '';
    };
    lab.modes(t.mode); lab.view({ on: !!t.mode, cls: t.mode?.cls, checks: t.checks }); lab.width(t.w); draw();
  }
  $('#ltabs').onclick = e => { if (e.target.dataset.i) { openLab(+e.target.dataset.i); save(); } };
  function openMatch(i) { at.match = i; tabs($('#ctabs'), L.matches, i); const t = { ...L.matches[i], kit: L.kit, week: n, hints: L.hints[L.matches[i].id] }; Match($('#cbox'), t, 'match-' + t.id); }
  $('#ctabs').onclick = e => { if (e.target.dataset.i) { openMatch(+e.target.dataset.i); save(); } };

  function questions() {
    const ans = st.q ??= {};
    $('#qs').innerHTML = L.questions.map((q, i) => {
      const c = ans[q.id], done = c !== undefined;
      return `<div class="q" id="${q.id}">${asked(q, i + 1)}<fieldset aria-labelledby="${q.id}-t">${q.a.map(([t], j) => `<button data-q="${q.id}" data-a="${j}" ${done ? 'disabled' : ''} class="${done && j === q.ok ? 'yes' : done && j === c ? 'no' : ''}"><span>${t}</span></button>`).join('')}${done ? explain(q, c) : ''}</fieldset></div>`;
    }).join('');
    const did = L.questions.filter(q => ans[q.id] !== undefined), wrong = did.filter(q => ans[q.id] !== q.ok);
    $('#score').innerHTML = `<b>${did.length - wrong.length} / ${L.questions.length}</b><div><p>${!did.length ? 'Your score appears here as you answer.' : wrong.length ? 'Review these key points again: ' + pointLinks(wrong) + '.' : did.length < L.questions.length ? `All correct so far. ${L.questions.length - did.length} to go.` : 'All correct. Now build a layout yourself.'}</p><div class="row"><a class="btn go" href="#${id}-match">Match the layout</a>${did.length ? '<button id="again">Answer again</button>' : ''}</div></div>`;
  }
  $('#qs').onclick = e => { const b = e.target.closest('[data-q]'); if (!b || b.disabled) return; st.q[b.dataset.q] = +b.dataset.a; save(); questions(); reward(n); $(`#${b.dataset.q} .say`).focus({ preventScroll: true }); };
  $('#score').onclick = e => { if (e.target.id === 'again') { for (const q of L.questions) delete st.q[q.id]; save(); questions(); $(`#${id}-check`).scrollIntoView(); } };
  questions(); openLab(L.labs[at.lab] ? at.lab : 0); openMatch(L.matches[at.match] ? at.match : 0);
}
const asked = (q, n) => `<div><h3 id="${q.id}-t">${n}. ${q.q}</h3>${q.code ? pre(q.code) : ''}</div>`;
const explain = (q, c) => `<div class="say ${c === q.ok ? 'yes' : 'no'}" tabindex="-1">${c === q.ok ? `<p><b>Correct.</b> ${q.a[c][1]}</p>` : `${c === undefined ? '<p><b>Not answered.</b></p>' : `<p><b>Not quite.</b> ${q.a[c][1]}</p>`}<p><b>The answer:</b> ${q.a[q.ok][0]}. ${q.a[q.ok][1]}</p>`}</div>`;
const weekOf = q => WEEK_NOS.find(n => [...LESSONS[n].questions, ...(LESSONS[n].exam || [])].includes(q));
const pointLinks = list => [...new Map(list.map(q => [q.on, q])).values()].map(q => { const n = weekOf(q); return `<a href="#week-${n}-${q.on}">${LESSONS[n].points.find(p => p.id === q.on).name}</a>`; }).join(', ');

/* ---------- Moving between pages ---------- */
const exams = Object.fromEntries(OPEN.map(x => [x.id, Exam(x, { st: () => st, save, asked, explain, pointLinks, Match, grade })]));
const play = Play($('#play'), { st: () => st, save, Match, grade, Screen, withArt, weeks: WEEK_NOS, later });
const present = typeof Present === 'function' ? Present($('#present'), { st: () => st, save, weeks: WEEK_NOS }) : null; // present.js is only on the teacher's site
const PLAY = ['play', 'battle', 'playground'], navOf = name => PLAY.includes(name) ? 'play' : exams[name] ? 'exams' : name;
$('[data-nav=exams]').hidden = !OPEN.length; if (OPEN.length === 1) $('[data-nav=exams]').href = '#' + OPEN[0].id;
$('[data-nav=present]').hidden = !present;
let hero = false;
// Links from the first version of this site had no week in them.
const OLD = { 'key-points': 1, 'try-it': 1, check: 1, match: 1 };
function route(first) {
  let hash = location.hash.slice(1); if (OLD[hash]) hash = 'week-3-' + hash; else hash = hash.replace(/^point-/, 'week-3-');
  const n = +(/^week-(\d+)/.exec(hash) || [])[1], name = LESSONS[n] ? 'week' : exams[hash] || PLAY.includes(hash) || (hash === 'present' && present) ? hash : hash === 'play-kites' ? 'play' : 'home';
  $$('[data-page]').forEach(p => p.hidden = p.dataset.page !== (PLAY.includes(name) ? 'play' : name));
  $$('[data-nav]').forEach(a => a.dataset.nav === (hash === 'exams' ? 'exams' : navOf(name)) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (name === 'home') { homePage(); if (!hero) { hero = true; Screen($('#heroview'), { w: 1040, tape: true, ruler: true, title: 'Kite shop page' }).draw(withArt(SHOP)); } }
  if (name === 'week' && open !== n) weekPage(n);
  exams[name]?.show(); PLAY.includes(name) ? play.show(name) : play.hide(); name === 'present' ? present.show() : present?.hide();
  const el = hash !== name && hash !== `week-${n}` && document.getElementById({ 'play-kites': 'kites', exams: 'plans' }[hash] || hash);
  if (el) el.scrollIntoView(); else if (first !== true) scrollTo(0, 0);
}
function start(d) {
  if (d) st = d; else try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  // The course grew from 16 to 17 weeks. Work saved for the old weeks 13 and 14 no longer fits, so it is dropped once.
  if (st.course !== 17) {
    const old = k => /w1[34]-|w1[34][qdx]/.test(k);
    for (const box of [st, st.q, st.made, st.shown, st.battle]) for (const k in box) if (old(k)) delete box[k];
    for (const n of [13, 14]) for (const k of ['kites', 'at', 'hands']) delete st[k]?.[n];
    if (st.final?.items.some(x => old(x.q || x.m))) delete st.final;
    st.course = 17; save();
  }
  addEventListener('hashchange', route); route(true); Object.values(exams).forEach(x => x.resume());
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => st);
hot?.ready ? hot.ready(start) : start(hot?.data);
}
