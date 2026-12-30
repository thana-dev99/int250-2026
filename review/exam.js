// Exam practice: a timed mix of questions and layouts. app.js passes in the parts that the weekly pages also use.
// focus weeks give most of the questions, and other weeks give the rest: [from focus, from other].
const EXAMS = [
  { id: 'midterm', store: 'exam', key: 'exam-', name: 'Midterm practice', weeks: [1, 2, 3, 4, 5, 6, 7], focus: [1, 2, 3, 4, 5, 6, 7],
    lead: 'Answer random questions and build layouts from weeks 1 to 7 against the clock. At the end, you see which weeks to review again.',
    intro: 'Questions and layouts from weeks 1 to 7, against the clock.', real: 'the real midterm has a 1-hour written part and a 2.5-hour practical part, and its questions will differ',
    kinds: { short: { name: 'Short practice', minutes: 20, questions: [10, 0], layouts: [1, 0] }, long: { name: 'Long practice', minutes: 60, questions: [21, 0], layouts: [3, 0] } } },
  { id: 'final', store: 'final', key: 'final-', name: 'Final practice', weeks: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15], focus: [9, 10, 11, 12, 13, 14, 15],
    lead: 'The whole course, with most questions from weeks 9 to 15. It works like the midterm practice.',
    intro: 'Questions and layouts from the whole course, mostly from weeks 9 to 15, against the clock.', real: 'the real final has a 1-hour written part and a 3-hour practical part, and its questions will differ',
    kinds: { short: { name: 'Short practice', minutes: 20, questions: [7, 3], layouts: [1, 0] }, long: { name: 'Long practice', minutes: 60, questions: [14, 7], layouts: [2, 1] } } },
];
function Exam(X, { st, save, asked, explain, pointLinks, Match, grade }) {
  const host = document.getElementById(X.id), LAYOUT = 3; // a layout is worth one point for each screen
  const questions = {}, layouts = {}, other = X.weeks.filter(n => !X.focus.includes(n));
  for (const n of X.weeks) {
    const L = LESSONS[n], extra = L.exam || [];
    for (const q of [...L.questions, ...extra]) questions[q.id] = { q, n, extra: extra.includes(q) };
    for (const m of [...L.matches, ...(L.examMatch || [])]) layouts[m.id] = { t: { ...m, kit: L.kit }, n };
  }
  const mix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const key = id => X.key + id;
  let timer = 0, busy = false, asking = false;

  // Takes the same number from every week, then fills up at random. Questions that are only for exams come up more often.
  function pick(weeks, count) {
    const per = weeks.length ? Math.floor(count / weeks.length) : 0, chosen = [], rest = [];
    for (const n of weeks) {
      const pool = Object.values(questions).filter(x => x.n === n).map(x => [Math.random() + (x.extra ? .4 : 0), x.q.id]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
      chosen.push(...pool.slice(0, per)); rest.push(...pool.slice(per));
    }
    return [...chosen, ...mix(rest).slice(0, count - chosen.length)];
  }
  const build = (weeks, count) => mix(weeks).slice(0, count).map(n => mix(Object.keys(layouts).filter(id => layouts[id].n === n))[0]);
  function begin(kind) {
    const E = X.kinds[kind], chosen = [...pick(X.focus, E.questions[0]), ...pick(other, E.questions[1])], tasks = [...build(X.focus, E.layouts[0]), ...build(other, E.layouts[1])];
    for (const id of tasks) delete st()[key(id)];
    st()[X.store] = { kind, end: Date.now() + E.minutes * 60000, at: 0, pick: {}, items: [...mix(chosen).map(id => ({ q: id, order: mix([0, 1, 2]) })), ...tasks.map(id => ({ m: id }))] };
    asking = false; save(); show(); tick(); scrollTo(0, 0);
  }
  const answered = (x, i) => x.q ? st()[X.store].pick[x.q] !== undefined : (st()[key(x.m)] || []).some((v, j) => v !== layouts[x.m].t.start[j]);

  function show() {
    const ex = st()[X.store];
    if (!ex) return startPage();
    if (ex.done) return results();
    if (busy) return;
    const x = ex.items[ex.at], n = ex.items.length;
    host.innerHTML = `<section class="band"><div class="wrap">
      <div class="exbar"><h1>${X.name}</h1><p class="clock"><span id="clock"></span> left</p></div>
      <div class="nums" role="group" aria-label="Go to a question">${ex.items.map((y, i) => `<button data-go="${i}" class="${answered(y) ? 'did' : ''}" ${i === ex.at ? 'aria-current="true"' : ''} aria-label="${y.q ? 'Question' : 'Layout'} ${i + 1}${answered(y) ? ', answered' : ''}">${i + 1}</button>`).join('')}</div>
      <div id="exitem"></div>
      <div class="row exnav"><button data-go="${ex.at - 1}" ${ex.at ? '' : 'disabled'}>Previous</button><button data-go="${ex.at + 1}" ${ex.at < n - 1 ? '' : 'disabled'}>Next</button><button class="go" data-ex="submit">Finish and see results</button></div>
      <div class="say" id="exsay" aria-live="polite"></div></div></section>`;
    const box = host.querySelector('#exitem');
    if (x.q) {
      const { q } = questions[x.q], p = ex.pick[x.q];
      box.innerHTML = `<div class="q">${asked(q, ex.at + 1)}<fieldset aria-labelledby="${q.id}-t">${x.order.map(j => `<button data-pick="${j}" aria-pressed="${p === j}"><span>${q.a[j][0]}</span></button>`).join('')}</fieldset></div>`;
    } else {
      const { t } = layouts[x.m];
      box.innerHTML = `<h2 style="margin:26px 0 6px;font-size:28px">${ex.at + 1}. Layout: ${t.tab}</h2><p class="lead" style="margin-bottom:20px">Write the classes that make your page look like the target. Each of the three screens is worth one point.</p><div class="alt exlay"></div>`;
      Match(box.lastChild, t, key(x.m), true);
    }
    if (asking) confirm();
    clock();
  }
  function confirm() {
    const left = st()[X.store].items.filter(x => !answered(x)).length, say = host.querySelector('#exsay');
    say.innerHTML = `<p><b>${left} ${left === 1 ? 'item has' : 'items have'} no answer yet.</b></p><div class="row"><button class="go" data-ex="sure">Finish anyway</button><button data-ex="back">Keep working</button></div>`;
  }
  async function finish(late) {
    const ex = st()[X.store]; if (!ex || ex.done || busy) return;
    busy = true; clearInterval(timer);
    const tasks = ex.items.filter(x => x.m), say = host.querySelector('#exsay');
    if (say) { say.className = 'say'; say.textContent = tasks.length ? 'Checking your layouts…' : 'Adding up your score…'; }
    const marks = {};
    for (const { m } of tasks) {
      const { t } = layouts[m], vals = [...(st()[key(m)] || t.start)];
      try { marks[m] = await grade(t, vals); } catch (x) { marks[m] = x === 'compile' ? screens(t).map(() => 'Tailwind could not read the theme code.') : null; }
    }
    if (st()[X.store] === ex) { ex.done = { marks, late: !!late }; save(); }
    busy = false; asking = false;
    if (!host.hidden) { show(); scrollTo(0, 0); }
  }
  const screens = t => t.screens || DEVICES;

  function results() {
    const ex = st()[X.store], by = {}, missed = [];
    const add = (n, got, max) => { const w = by[n] ??= { got: 0, max: 0, missed: [] }; w.got += got; w.max += max; return w; };
    let skipped = 0;
    for (const x of ex.items) {
      if (x.q) { const { q, n } = questions[x.q], ok = ex.pick[x.q] === q.ok, w = add(n, +ok, 1); if (!ok) w.missed.push(q); }
      else { const mk = ex.done.marks[x.m]; if (!mk) { skipped++; continue; } const w = add(layouts[x.m].n, mk.filter(b => !b).length, LAYOUT); if (mk.some(Boolean)) w.layout = true; }
    }
    const weeks = Object.entries(by).map(([n, w]) => ({ n: +n, ...w, pc: w.got / w.max })), got = weeks.reduce((s, w) => s + w.got, 0), max = weeks.reduce((s, w) => s + w.max, 0);
    const weak = weeks.filter(w => w.pc < 1).sort((a, b) => a.pc - b.pc);
    host.innerHTML = `<section class="hero band"><div class="wrap intro" style="margin-bottom:0"><div><h1>You got ${got} of ${max} points</h1></div><div><p>${ex.done.late ? 'Time ran out, so your answers were handed in as they were. ' : ''}${weak.length ? `Start your review with week ${weak[0].n}.` : 'Every answer is right.'} A question is worth 1 point and a layout is worth 3.</p><div class="row">${weak.length ? `<a class="btn go" href="#week-${weak[0].n}">Review week ${weak[0].n}</a>` : ''}<button data-ex="new">New practice</button></div></div></div></section>
    <section class="band"><div class="wrap">${skipped ? `<div class="say no" style="margin:0 0 24px"><p>${skipped === 1 ? 'One layout' : skipped + ' layouts'} could not be checked, so the score leaves it out. Check your internet connection.</p><button data-ex="recheck">Check again</button></div>` : ''}
      <h2>Your score for each week</h2><div class="weekbars">${weeks.map(w => `<a href="#week-${w.n}">Week ${w.n}</a><div><i style="width:${w.pc * 100}%"></i></div><b>${w.got} / ${w.max}</b><p>${w.pc === 1 ? 'All correct' : 'Review ' + [w.missed.length ? pointLinks(w.missed) : '', w.layout ? `<a href="#week-${w.n}-match">layout practice</a>` : ''].filter(Boolean).join(' and ')}</p>`).join('')}</div></div></section>
    <section class="band alt"><div class="wrap"><h2 style="margin-bottom:22px">Your answers</h2>${ex.items.map((x, i) => {
      if (x.q) { const { q } = questions[x.q], p = ex.pick[x.q]; return `<div class="q">${asked(q, i + 1)}<fieldset disabled aria-labelledby="${q.id}-t">${x.order.map(j => `<button disabled class="${j === q.ok ? 'yes' : j === p ? 'no' : ''}"><span>${q.a[j][0]}</span></button>`).join('')}${explain(q, p)}</fieldset></div>`; }
      const { t } = layouts[x.m], mk = ex.done.marks[x.m], mine = st()[key(x.m)] || t.start;
      return `<div class="q"><div><h3>${i + 1}. Layout: ${t.tab}</h3><ul class="spec" style="margin-top:12px">${t.spec.map(s => `<li>${s}</li>`).join('')}</ul></div><div><div class="say ${mk && !mk.some(Boolean) ? 'yes' : 'no'}" style="margin-top:0">${!mk ? '<p>This layout could not be checked.</p>' : mk.some(Boolean) ? `<p><b>${mk.filter(b => !b).length} of 3 screens match.</b></p>${mk.filter(Boolean).map(b => `<p>${b}</p>`).join('')}` : '<p><b>All three screens match.</b></p>'}<p>${t.why}</p></div><ol class="boxes">${t.answer.map((a, j) => `<li><p>You wrote ${mine[j].trim() ? `<code>${esc(mine[j])}</code>` : 'nothing'}</p><p>One answer is <code>${esc(a)}</code></p></li>`).join('')}</ol></div></div>`;
    }).join('')}</div></section>`;
  }
  function startPage() {
    const sum = a => a[0] + a[1], count = Object.keys(questions).length, tasks = Object.keys(layouts).length;
    host.innerHTML = `<section class="hero band"><div class="wrap intro" style="margin-bottom:0"><div><h1>${X.name}</h1></div><div><p>${X.intro} You can move between them and change your answers until you finish. Then you see every answer explained, and which weeks to review.</p></div></div></section>
    <section class="band"><div class="wrap half">${Object.entries(X.kinds).map(([k, E]) => `<div class="kind"><h2>${E.name}</h2><p class="big">${E.minutes} minutes</p><p>${sum(E.questions)} questions and ${sum(E.layouts) === 1 ? '1 layout' : sum(E.layouts) + ' layouts'}. ${k === 'short' ? 'Good for a quick look at what you have forgotten.' : 'Good for the last days before the exam. Every week comes up.'}</p><button class="go" data-begin="${k}">Start ${E.minutes} minutes</button></div>`).join('')}</div>
    <div class="wrap"><p class="lead" style="margin-top:32px">Each practice draws from ${count} questions and ${tasks} layouts, so the next one will be different. The clock keeps running if you close the page. This is practice only: ${X.real}.</p></div></section>`;
  }
  function clock() {
    const el = host.querySelector('#clock'), ex = st()[X.store]; if (!el || !ex) return;
    const s = Math.max(0, Math.ceil((ex.end - Date.now()) / 1000)); el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; el.parentNode.classList.toggle('low', s < 120);
  }
  function tick() { clearInterval(timer); timer = setInterval(() => { const ex = st()[X.store]; if (!ex || ex.done) return clearInterval(timer); clock(); if (Date.now() >= ex.end) finish(true); }, 500); }

  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const { go, pick, ex: act, begin: kind } = b.dataset, ex = st()[X.store];
    if (kind) return begin(kind);
    if (busy) return;
    if (go !== undefined) { ex.at = +go; asking = false; save(); show(); host.querySelector('.nums [aria-current]').focus({ preventScroll: true }); }
    if (pick !== undefined) { ex.pick[ex.items[ex.at].q] = +pick; save(); show(); host.querySelector(`[data-pick="${pick}"]`).focus({ preventScroll: true }); }
    if (act === 'submit') { if (ex.items.every(answered)) finish(); else { asking = true; confirm(); } }
    if (act === 'sure') finish();
    if (act === 'back') { asking = false; host.querySelector('#exsay').innerHTML = ''; }
    if (act === 'new') { delete st()[X.store]; save(); show(); scrollTo(0, 0); }
    if (act === 'recheck') { const late = ex.done.late; b.disabled = true; b.textContent = 'Checking…'; delete ex.done; finish(late); }
  });
  return { show, resume() { const ex = st()[X.store]; if (ex && !ex.done) tick(); } };
}
