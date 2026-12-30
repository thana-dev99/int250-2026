// The home page: the list of weeks and the kite shop in the first picture. Lessons are in the weeks folder.
const COLORS = ['#ff9f87', '#7fd6f5', '#ffdc32', '#b9a5ff', '#ffb8d9', '#ffb545', '#9be37f', '', '#7fe0cf', '#ffa3a3', '#a8c5ff', '#f3d06b', '#e3a9f2', '#c5de62', '#ff9a5c'];
const K = '#0d2b2c', W = '#fff';
const r = (x, y, w, h, f = W, rx = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
const tx = (s, x, y, z, f = K, w = 700) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" font-family="Barlow,sans-serif" fill="${f}">${s}</text>`;

// [week, title, what you practise, small picture (78 x 58)]
const WEEKS = [
 [1, 'Frontend Review and Bootstrap', 'Compare component-based and utility-first CSS, and use the Bootstrap grid.', r(10,10,58,10,K)+r(10,24,17,24)+r(30.5,24,17,24)+r(51,24,17,24)],
 [2, 'Tailwind Installation and Setup', 'Set up Tailwind in a Vite project and define tokens with @theme.', r(10,10,58,38,K,4)+tx('@theme',16,33,12.5,W)],
 [3, 'Responsive Design and Breakpoints', 'Build one page for three screen sizes, then test and fix it.', r(8,12,36,26,K,3)+r(11,15,30,20)+r(40,20,18,26,K,3)+r(42.5,23,13,19)+r(58,28,12,20,K,3)+r(60,31,8,13)],
 [4, 'Layouts with Flexbox and Grid', 'Choose Flexbox or Grid, then build a navbar and a dashboard.', r(10,9,58,8,K)+r(10,21,18,28)+r(32,21,36,12)+r(32,37,16,12)+r(52,37,16,12)],
 [5, 'Typography and Text Styling', 'Make text easy to scan, and set Thai and English fonts.', tx('Aa',8,42,32)+tx('ก',50,42,28,W)],
 [6, 'Colors, Theme and Dark Mode', 'Create a theme with readable contrast, in light and dark.', r(12,10,27,38,W,0)+r(39,10,27,38,K,0)+`<circle cx="39" cy="29" r="10" fill="${K}"/><path d="M39 19a10 10 0 0 1 0 20z" fill="#fff"/>`],
 [7, 'Spacing, Margins and Sizing', 'Group content with a consistent spacing scale.', r(12,9,54,40,W)+r(20,17,38,24,K)+r(26,23,26,12,'#9be37f')],
 [8, 'Midterm', 'Weeks 1 to 7: written and practical.'],
 [9, 'Components and Responsive Patterns', 'Reuse components, and adapt tables, images and cards.', [10,31,52].map(x=>r(x,11,17,36)+r(x+3,14,11,13,K)+r(x+3,31,11,3,K)+r(x+3,37,7,3,K)).join('')],
 [10, 'Forms, Inputs and UI States', 'Show hover, focus, disabled and error states clearly.', r(10,10,58,14)+r(14,15,22,4,K)+`<rect x="11" y="30" width="56" height="16" rx="2" fill="#fff" stroke="#c22d12" stroke-width="3"/>`+r(16,36,30,4,'#c22d12')],
 [11, 'Animation and Transition', 'Use motion to explain what the interface is doing.', `<circle cx="20" cy="38" r="8" fill="#fff" opacity=".45"/><circle cx="35" cy="25" r="8" fill="#fff" opacity=".7"/><circle cx="56" cy="20" r="10" fill="${K}"/>`],
 [12, 'Tailwind with JavaScript', 'Control menus, modals and tabs by mouse, touch and keyboard.', r(10,9,58,40,K,3)+r(20,17,38,24)+r(25,22,20,4,K)+r(39,32,14,5,'#ff5436')],
 [13, 'UX and Accessibility', 'Find and fix problems with structure, keyboard use, contrast and alt text.', r(9,16,60,26,W,5)+`<rect x="9" y="16" width="60" height="26" rx="5" fill="none" stroke="${K}" stroke-width="4"/>`+tx('Tab',22,35,18)],
 [14, 'Usability Testing and Performance', 'Test with users and Lighthouse, make the page faster, then rank the problems.', [11,24,37].map((y,i)=>`<path d="M12 ${y+5}l4 4 8-9" fill="none" stroke="${K}" stroke-width="3.5"/>`+r(32,y+2,[34,26,30][i],6)).join('')],
 [15, 'Workshop', 'Build a page from a real brief within a time limit.', `<circle cx="39" cy="31" r="19" fill="#fff"/>`+r(36,5,6,8,K)+`<path d="M39 31V19M39 31l8 5" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`],
 [16, 'Term project presentation', 'Show your prototype on several devices and explain your choices.'],
 [17, 'Final', 'The whole course, mostly weeks 9 to 15.'],
];

const SHOP = `<header class="flex items-center justify-between px-6 py-4"><b class="text-xl">Sanam Kites</b><nav class="hidden gap-8 font-semibold md:flex"><a>Kites</a><a>Workshops</a><a>Visit us</a></nav><span class="rounded-md bg-stone-900 px-4 py-2 font-semibold text-white md:hidden">Menu</span></header>
<section class="grid items-center gap-4 bg-sky-200 px-6 py-8 md:grid-cols-2 lg:px-12"><div><h1 class="text-4xl font-bold lg:text-6xl">Kites for windy afternoons</h1><p class="mt-4 text-lg">Made by hand from paper and bamboo.</p><span class="mt-6 inline-block rounded-md bg-red-600 px-5 py-3 font-semibold text-white">See all kites</span></div><img src="kite-red.svg" alt="" class="mx-auto h-56 lg:h-72 max-md:order-first"></section>
<section class="grid grid-cols-2 gap-4 p-6 lg:grid-cols-4 lg:px-12">${CARDS}</section>`;
