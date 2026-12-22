const query = new URLSearchParams(location.search).get('q')?.trim().slice(0,300) || '';
const input = document.getElementById('query');
input.value = query;
document.getElementById('search-form').onsubmit = event => {
  event.preventDefault();
  const value = input.value.trim();
  if (value) location.href = 'search.html?q=' + encodeURIComponent(value);
};
document.getElementById('summary').textContent = query ? 'Results for “' + query + '”' : 'Enter a search above.';
function result(parent, title, href, description) {
  let url;
  try { url = new URL(href); if (!['https:','http:'].includes(url.protocol)) return; } catch { return; }
  const link = document.createElement('a'); link.className = 'result'; link.href = url.href;
  const name = document.createElement('strong'); name.textContent = title;
  const address = document.createElement('span'); address.className = 'url'; address.textContent = url.hostname;
  const detail = document.createElement('span'); detail.className = 'desc'; detail.textContent = description || '';
  link.append(address,name,detail); parent.append(link);
}
const local = document.getElementById('site-results');
const matches = query ? TalilaIndex.matches(query) : [];
for (const [name,url,description] of matches.slice(0,20)) result(local,name,url,description);
if (!matches.length) local.textContent = 'No matching sites in the Talila index yet.';
const isGame = query && (/\b(game|games|gaming|play|minecraft|roblox|fortnite|rider)\b/i.test(query) || matches.some(s => s[3].includes('games')));
for (const [name,url,description] of matches.filter(s => s[3].includes('games'))) result(document.getElementById('game-results'),name,url,description);
if (query) {
  document.getElementById('platform-section').hidden = !isGame;
  const platforms = document.getElementById('platform-results');
  const term = encodeURIComponent(query.replace(/\b(browser|pc|console|mobile|cloud|games?|gaming)\b/gi,' ').replace(/\s+/g,' ').trim() || query);
  result(platforms,'Search itch.io','https://itch.io/search?q=' + term,'Find independent games.');
  result(platforms,'Search Steam','https://store.steampowered.com/search/?term=' + term,'Find PC games in the Steam store.');
  result(platforms,'Search Roblox','https://www.roblox.com/discover/?Keyword=' + term,'Find Roblox experiences.');
}
function filterResults(filter) {
  document.getElementById('site-section').hidden = !['all','websites'].includes(filter);
  document.getElementById('game-section').hidden = filter !== 'games';
  document.getElementById('platform-section').hidden = !(query && (filter === 'games' || (filter === 'all' && isGame)));
  document.getElementById('wiki-section').hidden = !['all','wikipedia'].includes(filter);
  for (const button of document.querySelectorAll('[data-filter]')) button.setAttribute('aria-selected', String(button.dataset.filter === filter));
  if (filter === 'games' && !document.getElementById('game-results').children.length && query) {
    document.getElementById('game-results').textContent = 'Search for this game on the platforms below.';
  }
}
for (const button of document.querySelectorAll('[data-filter]')) button.onclick = () => filterResults(button.dataset.filter);
const wiki = document.getElementById('wiki-results');
if (query) {
  wiki.textContent = 'Loading Wikipedia articles…';
  const url = 'https://en.wikipedia.org/w/api.php?action=opensearch&namespace=0&limit=12&format=json&origin=*&search=' + encodeURIComponent(query);
  fetch(url).then(response => { if (!response.ok) throw new Error(); return response.json(); }).then(data => {
    wiki.replaceChildren();
    if (!Array.isArray(data[1]) || !data[1].length) { wiki.textContent = 'No matching Wikipedia articles.'; return; }
    data[1].forEach((name,i) => result(wiki,name,data[3][i],data[2][i]));
  }).catch(() => { wiki.textContent = 'Wikipedia results are unavailable right now.'; });
} else wiki.textContent = 'Search to see articles.';
