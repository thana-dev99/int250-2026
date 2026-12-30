// Moving pictures, hints, the kite collection, the daily challenge, CSS Battle and the playground.
// app.js passes in the parts that the weekly pages also use.
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Moving pictures ----------
A demo belongs to a key point (on) and is one of two kinds:
  steps   base is the picture. Each step sets styles (css) and text on the elements with that data-m name.
          k is the code of the step and say explains it. flip moves [data-f] elements to their new places.
          ms is the length of the movement.
  width   a page that gets wider. at lists [from this width, columns, class]. */
function Demo(host, d) {
  const speed = d.ms || 500, items = () => [...host.querySelectorAll('.dm-stage [data-f]')];
  let timer = 0, run = 0;
  host.className = 'demo'; host.style.setProperty('--ms', speed + 'ms');
  const quiet = calm.matches ? '<p class="dm-quiet">Your device asks for less motion, so changes appear at once.</p>' : '';
  // Moves each element from where it was to where it is now.
  function flip(change) {
    const box = host.querySelector('.dm-stage'), at = e => { const r = e.getBoundingClientRect(), b = (e.closest('.dm-page-w') || box).getBoundingClientRect(); return { x: r.x - b.x, y: r.y - b.y, w: r.width, h: r.height }; };
    const was = items().map(at); change(); if (calm.matches) return;
    items().forEach((e, i) => {
      const a = was[i], b = at(e); if (!b.w || !a.w || (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.w - b.w) + Math.abs(a.h - b.h) < 1)) return;
      e.animate([{ transformOrigin: '0 0', transform: `translate(${a.x - b.x}px,${a.y - b.y}px) scale(${a.w / b.w},${a.h / b.h})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: speed, easing: 'cubic-bezier(.2,.7,.2,1)' });
    });
  }
  const playing = on => { const b = host.querySelector('[data-play]'); b.textContent = on ? 'Stop' : 'Play'; b.dataset.play = on ? 'stop' : 'play'; };
  const stop = () => { clearTimeout(timer); run++; playing(false); };

  if (d.steps) {
    host.innerHTML = `<div class="dm-head"><h4>${d.title}</h4><button data-play="play">Play</button></div><div class="row dm-steps">${d.steps.map((s, i) => `<button data-step="${i}"><code>${s.k}</code></button>`).join('')}</div><div class="dm-stage${d.flip ? ' flip' : ''}">${d.base}</div><p class="dm-say" aria-live="polite"></p>${quiet}`;
    const parts = [...host.querySelectorAll('[data-m]')].map(e => ({ e, css: e.style.cssText, text: e.children.length ? null : e.textContent }));
    let now = 0;
    const show = i => {
      now = i; const s = d.steps[i];
      const put = () => parts.forEach(({ e, css, text }) => { const m = e.dataset.m; e.style.cssText = css + ';' + (s.css[m] || ''); if (text !== null) { const t = s.text?.[m] ?? text; if (e.textContent !== t) e.textContent = t; } });
      d.flip ? flip(put) : put();
      host.querySelectorAll('[data-step]').forEach((b, j) => b.setAttribute('aria-pressed', i === j));
      host.querySelector('.dm-say').innerHTML = s.say;
    };
    const play = i => { show(i); if (i === d.steps.length - 1) { timer = setTimeout(stop, speed); return; } timer = setTimeout(() => host.isConnected && play(i + 1), Math.max(2600, speed + 1200)); };
    host.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.step) { stop(); show(+b.dataset.step); }
      if (b.dataset.play === 'stop') stop(); else if (b.dataset.play) { stop(); playing(true); play(now === d.steps.length - 1 ? 0 : now); }
    };
    show(0);
  } else {
    const min = d.min || 320, max = d.max || 1280;
    host.innerHTML = `<div class="dm-head"><h4>${d.title}</h4><button data-play="play">Play</button></div><div class="dm-stage"><div class="dm-page-w">${d.html}</div></div>
      <label class="dm-range"><span>${d.width}: <b></b></span><input type="range" min="${min}" max="${max}" step="1" value="${min}"></label><p class="dm-say" aria-live="polite"></p>${quiet}`;
    const page = host.querySelector('.dm-page-w'), inp = host.querySelector('input'); let cols = 0;
    const show = w => {
      const hit = d.at.findLast(a => w >= a[0]);
      page.style.width = w / max * 100 + '%'; inp.value = w; host.querySelector('b').textContent = Math.round(w) + 'px';
      if (cols === hit[1]) return;
      const change = () => page.style.gridTemplateColumns = `repeat(${hit[1]},minmax(0,1fr))`;
      cols ? flip(change) : change(); cols = hit[1];
      host.querySelector('.dm-say').innerHTML = `<code>${hit[2]}</code> ${hit[0] ? `applies from ${hit[0]}px.` : 'applies from the smallest width.'} ${d.note || `The full code is <code>${d.code}</code>.`}`;
    };
    inp.oninput = () => { stop(); show(+inp.value); };
    host.onclick = e => {
      const b = e.target.closest('[data-play]'); if (!b) return;
      const go = b.dataset.play === 'play'; stop(); if (!go) return;
      playing(true); const mine = run;
      if (calm.matches) { const stops = d.at.map(a => Math.max(min, a[0])); const next = i => { if (mine !== run) return; show(stops[i]); if (i < stops.length - 1) timer = setTimeout(() => next(i + 1), 2200); else stop(); }; return next(0); }
      const t0 = performance.now(), frame = t => { if (mine !== run || !host.isConnected) return; const p = Math.min(1, Math.max(0, (t - t0) / 5000)); show(min + (max - min) * p); p < 1 ? requestAnimationFrame(frame) : stop(); };
      requestAnimationFrame(frame);
    };
    show(min);
  }
}

/* ---------- Hints ----------
Looks at the first box that differs from the answer and helps in three steps: what to look at, how the class begins, the class. */
const WHEN = { sm: 'from <code>sm</code> up', md: 'from <code>md</code> up', lg: 'from <code>lg</code> up', xl: 'from <code>xl</code> up', dark: 'in dark mode', hover: 'under the pointer', disabled: 'when it is disabled', enabled: 'when it can be used', 'focus-visible': 'when the keyboard focus is on it', 'user-invalid': 'after a mistake', 'data-open': 'while it is open', 'aria-selected': 'on the selected tab', 'aria-expanded': 'while it is open', 'motion-reduce': 'for people who want less motion', backdrop: 'behind the dialog', '@md': 'when its container is wide enough', 'max-lg': 'below <code>lg</code>' };
const ASPECT = [[/^(row|col(-|$)|grid-cols|col-span|row-span)/, 'the columns or rows'], [/^btn/, 'the button style'], [/^@container/, 'the container'], [/^-?m[xytblre]?-/, 'the space around it'], [/^p[xytblre]?-/, 'the space inside it'], [/^gap/, 'the space between the items'], [/^(max-w|min-w|w-|size-)/, 'the width'], [/^(h-|min-h)/, 'the height'],
  [/^text-(xs|sm|base|lg|\d?xl|\d|\[)/, 'the text size'], [/^text-(left|center|right)/, 'the text alignment'], [/^text-/, 'the text colour'], [/^bg-/, 'the background'], [/^font-/, 'the font weight'], [/^leading-/, 'the space between lines'], [/^list-/, 'the list bullets'],
  [/^(justify|items|place|content)-/, 'the alignment'], [/^(flex-1|grow|shrink)/, 'how it shares the free space'], [/^flex-/, 'the direction or wrapping of the items'], [/^(flex|grid|hidden|block|inline-block|table-cell|sr-only|not-sr-only)$/, 'how it is displayed'], [/^rounded/, 'the corners'], [/^border/, 'the border'], [/^(opacity|-?translate|transition|duration|ease|animate)/, 'the movement or fading'], [/^outline/, 'the focus ring'], [/^aspect/, 'the shape of the box'], [/^(sticky|static|relative|absolute|fixed|bottom-|top-)/, 'where it stays when the page scrolls'], [/^overflow/, 'what happens to content that does not fit'], [/^cursor/, 'the pointer']];
const splitClass = c => { const i = c.replace(/\[[^\]]*\]/g, m => '_'.repeat(m.length)).lastIndexOf(':'); return [c.slice(0, i + 1), c.slice(i + 1)]; };
const about = c => (ASPECT.find(a => a[0].test(splitClass(c)[1])) || [0, 'one detail'])[1];
const when = c => { const w = splitClass(c)[0].split(':').filter(Boolean).map(v => WHEN[v]).filter(Boolean); return w.length ? ' ' + w.join(', ') : ''; };
function findHint(t, vals, own = {}) {
  const words = s => s.trim().split(/\s+/).filter(Boolean), tidy = s => s.replace(/['"]/g, "'").replace(/\s+/g, ' ').trim(), many = t.answer.length > 1;
  for (let i = 0; i < t.answer.length; i++) {
    const have = vals[i] || '', want = t.answer[i], box = many ? `Box ${i + 1}: ` : '';
    if (own[i]) { if (tidy(have) === tidy(want)) continue; return { id: i + '', list: [...own[i].map(h => box + h), `${box}One answer is <code>${esc(want)}</code>.`] }; }
    const a = words(have), b = words(want), c = b.find(x => !a.includes(x)), extra = a.filter(x => !b.includes(x));
    if (c) {
      const rival = extra.find(x => about(x) === about(c) && splitClass(x)[0] === splitClass(c)[0]), [pre, name] = splitClass(c), stem = name.includes('-') ? pre + name.replace(/[^-]+$/, '') : pre;
      return { id: i + c, list: [`${box}look at ${about(c)}${when(c)}.`, stem ? `${box}you need a class that begins with <code>${esc(stem)}</code>.` : `${box}you need a class with ${name.length} letters that begins with “${name[0]}”.`, rival ? `${box}replace <code>${esc(rival)}</code> with <code>${esc(c)}</code>.` : `${box}add <code>${esc(c)}</code>.`] };
    }
    if (extra.length) return { id: i + '-' + extra[0], list: [`${box}there is a class that this answer does not need.`, `${box}try it without <code>${esc(extra[0])}</code>.`] };
  }
  return null;
}
// Shows one more hint in host. The count starts again when the next problem is a different one.
function hintBox(host, t, vals, own) {
  const h = findHint(t, vals, own);
  if (!h) { host.innerHTML = '<p>Your code already agrees with one answer.</p>'; return; }
  const n = host.dataset.id === h.id ? Math.min(h.list.length, +host.dataset.n + 1) : 1;
  host.dataset.id = h.id; host.dataset.n = n;
  host.innerHTML = `<p><b>Hint ${n} of ${h.list.length}</b></p>` + h.list.slice(0, n).map(x => `<p>${x[0].toUpperCase() + x.slice(1)}</p>`).join('');
}

/* ---------- Kites: one for each finished week ---------- */
const kiteArt = (n, got) => {
  const pic = WEEKS.find(w => w[0] === n)[3], c = n === 3 ? '#fff6c4' : COLORS[n - 1], p = 'M80 4L142 74 80 168 18 74z', id = `kc${n}${got ? 'y' : 'n'}`;
  return `<svg viewBox="0 0 160 206" aria-hidden="true">${got ? `<clipPath id="${id}"><path d="${p}"/></clipPath><path d="M80 168c-18 10 18 18 0 34" fill="none" stroke="currentColor" stroke-width="3"/><path d="M80 184l-15-8v16zM80 184l15-8v16z" fill="#ff5436"/><g clip-path="url(#${id})"><path d="${p}" fill="${c}"/><path d="M80 4l62 70-62 94z" fill="#0d2b2c" opacity=".1"/></g><g transform="translate(37 44) scale(1.1)">${pic}</g><path d="${p}" fill="none" stroke="#0d2b2c" stroke-width="4" stroke-linejoin="round"/>` : `<path d="${p}" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="7 7" opacity=".55"/><text x="80" y="96" text-anchor="middle" font-size="42" font-weight="700" font-family="Barlow Semi Condensed,sans-serif" fill="currentColor" opacity=".7">${n}</text>`}</svg>`;
};
function celebrate(html, art) {
  document.querySelector('.cheer')?.remove();
  const el = document.createElement('div'); el.className = 'cheer' + (calm.matches ? '' : ' fly'); el.setAttribute('role', 'status');
  const bits = calm.matches ? '' : Array.from({ length: 26 }, (x, i) => `<i style="left:${(i * 37) % 100}%;background:${COLORS.filter(Boolean)[i % 13]};animation-delay:${(i * 53) % 500}ms;--r:${(i * 97) % 360}deg"></i>`).join('');
  el.innerHTML = `${bits}<div class="cheer-card">${art}<div>${html}<button>Close</button></div></div>`;
  el.onclick = e => { if (e.target.closest('button, a')) el.remove(); };
  document.body.append(el);
}

/* ---------- Pages ---------- */
function Play(host, { st, save, Match, grade, Screen, withArt, weeks, later }) {
  const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const back = n => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() - n); return d; };
  const nums = weeks.map(Number), top = (h, p, extra = '') => `<section class="hero band"><div class="wrap intro" style="margin-bottom:0"><div><h1>${h}</h1></div><div><p>${p}</p>${extra}</div></div></section>`;
  let view = '', timer = 0, game = null;

  /* ----- Daily challenge ----- */
  const pool = nums.flatMap(n => LESSONS[n].daily.map(q => ({ ...q, n })));
  const daily = () => st().daily ??= { days: {}, seen: {} };
  function today() {
    const D = daily(), d = day();
    if (D.now?.d !== d || !pool.some(q => q.id === D.now.id)) {
      // One that was never shown comes first, then the one shown longest ago.
      const mix = s => { let h = 7; for (const c of s) h = Math.imul(h, 31) + c.charCodeAt(0) >>> 0; return Math.imul(h ^ h >>> 15, 2654435761) >>> 0; };
      const q = [...pool].sort((a, b) => (D.seen[a.id] || '').localeCompare(D.seen[b.id] || '') || mix(d + a.id) - mix(d + b.id))[0];
      D.now = { d, id: q.id, tries: 0 }; D.seen[q.id] = d; save();
    }
    return pool.find(q => q.id === D.now.id);
  }
  const streak = () => { const D = daily().days; let n = 0, i = D[day()] ? 0 : 1; while (D[day(back(i))]) { n++; i++; } return n; };
  const clean = s => s.toLowerCase().replace(/[‘’“”']/g, '"').replace(/\s+/g, ' ').replace(/^\.|;$/g, '').replace(/^class="(.*)"$/, '$1').trim();
  function dailyBox(box, say = '') {
    const q = today(), N = daily().now, done = N.done, n = streak();
    const week = [6, 5, 4, 3, 2, 1, 0].map(i => { const d = back(i), k = daily().days[day(d)], name = d.toLocaleDateString('en-GB', { weekday: 'short' }); return `<li class="${k ? 'did' : ''}" ${i ? '' : 'aria-current="date"'}><span>${name}</span><b>${k ? '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10l4 5 8-10" fill="none" stroke="currentColor" stroke-width="3"/></svg>' : ''}</b><small>${k ? 'done' : 'not done'}</small></li>`; }).join('');
    box.innerHTML = `<div class="daily"><div><p class="when">Today, from week ${q.n}</p><h2>${q.q}</h2>
      ${done ? `<div class="say ${done === 'right' ? 'yes' : ''}" tabindex="-1"><p><b>${done === 'right' ? 'Correct.' : 'The answer is'} <code>${esc(q.show || q.ok[0])}</code></b></p><p>${q.why}</p><p><a href="#week-${q.n}-${q.on}">Read this key point again</a></p></div><p class="lead">The next challenge comes tomorrow.</p>`
        : `<form class="row answer"><label for="daily-in">Your answer</label><input id="daily-in" type="text" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"><button class="go">Check</button>${N.hint ? '' : '<button type="button" data-p="hint">Give me a hint</button>'}${N.tries > 1 || N.hint ? '<button type="button" data-p="reveal">Show the answer</button>' : ''}</form><div class="say no" role="status">${say}</div>${N.hint ? `<div class="hints"><p><b>Hint</b></p><p>${q.hint}</p></div>` : ''}`}</div>
      <div class="streak"><p class="big">${n} ${n === 1 ? 'day' : 'days'}</p><p>${n ? done ? 'in a row. Well done.' : 'in a row. Answer today to continue.' : 'Answer today to start a streak.'}</p><ol>${week}</ol></div></div>`;
    const finish = r => { N.done = r; daily().days[day()] = r; save(); dailyBox(box); box.querySelector('.say').focus({ preventScroll: true }); if (r === 'right' && streak() % 7 === 0) celebrate(`<h3>${streak()} days in a row</h3><p>A little practice each day helps you remember.</p>`, kiteArt(q.n, true)); };
    const form = box.querySelector('form'); if (!form) return;
    form.onsubmit = e => {
      e.preventDefault(); const v = clean(form.querySelector('input').value); if (!v) return form.querySelector('input').focus();
      if (q.ok.some(a => clean(a) === v)) return finish('right');
      N.tries++; save(); const typed = form.querySelector('input').value; dailyBox(box, `Not yet. ${N.hint ? 'Look at the hint again.' : 'Try again, or ask for a hint.'}`); const i = box.querySelector('input'); i.value = typed; i.select(); i.focus({ preventScroll: true });
    };
    form.onclick = e => {
      const p = e.target.dataset.p; if (!p) return; const typed = form.querySelector('input').value;
      if (p === 'reveal') return finish('shown');
      N.hint = true; save(); dailyBox(box); const i = box.querySelector('input'); i.value = typed; i.focus({ preventScroll: true });
    };
  }

  /* ----- The kite collection ----- */
  const shelf = () => { const got = st().kites || {}; return `<div class="kites">${nums.map(n => `<a href="#week-${n}" class="${got[n] ? 'got' : ''}" aria-label="Week ${n}: ${got[n] ? 'kite earned' : 'no kite yet'}">${kiteArt(n, !!got[n])}</a>`).join('')}</div>`; };

  const best = id => st().battle?.[id], secs = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const boards = nums.flatMap(n => LESSONS[n].matches.map(m => ({ t: { ...m, kit: LESSONS[n].kit }, n })));

  function hub() {
    const got = Object.keys(st().kites || {}).filter(n => nums.includes(+n)).length, wins = boards.filter(b => best(b.t.id)).length;
    host.innerHTML = `<section class="hero band"><div class="wrap"><h1 style="margin-bottom:26px">Daily challenge</h1><div id="daily"></div></div></section>
      <section class="band"><div class="wrap half"><a class="door" href="#battle"><span class="door-art race" aria-hidden="true"><i></i><i></i><i></i></span><h2>CSS Battle</h2><p>Copy a layout against the clock, and try to beat your own time.</p><p><b>${wins ? `You have a time for ${wins} of ${boards.length} layouts` : `${boards.length} layouts to race`}</b></p></a>
        <a class="door" href="#playground"><span class="door-art code-art" aria-hidden="true"><i></i><i></i><i></i><i></i></span><h2>Playground</h2><p>Write your own page with HTML and Tailwind, and see it change as you type.</p><p><b>${st().ground ? 'Your last page is still here' : 'Start with an empty page or an example'}</b></p></a></div></section>
      <section class="band alt" id="kites"><div class="wrap"><h2>Your kites</h2><p class="lead">You get a kite when every question in a week is right and both layouts match. ${got ? `You have ${got} of ${nums.length}.` : ''}</p>${shelf()}</div></section>`;
    dailyBox(host.querySelector('#daily'));
  }

  /* ----- CSS Battle ----- */
  const board = () => {
    host.innerHTML = top('CSS Battle', 'Pick a layout. The clock starts when you press Start and stops when all three screens match.') + `<section class="band"><div class="wrap"><ul class="boards">${boards.map(({ t, n }, i) => `<li><div><b>${t.tab}</b><span>Week ${n}${best(t.id) ? `, best time ${secs(best(t.id))}` : ''}</span></div><button class="${best(t.id) ? '' : 'go'}" data-race="${i}" aria-label="Start ${t.tab}, week ${n}">${best(t.id) ? 'Try to beat it' : 'Start'}</button></li>`).join('')}</ul></div></section>`;
  };
  function race(i) {
    const { t, n } = boards[i], key = 'battle-' + t.id; st()[key] = [...t.start]; save();
    game = { t, i, t0: performance.now() };
    host.innerHTML = `<section class="band"><div class="wrap"><div class="exbar"><h1>${t.tab}</h1><p class="clock"><span id="race">0:00</span>${best(t.id) ? ` best ${secs(best(t.id))}` : ''}</p></div><div class="alt exlay" style="margin-top:22px"><div id="race-lab"></div></div><div class="row exnav"><button class="go" data-race="check">Check my page</button><button data-race="quit">Give up</button></div><div class="say" id="race-say" aria-live="polite"></div></div></section>`;
    Match(host.querySelector('#race-lab'), t, key, true); scrollTo(0, 0);
    clearInterval(timer); timer = setInterval(() => { const el = host.querySelector('#race'); if (!el || !game || game.over) return clearInterval(timer); el.textContent = secs(performance.now() - game.t0); }, 250);
  }
  async function judge(btn) {
    const g = game, ms = performance.now() - g.t0, key = 'battle-' + g.t.id, say = host.querySelector('#race-say'); btn.disabled = true; say.className = 'say'; say.textContent = 'Checking three screens…';
    try {
      const bad = await grade(g.t, [...st()[key]]); if (game !== g) return;
      if (bad.some(Boolean)) { say.className = 'say no'; say.innerHTML = `<p><b>${bad.filter(b => !b).length} of 3 screens match. The clock is still running.</b></p>${bad.filter(Boolean).map(b => `<p>${b}</p>`).join('')}`; return; }
      g.over = true; clearInterval(timer); const old = best(g.t.id), record = !old || ms < old; if (record) { (st().battle ??= {})[g.t.id] = Math.round(ms); save(); }
      host.querySelector('#race').textContent = secs(ms); host.querySelectorAll('.exnav button, .edit textarea').forEach(b => b.disabled = true);
      say.className = 'say yes'; say.innerHTML = `<p><b>All three screens match in ${secs(ms)}.</b> ${!old ? 'This is your first time to beat.' : record ? `${Math.max(1, Math.round((old - ms) / 1000))}s faster than before.` : `Your best is still ${secs(old)}.`}</p><div class="row"><button class="go" data-race="${g.i}">Race again</button><button data-race="quit">Choose another layout</button></div>`;
      if (old && record) celebrate(`<h3>New best time: ${secs(ms)}</h3><p>${g.t.tab}</p>`, kiteArt(boards[g.i].n, true));
    } catch (x) { if (game === g) { say.className = 'say no'; say.textContent = x === 'compile' ? 'Tailwind could not read the theme code. Check for a missing semicolon, colon or bracket.' : 'The page preview did not load. Check your internet connection, then try again.'; } }
    finally { if (!g.over) btn.disabled = false; }
  }

  /* ----- Playground ----- */
  const EXAMPLES = {
    'Empty page': '<main class="p-6">\n  \n</main>',
    'Kite card': '<main class="p-6">\n  <article class="mx-auto max-w-sm rounded-2xl bg-sky-100 p-6 text-center">\n    <img src="kite-red.svg" alt="Ember kite" class="mx-auto h-40">\n    <h1 class="mt-4 text-2xl font-bold">Ember</h1>\n    <p class="text-stone-600">Flies well in a strong wind.</p>\n    <button class="mt-6 rounded-lg bg-red-700 px-5 py-3 font-semibold text-white hover:bg-red-800">Order for 320 THB</button>\n  </article>\n</main>',
    'Own colours': '<style type="text/tailwindcss">\n@theme {\n  --color-brand: #115e59;\n  --color-accent: #fde047;\n}\n</style>\n\n<header class="bg-brand p-6 text-white md:p-12">\n  <h1 class="text-4xl font-bold md:text-6xl">Kite Day</h1>\n  <p class="mt-3 text-lg">Sunday, by the river</p>\n  <a class="mt-6 inline-block bg-accent px-6 py-3 font-bold text-stone-900">Sign up</a>\n</header>',
    'With JavaScript': '<main class="p-6">\n  <button id="btn" aria-expanded="false" class="rounded-lg bg-stone-900 px-4 py-2 text-white aria-expanded:bg-red-700">Menu</button>\n  <nav id="menu" class="mt-4 hidden">Kites, lessons, events</nav>\n</main>\n\n<script>\nconst btn = document.querySelector(\'#btn\')\nconst menu = document.querySelector(\'#menu\')\nbtn.onclick = () => {\n  const closed = menu.classList.toggle(\'hidden\')\n  btn.setAttribute(\'aria-expanded\', !closed)\n}\n</script>',
  };
  function ground() {
    if (st().ground === undefined) st().ground = EXAMPLES['Kite card'];
    host.innerHTML = top('Playground', 'Write HTML with Tailwind classes. For pictures, use <code>kite-red.svg</code>, or the same name with blue, pink or green.') + `<section class="band alt"><div class="wrap"><div class="lab ground"><div><div class="row">${Object.keys(EXAMPLES).map(x => `<button data-ex="${x}">${x}</button>`).join('')}</div><label for="ground-in" class="sr">Your HTML</label><textarea id="ground-in" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="soft"></textarea><div class="row"><button class="go" data-g="run">Run JavaScript</button><button data-g="copy">Copy code</button><button data-g="undo" hidden>Bring my page back</button></div><div class="say" aria-live="polite"></div></div>
      <div><div class="view" id="gview"></div><div class="row" style="margin-top:14px"><button data-c="contrast" aria-pressed="false">Check contrast</button><button data-c="access" aria-pressed="false">Check accessibility</button></div></div></div></div></section>`;
    const q = s => host.querySelector(s), ta = q('textarea'), say = q('.say'), sc = Screen(q('#gview'), { w: 375, tape: true, title: 'Your page' }); let checks, old;
    ta.value = st().ground;
    // Scripts run only when the student presses Run, so a page that hangs cannot lock the playground for good.
    const draw = js => { const code = []; const html = ta.value.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, (m, c) => (code.push(c), '')); q('[data-g=run]').hidden = !code.length; sc.view({ checks, script: js ? code.join('\n') : undefined }); sc.draw(withArt(html)); };
    sc.frame.onfail = x => { if (x === 'replaced') return; say.className = 'say no'; say.textContent = x === 'compile' ? 'Tailwind could not read the theme code. Check for a missing semicolon, colon or bracket.' : String(x).startsWith('js:') ? 'JavaScript error: ' + x.slice(3) : 'The page preview did not load. Check your internet connection, then reload.'; };
    sc.frame.ondrawn = () => { say.className = 'say'; say.textContent = ''; };
    const soon = later(() => draw(), 300); ta.oninput = () => { st().ground = ta.value; save(); soon(); };
    host.onclick = e => {
      const d = e.target.dataset;
      if (d.ex) { old = ta.value; ta.value = st().ground = EXAMPLES[d.ex]; save(); draw(); q('[data-g=undo]').hidden = false; }
      if (d.g === 'undo') { ta.value = st().ground = old; save(); draw(); e.target.hidden = true; ta.focus(); }
      if (d.g === 'run') draw(true);
      if (d.g === 'copy') navigator.clipboard?.writeText(ta.value).then(() => { say.className = 'say yes'; say.textContent = 'Copied.'; }, () => { ta.select(); say.className = 'say'; say.textContent = 'The code is selected. Press Ctrl + C, or Cmd + C on a Mac.'; });
      if (d.c) { checks = checks === d.c ? undefined : d.c; host.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === checks)); draw(); }
    };
    draw();
  }

  return {
    shelf,
    show(name) {
      if (name === view && name === 'playground') return;
      view = name; game = null; clearInterval(timer);
      host.onclick = e => { const r = e.target.closest('[data-race]')?.dataset.race; if (r === undefined) return; if (r === 'check') judge(e.target); else if (r === 'quit') { game = null; clearInterval(timer); board(); scrollTo(0, 0); } else race(+r); };
      ({ play: hub, battle: board, playground: ground })[name]();
    },
    hide() { if (view === 'playground') return; game = null; clearInterval(timer); },
  };
}
