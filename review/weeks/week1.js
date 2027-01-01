// Week 1 uses plain CSS and Bootstrap 5.3, so its previews load Bootstrap in place of Tailwind.
const COL = (c, name, price) => `    <div class="[[1]]">
      <div class="p-3 bg-info-subtle rounded"><img src="kite-${c}.svg" alt="${name} kite" height="90"><h3 class="h5">${name}</h3><p class="mb-0">${price} THB</p></div>
    </div>`;
const COLS = [COL('red', 'Ember', 320), COL('blue', 'Harbor', 290), COL('pink', 'Lotus', 350), COL('green', 'Paddy', 310)].join('\n');

LESSONS[1] = {
 title: 'Frontend Review and Bootstrap', kit: 'bootstrap',
 intro: 'After this review, you can explain how component-based and utility-first frameworks differ. You can also build a simple page with the Bootstrap grid and components.',
 points: [
  { id: 'box', name: 'the box model', title: 'Padding and border can make a box wider than its width',
    refs: [['MDN: box-sizing', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/box-sizing'], ['Tailwind CSS: Preflight', 'https://tailwindcss.com/docs/preflight']],
    text: `<p>By default, <code>width</code> sets only the content. Padding and border are added outside it, so this box takes up 344px: 300 + 2 × 20 + 2 × 2.</p><p>With <code>box-sizing: border-box</code>, the width includes padding and border. Bootstrap and Tailwind both set this for you.</p>`,
    side: both('Takes up 344px', '.card {\n  width: 300px;\n  padding: 20px;\n  border: 2px solid;\n}', 'Takes up 300px', '.card {\n  box-sizing: border-box;\n  width: 300px;\n  padding: 20px;\n  border: 2px solid;\n}') },
  { id: 'cascade', name: 'cascade and specificity', title: 'The more specific selector wins, then the later one',
    refs: [['MDN: Specificity', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Specificity']],
    text: `<p>An id beats any number of classes, and a class beats any number of element names. If two selectors are equally specific, the rule that comes later in the CSS wins.</p><p>The order of names inside <code>class="…"</code> makes no difference.</p>`,
    side: pre('/* Both rules match <p class="note warning"> */\n.note    { color: gray; }\n.warning { color: red; }   /* wins: it comes later */\n\n/* Now this one wins: two classes beat one */\n.box .note { color: blue; }') },
  { id: 'grid', name: 'the Bootstrap grid', title: 'Container, then row, then column',
    refs: [['Bootstrap 5.3: Grid system', 'https://getbootstrap.com/docs/5.3/layout/grid/']],
    text: `<p>Columns must sit directly inside a <code>row</code>. Each row has 12 parts, and <code>col-md-4</code> takes 4 of them from 768px upwards. Extra columns move to the next line.</p><p>Like Tailwind, Bootstrap is mobile-first. However, <code>sm</code>, <code>lg</code> and <code>xl</code> start at different widths: 576, 992 and 1200px.</p>`,
    side: pre('<div class="container">\n  <div class="row">\n    <div class="col-12 col-md-4">One</div>\n    <div class="col-12 col-md-4">Two</div>\n    <div class="col-12 col-md-4">Three</div>\n  </div>\n</div>') + '<div class="cells" style="grid-template-columns:repeat(3,1fr);margin-top:14px"><i>4 of 12</i><i>4 of 12</i><i>4 of 12</i></div>' },
  { id: 'kinds', name: 'component-based and utility-first', title: 'Ready-made components or small utilities',
    refs: [['Bootstrap 5.3: Buttons', 'https://getbootstrap.com/docs/5.3/components/buttons/'], ['Tailwind CSS: Styling with utility classes', 'https://tailwindcss.com/docs/styling-with-utility-classes']],
    text: `<p>Bootstrap gives you finished components. You start quickly and pages look consistent, but a custom design means overriding its styles.</p><p>Tailwind gives you small classes that each do one job. You control every detail, but the HTML has more classes and you design the components yourself. Neither is always better: choose for the project.</p>`,
    side: both('Component-based: Bootstrap', '<button class="btn btn-primary">Buy</button>', 'Utility-first: Tailwind', '<button class="rounded-md bg-blue-600\n  px-4 py-2 text-white">Buy</button>') },
 ],
 labs: [
  { id: 'w1-box', tab: 'Box size', w: 375, title: 'A card that sticks out',
    task: 'The card should fit exactly inside the grey area, but it is too wide. Keep its padding and border, and fix the size.',
    code: `<style>\n.area { width: 300px; margin: 20px; background: #d6d3d1; }\n.card-box {\n  [[0]]\n}\n</style>\n<div class="area">\n  <div class="card-box">Kite repair kit</div>\n</div>`,
    start: ['box-sizing: content-box; width: 100%; padding: 20px; border: 4px solid #0d6efd;'], answer: ['box-sizing: border-box; width: 100%; padding: 20px; border: 4px solid #0d6efd;'],
    why: 'With <code>content-box</code>, the card is 300px plus 48px of padding and border. <code>border-box</code> includes both in the 300px.' },
  { id: 'w1-cascade', tab: 'Cascade', w: 375, title: 'A warning that stays grey',
    task: 'The warning should be red, but another rule wins. Change only the selector in the yellow box. Do not use <code>!important</code>.',
    code: `<style>\n.notice p { color: #78716c; }\n[[0]] { color: #dc2626; }\n</style>\n<div class="notice p-4">\n  <p>The shop is open today.</p>\n  <p class="warning">Strong wind after 15:00.</p>\n</div>`,
    start: ['.warning'], answer: ['.notice .warning'],
    why: '<code>.notice p</code> is one class and one element, so it beats <code>.warning</code>, which is one class. <code>.notice .warning</code> has two classes and wins.' },
  { id: 'w1-grid', tab: 'Columns', w: 1280, title: 'Cards that never share a row',
    task: 'On phones, one card per row is right. From 768px, there should be two per row, and from 992px, four. Remember that a row has 12 parts.',
    code: `<div class="container py-3">\n  <div class="row g-3">\n${COLS.replaceAll('[[1]]', '[[0]]')}\n  </div>\n</div>`,
    short: `<div class="container py-3">\n  <div class="row g-3">\n    <!-- the same classes on all four columns -->\n    <div class="[[0]]">…</div>\n  </div>\n</div>`,
    start: ['col-12'], answer: ['col-12 col-md-6 col-lg-3'],
    why: '12 ÷ 6 gives two columns and 12 ÷ 3 gives four. The number says how many parts one column takes, not how many columns there are.' },
 ],
 matches: [
  { id: 'w1-cards', tab: 'Card grid', spec: ['Phone: 2 cards per row', 'Tablet: 2 cards per row', 'Desktop: 4 cards per row', 'Gaps between cards: Bootstrap size 4'],
    code: `<div class="container py-3">\n  <div class="[[0]]">\n${COLS}\n  </div>\n</div>`,
    short: `<div class="container py-3">\n  <div class="[[0]]">\n    <!-- the same classes on all four columns -->\n    <div class="[[1]]">…</div>\n  </div>\n</div>`,
    start: ['', ''], answer: ['row g-4', 'col-6 col-lg-3'],
    why: 'Columns only line up inside a <code>row</code>, and <code>g-4</code> sets the gaps. <code>col-6</code> already covers the tablet, so you need no <code>md</code> class.' },
  { id: 'w1-page', tab: 'Page with sidebar', spec: ['The article and the sidebar sit in one row', 'Phone: article first, sidebar below, both full width', 'Tablet and desktop: article 8 parts, sidebar 4 parts', 'Button: Bootstrap’s green (success) button'],
    code: `<main class="container py-4">\n  <div class="[[0]]">\n    <article class="[[1]]">\n      <h1>Fly your first kite</h1>\n      <p>Pick a day with a steady breeze and an open field.</p>\n      <a class="[[2]]">Book a lesson</a>\n    </article>\n    <aside class="[[3]]">\n      <div class="bg-warning-subtle p-3">Next lesson: Saturday</div>\n    </aside>\n  </div>\n</main>`,
    start: ['', '', '', ''], answer: ['row', 'col-md-8', 'btn btn-success', 'col-md-4'],
    why: 'Below 768px, <code>col-md-*</code> is not active, so each column is full width. <code>btn</code> gives the shape and <code>btn-success</code> gives the colour, so you need both.' },
 ],
 questions: [
  { id: 'w1q1', on: 'box', q: 'How much width does this box take up with the default <code>box-sizing</code>?', code: 'width: 200px;\npadding: 10px;\nborder: 5px solid;', ok: 2, a: [
    ['200px', 'That is only the content. It would be the full width with <code>border-box</code>.'],
    ['215px', 'Padding and border are on both the left and the right.'],
    ['230px', '200 + 2 × 10 + 2 × 5. The default is <code>content-box</code>, so padding and border are added.']] },
  { id: 'w1q2', on: 'cascade', q: 'What colour is <code>&lt;p class="b a"&gt;</code>?', code: '.a { color: red; }\n.b { color: blue; }', ok: 1, a: [
    ['Red, because <code>a</code> comes last in the class attribute', 'The order in the attribute has no effect. Only the order in the CSS counts.'],
    ['Blue, because <code>.b</code> comes last in the CSS', 'Both selectors are one class, so the later rule wins.'],
    ['Neither, because they cancel out', 'CSS always chooses one winning value.']] },
  { id: 'w1q3', on: 'grid', q: 'You want three equal columns from 768px. Which class does each column need?', ok: 0, a: [
    ['<code>col-md-4</code>', 'Each column takes 4 of 12 parts, so three fit in a row.'],
    ['<code>col-md-3</code>', 'Each takes 3 of 12 parts, which makes four columns.'],
    ['<code>col-4</code>', 'This also gives three columns on phones, where they may be too narrow.']] },
  { id: 'w1q4', on: 'grid', q: 'Your <code>col-md-6</code> boxes stay stacked on a desktop. What is the most likely mistake?', ok: 1, a: [
    ['The page needs a <code>container-fluid</code>', 'A container affects the page width and side padding, not whether columns share a row.'],
    ['The columns are not directly inside a <code>row</code>', 'The row is the flex container that puts columns side by side.'],
    ['6 is too large a number', 'Two columns of 6 fill the 12 parts exactly.']] },
  { id: 'w1q5', on: 'kinds', q: 'A team needs a plain admin page by tomorrow and has no designer. Which reason best supports Bootstrap?', ok: 2, a: [
    ['Bootstrap pages are always faster to load', 'That depends on what each page loads, not on the approach.'],
    ['Tailwind cannot make forms or tables', 'It can, but the team would style them from small utilities.'],
    ['Its finished components already look consistent', 'With little time and no custom design, ready-made components save the most work.']] },
 ],
};

// The daily challenge, hints for boxes that hold no class names, and the moving pictures.
Object.assign(LESSONS[1], {
 daily: [
  { id: 'w1d1', on: 'grid', q: 'Which Bootstrap class goes around the columns of a grid?', ok: ['row'], hint: 'It sits between the container and the columns.', why: 'The order is always container, <code>row</code>, column.' },
  { id: 'w1d2', on: 'grid', q: 'Write the Bootstrap class for a column that fills half of the row on every screen.', ok: ['col-6'], hint: 'A row has 12 columns, and you need half of them.', why: 'Without a breakpoint in its name, the class applies to every width.' },
  { id: 'w1d3', on: 'grid', q: 'Write the Bootstrap class for a column that is one third of the row from <code>lg</code> up.', ok: ['col-lg-4'], hint: 'The breakpoint goes in the middle: <code>col-lg-…</code>', why: 'One third of 12 columns is 4.' },
  { id: 'w1d4', on: 'box', q: 'Which value of <code>box-sizing</code> counts padding and border as part of the width?', ok: ['border-box'], hint: 'It is named after the outer edge of the box.', why: 'Bootstrap and Tailwind both set it for you.' },
  { id: 'w1d5', on: 'box', q: 'A <code>content-box</code> element has <code>width: 200px</code>, <code>padding: 10px</code> and no border. How many pixels wide is it?', ok: ['220', '220px'], hint: 'There is padding on the left and on the right.', why: '200 + 10 + 10 = 220px.' },
  { id: 'w1d6', on: 'kinds', q: 'Next to <code>btn</code>, which Bootstrap class gives a button the main colour?', ok: ['btn-primary'], hint: 'It begins with <code>btn-</code>, and the colour is called primary.', why: '<code>btn</code> gives the shape, and <code>btn-primary</code> gives the colour.' },
  { id: 'w1d7', on: 'cascade', q: 'Two rules set the colour of the same element: <code>.note</code> and <code>#note</code>. Write the selector that wins.', ok: ['#note'], hint: 'One of them can match only a single element.', why: 'An ID is more specific than a class, so the order in the file does not matter here.' },
 ],
 hints: {
  'w1-box': { 0: ['The box is 100% wide, and its padding and border are added on top.', 'One property decides what the width includes. Change its value.'] },
  'w1-cascade': { 0: ['Both rules match. Which selector is more specific?', 'Use the class of the parent and the class of the element together.'] },
 },
 demos: [
  { on: 'box', title: 'Watch the box outgrow its width', base: `<div style="display:grid;gap:10px"><span class="dm-rule" style="width:200px">200px</span><div data-m="b" class="dm-a" style="width:200px;border:0 solid var(--dk)">Content</div></div>`, steps: [
   { k: 'width: 200px', css: {}, say: 'With no padding or border, the box is 200px wide.' },
   { k: '+ padding: 20px', css: { b: 'width:240px;padding:20px' }, say: 'The padding is added on both sides. The box is now 240px wide.' },
   { k: '+ border: 6px', css: { b: 'width:252px;padding:20px;border-width:6px' }, say: 'The border is added too, so the box is 252px wide.' },
   { k: '+ border-box', css: { b: 'width:200px;padding:20px;border-width:6px' }, say: 'Now 200px includes padding and border. The content gets less space, and the box fits again.' } ] },
  { on: 'grid', title: 'Watch the columns change', width: 'Page width', html: bx(4), at: [[0, 1, 'col-12'], [768, 2, 'col-md-6'], [992, 4, 'col-lg-3']], code: 'col-12 col-md-6 col-lg-3' },
 ],
});
