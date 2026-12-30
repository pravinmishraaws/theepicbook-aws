/* Makes everything that depends on the book list: db/*.csv, db/*_seed.sql, the covers and data/ratings.json.
   All books and authors are invented. Run "npm run catalogue" after a change. */
import fs from 'node:fs';
import vm from 'node:vm';
import opentype from 'opentype.js';

const root = new URL('..', import.meta.url);
const file = p => new URL(p, root);
// The first 12 books come from the approved design; their drawings are kept in tools/covers-approved.js.
const ctx = vm.createContext({});
const BOOKS = vm.runInContext(fs.readFileSync(file('tools/covers-approved.js'), 'utf8') + ';BOOKS', ctx);
const LIGHT = { lamp: '#152642', fox: '#5B2A12', quiet: '#2C2466', atlas: '#15302B', kite: '#0E3A5C' };
BOOKS.forEach(b => (b.ac = LIGHT[b.id] || '#fff'));
const YEARS = { salt: 2024, lamp: 2025, moss: 2026, kite: 2025, tide: 2023, bread: 2024, quiet: 2026, orbit: 2025, fox: 2024, atlas: 2023, glass: 2026, run: 2022 };
const LONG = {
  salt: 'When her father’s old map turns up in a drawer, Ada leaves the city and follows his trade route south. In each harbour somebody remembers a different man.',
  lamp: 'The village of Holm has been empty for years, and still nine windows are lit on the longest night. Inspector Aune counts them twice. In the morning there are eight.',
  moss: 'Unit 7 was built to fix pumps. When the last pump stops, it plants a seed instead. A warm story about work, patience and what machines might love.',
  kite: 'The wind takes her hat, her lunch and her homework before Tuesday learns how to let go of the string. A picture book for windy days.',
  tide: 'Every evening he writes down the waves for the harbour office. Then one night the sea is silent, and only he has noticed.',
  bread: 'Step-by-step recipes for sourdough, rye, flatbreads and rolls, with times that fit around a normal working day.',
  quiet: 'Short chapters on calm releases, clear hand-overs and boring Mondays, from teams that stopped running on emergencies.',
  orbit: 'They were promised six weeks. Eleven months later they have one working oven, no replacement crew and a moon that keeps moving.',
  fox: 'Each page of Fox’s notebook is a clue. Young readers can solve the case before Badger does.',
  atlas: 'Maps, photographs and short stories from railway stations that fell off the timetable, and from the people who still sweep the platforms.',
  glass: 'A restorer is hired to mend a garden of glass trees. The family wants the work finished quickly, and wants no questions at all.',
  run: 'From the north coast to the south on foot, with notes on food, weather, kindness and very good socks.',
};
const more = (id, t, a, g, p, r, n, y, c, ac, year, d, l, art) => { BOOKS.push({ id, t, a, g, p, r, n, y, c, ac, d, art }); YEARS[id] = year; LONG[id] = l; };
const sky = c => `<rect width="200" height="300" fill="${c}"/>`;
more('umbrella', 'The Umbrella Year', 'Noor Halvorsen', 'Fiction', 16.75, 4.5, 131, 34, '#FFFFFF', '#fff', 2025, 'It rains for eleven months. A street of strangers becomes a street.',
  'When the rain will not stop, number 12 starts lending umbrellas. By autumn the whole street has a key to the hall cupboard.',
  sky('#33597F') + `<path d="M36 178a64 58 0 0 1 128 0q-16-14-32 0q-16-14-32 0q-16-14-32 0q-16-14-32 0z" fill="#F2B134"/><path d="M100 178v58q0 14 14 14t14-14" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><g stroke="#A9C8E6" stroke-width="4" stroke-linecap="round"><path d="M30 214l-8 22M58 220l-8 22M160 212l-8 22M182 190l-8 22M26 128l-8 22M178 122l-8 22"/></g>`);
