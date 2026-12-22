const form = document.getElementById('search');
const input = form.elements.q;
const status = document.getElementById('search-status');
const list = document.getElementById('search-results');
const messages = status.dataset;

// Drop case and accents but keep the length, so matches map back to the original text.
const fold = text => text.replace(/[^\x00-\x7f]/g, c => c.normalize('NFD')[0]).toLowerCase();

// Match every term at the start of a word: "track" finds "gr-doppler-tracking".
const pattern = term =>
  new RegExp(`(?<![\\p{L}\\p{N}])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'gu');

function highlight(text, patterns) {
  const folded = fold(text);
  const hits = patterns.flatMap(p => [...folded.matchAll(p)].map(m => [m.index, m.index + m[0].length]));
  const nodes = [];
  let end = 0;
  for (const [from, to] of hits.sort((a, b) => a[0] - b[0] || b[1] - a[1])) {
    if (from < end) continue;
    const mark = document.createElement('mark');
    mark.textContent = text.slice(from, to);
    nodes.push(text.slice(end, from), mark);
    end = to;
  }
  return [...nodes, text.slice(end)];
}

function excerpt(text, patterns) {
  const folded = fold(text);
  const first = Math.min(...patterns.map(p => folded.search(p)).filter(i => i >= 0));
  let from = Number.isFinite(first) ? Math.max(0, first - 60) : 0;
  if (from) from = Math.min(text.indexOf(' ', from) + 1, first);
  let to = from + 180;
  if (to < text.length) to = Math.max(text.lastIndexOf(' ', to), from + 120);
  return (from ? '… ' : '') + text.slice(from, to) + (to < text.length ? ' …' : '');
}

function score(post, patterns) {
  let total = 0;
  for (const p of patterns) {
    const points = (post.folded.title.search(p) >= 0 && 4)
      + (post.folded.tags.search(p) >= 0 && 2)
      + (post.folded.text.search(p) >= 0 && 1);
    if (!points) return 0;
    total += points;
  }
  return total;
}

function row(post, patterns) {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.className = 'post-title';
  link.href = post.url;
  link.append(...highlight(post.title, patterns));
  const info = document.createElement('div');
  info.className = 'post-info';
  const tags = post.tags.filter(tag => patterns.some(p => fold(tag).search(p) >= 0));
  for (const part of [post.project, post.date, ...tags].filter(Boolean)) {
    const span = document.createElement('span');
    span.append(...(tags.includes(part) ? highlight(part, patterns) : [part]));
    info.append(span);
  }
  const text = document.createElement('p');
  text.append(...highlight(excerpt(post.text, patterns), patterns));
  item.append(link, info, text);
  return item;
}

function show(posts) {
  const query = input.value.trim();
  const url = new URL(location);
  query ? url.searchParams.set('q', query) : url.searchParams.delete('q');
  history.replaceState(null, '', url);
  if (!query) {
    status.textContent = '';
    list.replaceChildren();
    return;
  }
  const patterns = fold(query.normalize('NFC')).split(/\s+/).map(pattern);
  const found = posts
    .map(post => ({ post, points: score(post, patterns) }))
    .filter(result => result.points)
    .sort((a, b) => b.points - a.points);
  list.replaceChildren(...found.map(result => row(result.post, patterns)));
  const message = found.length ? (found.length === 1 ? messages.single : messages.many) : messages.none;
  status.textContent = message.replace('%n', found.length).replace('%q', () => query);
}

input.value = new URLSearchParams(location.search).get('q') ?? '';
input.focus();
const index = fetch(form.dataset.index)
  .then(response => response.ok ? response.json() : Promise.reject(response.status))
  .then(posts => posts.map(post => {
    const title = post.title.normalize('NFC');
    const tags = post.tags.map(tag => tag.normalize('NFC'));
    const text = post.text.normalize('NFC').replace(/\s+/g, ' ');
    return { ...post, title, tags, text, folded: { title: fold(title), tags: fold(tags.join(' ')), text: fold(text) } };
  }));
const update = () => index.then(show, () => { status.textContent = messages.error; });
input.addEventListener('input', update);
form.addEventListener('submit', event => { event.preventDefault(); update(); });
update();
