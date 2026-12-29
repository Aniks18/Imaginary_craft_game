// Builds data/library.toon from data/concepts.txt and the matching Wikipedia articles,
// and data/things.toon, the pictures for everyday words, from two open emoji lists.
// Run with: npm run library (add -- --fresh to ask Wikipedia for every article again)
import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { decode, encode } from '@toon-format/toon';
import emojiWords from 'emojilib' with { type: 'json' };
import emojiList from 'unicode-emoji-json' with { type: 'json' };

const API = 'https://en.wikipedia.org/w/api.php';
const seeds = (await readFile('data/concepts.txt', 'utf8'))
  .split(/\r?\n/)
  .filter((l) => l.trim() && !l.startsWith('#'))
  .map((l) => {
    const [title, element, effect, cost, aliases = '', text = ''] = l.split('|').map((x) => x.trim());
    return { title, name: title.replace(/ \(.*\)$/, ''), element, effect, cost: Number(cost), aliases, text };
  });

const clean = (s = '') =>
  s
    .replace(/\((?:[^()]|\([^()]*\))*\)/g, '') // pronunciations and side notes
    .replace(/\s+([,.;:])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

async function fetchBatch(titles) {
  const query = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', redirects: '1',
    prop: 'extracts|description', exintro: '1', explaintext: '1', exsentences: '2', exlimit: '20',
    titles: titles.join('|'),
  });
  let res;
  for (let attempt = 1; ; attempt++) {
    res = await fetch(`${API}?${query}&maxlag=5`, { headers: { 'User-Agent': 'wiki-library-builder/1.0' } });
    if (res.ok) break;
    if (res.status !== 429 || attempt === 5) throw new Error(`Wikipedia answered ${res.status}`);
    const wait = Number(res.headers.get('retry-after')) || attempt * 10;
    console.log(`Wikipedia asked us to slow down, waiting ${wait}s`);
    await sleep(wait * 1000);
  }
  const { query: q } = await res.json();
  const follow = new Map([...(q.normalized ?? []), ...(q.redirects ?? [])].map((r) => [r.from, r.to]));
  const pages = new Map(q.pages.map((p) => [p.title, p]));
  return titles.map((t) => {
    let name = t;
    for (let i = 0; i < 3 && follow.has(name); i++) name = follow.get(name);
    return pages.get(name);
  });
}

/* Rows we already have keep their text, so adding one word asks Wikipedia for one article. */
const known = new Map();
if (!process.argv.includes('--fresh')) {
  const old = await readFile('data/library.toon', 'utf8').then(decode, () => ({ concepts: [] }));
  for (const c of old.concepts) if (c.article) known.set(c.name, c);
}
const row = (seed, article, summary, extract) => ({
  name: seed.name, article, element: seed.element, effect: seed.effect, cost: seed.cost, aliases: seed.aliases, summary, extract,
});
const concepts = [];
const problems = [];
const missing = [];
for (const seed of seeds) {
  const old = known.get(seed.name);
  if (seed.text) concepts.push(row(seed, '', 'Anime move', seed.text));
  else if (old) concepts.push(row(seed, old.article, old.summary, old.extract));
  else missing.push(seed);
}
for (let i = 0; i < missing.length; i += 20) {
  const part = missing.slice(i, i + 20);
  if (i) await sleep(2000);
  const pages = await fetchBatch(part.map((s) => s.title));
  part.forEach((seed, k) => {
    const page = pages[k];
    const extract = clean(page?.extract);
    if (!page || page.missing || extract.length < 40) return problems.push(seed.title);
    concepts.push(row(seed, page.title, clean(page.description), extract.length > 420 ? extract.slice(0, 420).replace(/\s+\S*$/, '') : extract));
  });
}
concepts.sort((a, b) => a.name.localeCompare(b.name));
const toon = encode({
  source: 'Rows with an article: Wikipedia, text under CC BY-SA 4.0. Rows without one were written for this game.',
  concepts,
});
await writeFile('data/library.toon', toon + '\n');
console.log(`${concepts.length} concepts, ${(toon.length / 1024).toFixed(0)} KB (JSON would be ${(JSON.stringify(concepts).length / 1024).toFixed(0)} KB)`);
if (problems.length) console.log('Skipped, no usable article:', problems.join(', '));