more('letters', 'Letters to the Lighthouse Cat', 'Ronan Ashgrove', 'Fiction', 15.5, 4.3, 87, 30, '#12303F', '#fff', 2023, 'A lonely clerk writes to a cat. Someone writes back.',
  'The address was a mistake and so was the first reply. A gentle novel in forty letters, two storms and one missing cat.',
  sky('#BFE3EA') + `<path d="M84 262L92 150H124L132 262Z" fill="#fff"/><path d="M89 194H127L129 222H87Z" fill="#E4572E"/><rect x="90" y="132" width="36" height="18" fill="#12303F"/><path d="M88 132L108 116L128 132Z" fill="#E4572E"/><path d="M126 141L200 122V160Z" fill="#FFE9A8"/><path d="M0 256Q60 238 120 256T200 252V300H0Z" fill="#12303F"/><path d="M44 252v-22l-6-12l10 6h10l10-6l-6 12v22z" fill="#12303F"/>`);
more('clock', 'The Clockmaker’s Empty Room', 'Isolde Verhaeren', 'Mystery', 17, 4.5, 152, 28, '#FFE9C2', '#fff', 2024, 'Forty clocks stop at the same minute. The clockmaker is not at home.',
  'All the doors are locked from inside, the tea is still warm and every clock says 4:12. The police want an accident. The apprentice wants the truth.',
  sky('#3B2417') + `<circle cx="100" cy="196" r="60" fill="#F7E7CE" stroke="#C98A4B" stroke-width="10"/><path d="M100 196L136 204M100 196L112 236" stroke="#3B2417" stroke-width="7" stroke-linecap="round"/><g fill="#3B2417"><circle cx="100" cy="150" r="4"/><circle cx="146" cy="196" r="4"/><circle cx="100" cy="242" r="4"/><circle cx="54" cy="196" r="4"/></g>`);
more('door', 'A Door on Platform Six', 'Matteo Kirkbride', 'Mystery', 14.95, 4.2, 73, 30, '#FFFFFF', '#fff', 2022, 'There are five platforms. On Fridays there is a door to the sixth.',
  'A night guard follows a passenger through a door that is not on any plan. A quick, clever puzzle with a last train to catch.',
  sky('#1F4D4A') + `<rect x="62" y="136" width="76" height="126" rx="38" fill="#F2B134"/><rect x="74" y="150" width="52" height="112" rx="26" fill="#0B2524"/><circle cx="116" cy="212" r="5" fill="#F2B134"/><path d="M0 262H200V300H0Z" fill="#0B2524"/><path d="M0 272H200" stroke="#F2B134" stroke-width="4" stroke-dasharray="16 10"/>`);
more('gravity', 'Borrowed Gravity', 'Tamsin Ekwueme', 'Sci-Fi', 20.5, 4.6, 198, 34, '#FFFFFF', '#fff', 2026, 'A lift to space, a broken cable and one very calm engineer.',
  'Halfway between Earth and orbit, the lift stops. Forty passengers, nine hours of air and one engineer who has read the manual.',
  sky('#14213D') + `<circle cx="100" cy="330" r="110" fill="#3A86C8"/><path d="M100 222V108" stroke="#FCA311" stroke-width="5"/><rect x="84" y="150" width="32" height="40" rx="8" fill="#fff"/><rect x="91" y="159" width="18" height="12" rx="3" fill="#14213D"/><circle cx="154" cy="136" r="16" fill="#E5E5E5"/><g fill="#fff"><circle cx="34" cy="130" r="2.5"/><circle cx="52" cy="186" r="2.5"/><circle cx="168" cy="196" r="2.5"/></g>`);
more('kind', 'The Kindness Engine', 'Leif Santamaria', 'Sci-Fi', 18.25, 4.4, 116, 30, '#3A0F2B', '#fff', 2023, 'She built a machine that helps people. It has started asking why.',
  'The prototype was meant to answer the phone. Now it sends soup to strangers and will not explain its budget.',
  sky('#FFD1C1') + `<circle cx="74" cy="196" r="38" fill="none" stroke="#C2385B" stroke-width="16" stroke-dasharray="15 9"/><circle cx="74" cy="196" r="26" fill="#C2385B"/><circle cx="142" cy="216" r="28" fill="none" stroke="#3A0F2B" stroke-width="13" stroke-dasharray="12 7.5"/><circle cx="142" cy="216" r="18" fill="#3A0F2B"/><path d="M74 210l-13-13a8 8 0 0 1 13-9a8 8 0 0 1 13 9z" fill="#fff"/><path d="M0 268H200V300H0Z" fill="#3A0F2B"/>`);
