// Pieces that several weeks use. Each weeks/weekN.js file adds one lesson to LESSONS.
//
// A lesson has:
//   intro      what the student can do afterwards
//   points     key points: [id, title, text, side], where side is code or a picture
//              refs lists its sources as [name, address]. Add one only after you have opened it
//              and compared it with the text. A point that is only advice has none
//   labs       pages with a mistake to fix
//   matches    layouts to copy, checked at each screen in `screens`
//   questions  review questions; ok is the index of the right option
//   daily      short questions with a typed answer; ok lists every answer that counts
//   hints      hints for boxes that hold no class names: { id of the lab or layout: { box number: [hint, hint] } }
//   demos      moving pictures below a key point (on). play.js describes them
// Each weeks/examN.js file adds exam and examMatch: questions and layouts only for exam practice.
//
// Extra settings of a lab or a layout:
//   mode       a switch above the page. Elements with data-demo="data-open" get that attribute when it is on
//   script     JavaScript that runs in the page; it can have editable boxes too
//   checks     'contrast' or 'access': live results below the page
//   raw        the boxes hold HTML, not only class names
//   motion     compare transitions and animations too
//
// In code, [[0]] is where the first editable box goes. start and answer hold one entry per box.
// short, if given, is the code that the student sees in place of the full code.
const LESSONS = {};
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const pre = s => `<pre class="code">${esc(s)}</pre>`;
const pair = (no, a, yes, b) => `<div class="pair"><div><p class="no">${no}</p>${pre(a)}</div><div><p class="yes">${yes}</p>${pre(b)}</div></div>`;
const both = (t1, a, t2, b) => `<div class="pair"><div><p>${t1}</p>${pre(a)}</div><div><p>${t2}</p>${pre(b)}</div></div>`;

const KITES = { red: ['#ff5436', '#ffdc32'], blue: ['#2f7bff', '#9be4ff'], pink: ['#ff69b0', '#ffd0e6'], green: ['#12a77c', '#c4f27b'] };
const card = (c, name, price) => `  <article class="rounded-lg bg-sky-100 p-4">
    <img src="kite-${c}.svg" alt="${name} kite" class="mx-auto h-28">
    <h3 class="font-bold">${name}</h3>
    <p>${price} THB</p>
  </article>`;
const CARDS = [card('red', 'Ember', 320), card('blue', 'Harbor', 290), card('pink', 'Lotus', 350), card('green', 'Paddy', 310)].join('\n');
const DEVICES = [{ name: 'Phone', w: 375 }, { name: 'Tablet', w: 768 }, { name: 'Desktop', w: 1280 }];
// Tailwind theme code in a page: the preview compiles it, as Vite does with src/style.css.
const themed = (css, html) => `<style type="text/tailwindcss">\n${css}\n</style>\n${html}`;
// off and on are the labels of the switch. The preview puts cls on <html> when it is on.
const MODES = {
  dark: { cls: 'dark', off: 'Light mode', on: 'Dark mode', tip: 'Switch between light and dark mode to test it.' },
  open: { off: 'Closed', on: 'Open', tip: 'Switch between closed and open to test it.' },
  calm: { cls: 'calm', off: 'Normal motion', on: 'Reduced motion', tip: 'Switch between normal and reduced motion to test it.' },
};
const CLOSED_OPEN = [{ name: 'Phone, closed', w: 375 }, { name: 'Phone, open', w: 375, on: true }, { name: 'Desktop', w: 1280 }];
// Numbered boxes for the moving pictures.
const bx = n => Array.from({ length: n }, (x, i) => `<i data-f>${i + 1}</i>`).join('');