/* ---- pictures for everyday words ---- */
const GROUPS = { 'Animals & Nature': 'beast', 'Food & Drink': 'life', 'Travel & Places': 'metal', Activities: 'mind', Objects: 'metal', 'People & Body': 'mind', 'Smileys & Emotion': 'mind' };
const BETTER = [
  [/fire|volcano|flame/, 'fire'], [/snow|ice|cold|penguin/, 'ice'], [/fish|whale|dolphin|water|wave|droplet|boat|ship|crab|shrimp|octopus|ferry|sailboat|umbrella/, 'water'],
  [/star|sun|moon|comet|planet|rocket|galaxy/, 'star'], [/light|lamp|bulb|candle|glasses|camera/, 'light'], [/lightning|battery|plug|robot|computer|phone|television/, 'bolt'],
  [/wind|kite|balloon|airplane|helicopter|parachute|tornado|cloud|fog/, 'wind'], [/tree|flower|plant|leaf|herb|cactus|rose|tulip|blossom|seedling|mushroom|microbe/, 'life'],
  [/mountain|house|building|castle|brick|rock|desert|camping|stadium|church|school|bank|hotel|beach|moai/, 'earth'], [/music|guitar|drum|bell|trumpet|violin|saxophone|microphone|speaker|radio|accordion|banjo/, 'sound'],
  [/clock|watch|hourglass|calendar/, 'time'], [/hole|coffin|headstone|skull|ghost/, 'void'],
];
/* the lists do not always agree on which picture an everyday word means */
const PLAIN = { car: '🚗', rabbit: '🐇', gun: '🔫', bike: '🚲', boat: '⛵', plane: '✈️', train: '🚆', truck: '🚚', phone: '📱', computer: '💻', laptop: '💻', mother: '👩', mom: '👩', mum: '👩', cheese: '🧀', bird: '🐦', ball: '⚽', football: '🏈', ship: '🚢', coin: '🪙', money: '💰', clown: '🤡', cake: '🎂', wine: '🍷', beer: '🍺', shoe: '👟', book: '📖', bed: '🛏️', toilet: '🚽', baby: '👶', alien: '👽', police: '👮', fish: '🐟', chicken: '🐔', duck: '🦆', cow: '🐄', horse: '🐎', pig: '🐖', monkey: '🐒', mouse: '🐁', frog: '🐸' };
const SKIP = /^(Flags|Symbols)$/;
const things = [];
for (const [picture, { name, group, emoji_version }] of Object.entries(emojiList)) {
  if (SKIP.test(group) || Number(emoji_version) > 14 || picture.includes('\u200d')) continue;
  const [, ...more] = emojiWords[picture] ?? [];
  const main = name.toLowerCase().replace(/[^a-z0-9 ]/g, '');
  const extra = more.map((w) => w.toLowerCase().replace(/_/g, ' ')).filter((w) => /^[a-z ]{3,}$/.test(w) && w !== main);
  for (const [word, sign] of Object.entries(PLAIN)) if (sign === picture && word !== main) extra.unshift('= ' + word);
  things.push({ picture, element: BETTER.find(([test]) => test.test(main))?.[1] ?? GROUPS[group], name: main, words: [...new Set(extra)].slice(0, 7).join(' / ') });
}
const thingsToon = encode({ source: 'Words from emojilib and unicode-emoji-json, both MIT', things });
await writeFile('data/things.toon', thingsToon + '\n');
console.log(`${things.length} pictures, ${(thingsToon.length / 1024).toFixed(0)} KB`);