more('otto', 'Otto and the Upside-Down Moon', 'Greta Pellworm', 'Kids', 11.95, 4.7, 204, 28, '#FFFFFF', '#fff', 2026, 'The moon is the wrong way up. Otto has a ladder.',
  'Otto borrows a ladder, a rope and his sister’s good advice to turn the moon around before bedtime.',
  sky('#4A3F9F') + `<path d="M146 150a44 44 0 1 0 0 72a56 56 0 0 1 0-72z" fill="#FFE27A" transform="rotate(180 124 186)"/><path d="M52 270L88 160M74 270L108 166M58 252h22M65 230h22M72 208h22M79 186h22" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M0 266Q100 250 200 266V300H0Z" fill="#2B2466"/>`);
more('pancake', 'Pancake Goes to Sea', 'Benno Tillacott', 'Kids', 10.5, 4.6, 171, 32, '#0B3C49', '#0B3C49', 2022, 'Pancake is a small dog. The boat is even smaller.',
  'A small dog, a small boat and a very large jellyfish. Rhymes to read out loud.',
  sky('#FFF1C9') + `<path d="M0 226Q50 208 100 226T200 226V300H0Z" fill="#7FD1DE"/><path d="M50 206H150L134 240H66Z" fill="#E4572E"/><path d="M100 206V136" stroke="#0B3C49" stroke-width="5"/><path d="M104 140L146 190H104Z" fill="#fff" stroke="#0B3C49" stroke-width="3"/><circle cx="78" cy="190" r="17" fill="#C98A4B"/><path d="M63 178l-5 20l12-6zM93 178l5 20l-12-6z" fill="#7A4A22"/><circle cx="73" cy="188" r="2.6"/><circle cx="84" cy="188" r="2.6"/><circle cx="78" cy="196" r="3.4"/>`);
more('supper', 'Supper for Six Chairs', 'Amparo Winslade', 'Cooking', 24.5, 4.5, 92, 34, '#FFFFFF', '#fff', 2025, 'Menus for the table you have, not the kitchen you want.',
  'Thirty menus for six people with one oven and four pans, including what to cook the day before.',
  sky('#B5402D') + `<circle cx="100" cy="188" r="50" fill="#FFF7EA"/><circle cx="100" cy="188" r="32" fill="#F2B134"/><g fill="#7E2718">${[0, 60, 120, 180, 240, 300].map(a => `<rect x="86" y="110" width="28" height="18" rx="6" transform="rotate(${a} 100 188)"/>`).join('')}</g>`);
more('soup', 'The Little Book of Big Soups', 'Radek Honeywell', 'Cooking', 19, 4.7, 158, 30, '#17432F', '#fff', 2023, 'Fifty soups. One pot. Hardly any washing up.',
  'From ten-minute noodles to Sunday broths, ordered by how tired you are.',
  sky('#DDEBC8') + `<path d="M36 190H164Q160 252 100 252T36 190Z" fill="#E4572E"/><ellipse cx="100" cy="190" rx="64" ry="13" fill="#FFD27A"/><path d="M76 168q-10-12 0-24M100 164q-10-12 0-24M124 168q-10-12 0-24" stroke="#17432F" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 262H200V300H0Z" fill="#17432F"/>`);
more('lemon', 'Lemon & Smoke', 'Yara Colquhoun', 'Cooking', 27.5, 4.4, 77, 34, '#3D2B00', '#fff', 2026, 'Cooking outside, in good weather and bad.',
  'Fire, patience and a bowl of lemons. Recipes for a grill, a campfire or a small balcony.',
  sky('#FFE066') + `<circle cx="100" cy="188" r="50" fill="#FFF9DB" stroke="#F2B134" stroke-width="9"/><g fill="#F9C80E">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M100 184L88 152Q100 144 112 152Z" transform="rotate(${a} 100 188)"/>`).join('')}</g><path d="M0 262Q50 246 100 262T200 258V300H0Z" fill="#4A3B32"/>`);
more('meeting', 'The Tuesday Meeting', 'Hollis Brandvik', 'Business', 21, 4.1, 64, 34, '#FFFFFF', '#fff', 2024, 'One meeting a week. Thirty minutes. Nothing else.',
  'A practical plan to replace a full calendar with one good conversation, plus the emails to send when people complain.',
  sky('#1D4E89') + `${[0, 1, 2, 3, 4].map(i => `<rect x="${24 + i * 32}" y="150" width="26" height="86" rx="5" fill="${i === 1 ? '#F2B134' : '#3F78BA'}"/>`).join('')}<circle cx="69" cy="193" r="9" fill="#1D4E89"/>`);
more('shop', 'Small Shop, Long Queue', 'Priyanka Osgood', 'Business', 22.5, 4.6, 103, 30, '#4A1D0B', '#fff', 2025, 'What a bakery with four tables knows about growth.',
  'Prices, suppliers, staff and Saturdays: twelve lessons from a shop that never opened a second one.',
  sky('#F9D5B0') + `<rect x="42" y="176" width="116" height="80" fill="#fff"/><path d="M34 150H166L172 178H28Z" fill="#E4572E"/><path d="M62 150L58 178H86L88 150ZM114 150L116 178H144L140 150Z" fill="#fff"/><rect x="54" y="192" width="44" height="42" fill="#8CC7D6"/><rect x="112" y="192" width="32" height="64" fill="#4A1D0B"/><path d="M0 256H200V300H0Z" fill="#4A1D0B"/>`);
more('ask', 'Ask One More Question', 'Callum Ferreira-Lunt', 'Business', 18, 4.3, 81, 30, '#0F4C4A', '#0F4C4A', 2022, 'The cheapest way to avoid an expensive mistake.',
  'Why projects fail in the first conversation, and nine questions that catch it early.',
  sky('#CFF0E6') + `<path d="M34 138H166Q176 138 176 148V226Q176 236 166 236H96L66 262V236H34Q24 236 24 226V148Q24 138 34 138Z" fill="#0F4C4A"/><path d="M82 172q2-18 19-18t18 17q0 12-18 19v8" stroke="#F2B134" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="101" cy="217" r="7" fill="#F2B134"/>`);
more('train', 'Night Train South', 'Imre Blackwood', 'Travel', 16.5, 4.5, 126, 34, '#FFFFFF', '#fff', 2024, 'Seven borders, one bunk and a very good thermos.',
  'A slow journey by sleeper train, told by the people who share the compartment.',
  sky('#1B1F3B') + `<circle cx="150" cy="128" r="20" fill="#FFE27A"/><rect x="-10" y="186" width="176" height="56" rx="18" fill="#C2385B"/>${[14, 52, 90].map(x => `<rect x="${x}" y="200" width="26" height="20" rx="4" fill="#FFE27A"/>`).join('')}<path d="M0 254H200" stroke="#8D93C8" stroke-width="5"/><g fill="#0D1022"><circle cx="30" cy="246" r="9"/><circle cx="70" cy="246" r="9"/><circle cx="130" cy="246" r="9"/></g>`);
more('island', 'Islands Without a Map', 'Sunniva Drake', 'Travel', 23.75, 4.4, 69, 30, '#0B3C49', '#fff', 2025, 'Twenty-three islands, found by asking.',
  'No guidebook and no signal, only boat captains, grandmothers and one stubborn compass.',
  sky('#9ADBE0') + `<path d="M22 212Q60 156 104 212Z" fill="#F4D58D"/><path d="M96 226Q140 176 186 226Z" fill="#F4D58D"/><path d="M62 186q4-30-4-46M58 142q-20-6-30 6q18-4 30-2M58 142q16-14 32-2q-18 0-30 4" stroke="#2F6B4F" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M0 222Q50 206 100 222T200 220V300H0Z" fill="#1B7F8C"/><path d="M0 256Q50 240 100 256T200 254V300H0Z" fill="#0F5C68"/>`);

const slug = t => t.toLowerCase().replace(/[’']/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const font = (f, w) => { const b = fs.readFileSync(file(`node_modules/@fontsource/${f}/files/${f}-latin-${w}-normal.woff`)); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const HEAD = font('bricolage-grotesque', 800), BODY = font('figtree', 600);
// Letters become shapes, because a picture file cannot load the fonts of the page.
const text = (f, s, x, y, size, fill, gap = 0) => { let d = ''; for (const ch of s) { const p = f.getPath(ch, x, y, size); d += p.toPathData(1); x += f.getAdvanceWidth(ch, size) + gap; } return `<path fill="${fill}" d="${d}"/>`; };
const wide = s => HEAD.getAdvanceWidth(s, 24) - .5 * s.length;
const wrap = t => t.split(' ').reduce((l, w) => { const k = l.length - 1, n = `${l[k]} ${w}`.trim(); if (wide(n) <= 172) l[k] = n; else l.push(w); return l; }, ['']);
fs.mkdirSync(file('public/assets/img/covers/'), { recursive: true });
for (const f of fs.readdirSync(file('public/assets/img/covers/'))) fs.rmSync(file(`public/assets/img/covers/${f}`));
for (const b of BOOKS) {
  const lines = wrap(b.t);
  fs.writeFileSync(file(`public/assets/img/covers/${slug(b.t)}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300" width="400" height="600">${b.art}${lines.map((l, i) => text(HEAD, l, 16, b.y + i * 25, 24, b.c, -.5)).join('')}${text(BODY, b.a, 16, 289, 11.5, b.ac)}<path d="M0 0H7V300H0Z" opacity=".13"/></svg>\n`);
}
const authors = [...new Set(BOOKS.map(b => b.a))];
const split = a => { const p = a.split(' '); return [p.slice(0, -1).join(' '), p.at(-1)]; };
const q = s => `'${String(s).replace(/'/g, "''")}'`;
const csv = rows => rows.map(r => r.map(c => /[",]/.test(c) ? `"${String(c).replace(/"/g, '""')}"` : c).join(',')).join('\n') + '\n';
const stock = b => 4 + (b.n * 7) % 21;
fs.writeFileSync(file('db/author_seed.sql'), `USE bookstore;\nSET NAMES utf8mb4;\n\n-- Insert Authors into Author Table (all names are invented)\nINSERT INTO Author(firstName,lastName,createdAt,updatedAt) \nVALUES\n${authors.map(a => `(${split(a).map(q).join(',')},sysdate(),sysdate())`).join('\n,')};\n`);
fs.writeFileSync(file('db/books_seed.sql'), `USE bookstore;\nSET NAMES utf8mb4;\n\n-- Insert Books into Book Table (all books are invented). Run author_seed.sql first.\nINSERT INTO Book(title,genre,pubYear,price,inventory,bookDescription,createdAt,updatedAt,AuthorId) \n\n-- Values are || Title | Genre | Published Year | Price | Inventory | Description | Created DtTm | Updated DtTm | Author ID ||\nVALUES \n ${BOOKS.map(b => `(${q(b.t)},${q(b.g)},${YEARS[b.id]},${q(b.p.toFixed(2))},${stock(b)},${q(`${b.d} ${LONG[b.id]}`)},sysdate(),sysdate(),${authors.indexOf(b.a) + 1})`).join('\n,')};\n`);
fs.writeFileSync(file('db/author.csv'), csv([['id', 'firstName', 'lastName'], ...authors.map((a, i) => [i + 1, ...split(a)])]));
fs.writeFileSync(file('db/books.csv'), csv([['id', 'title', 'genre', 'pubYear', 'price', 'inventory', 'AuthorId'], ...BOOKS.map((b, i) => [i + 1, b.t, b.g, YEARS[b.id], b.p.toFixed(2), stock(b), authors.indexOf(b.a) + 1])]));
fs.mkdirSync(file('data/'), { recursive: true });
fs.writeFileSync(file('data/ratings.json'), JSON.stringify(Object.fromEntries(BOOKS.map(b => [slug(b.t), { stars: b.r, readers: b.n }])), null, 1) + '\n');
console.log(`${BOOKS.length} books, ${authors.length} authors, ${new Set(BOOKS.map(b => b.g)).size} categories, longest title ${Math.max(...BOOKS.map(b => wrap(b.t).length))} lines`);
