(() => {
  const byId = id => document.getElementById(id);
  const style = document.createElement('link');
  style.rel = 'stylesheet'; style.href = 'tools.css'; document.head.append(style);
  const panel = document.createElement('section');
  panel.id = 'talila-tools'; panel.hidden = true;
  panel.innerHTML = `
    <div class="tools-card">
      <div class="tools-heading"><h2>Talila Tools</h2><button id="tools-close" aria-label="Close tools">×</button></div>
      <nav class="tools-nav" aria-label="Tools"><button data-tool="games">Games</button><button data-tool="calculator">Calculator</button><button data-tool="assistant">Talila Assistant</button></nav>
      <div id="tool-games" class="tool-page">
        <h3>Game library</h3><p>Search for any game across the web or explore gaming platforms. Some games need their own app, console or subscription.</p>
        <form id="game-search"><input id="game-query" aria-label="Game name" placeholder="Search for any game" required><select id="game-scope" aria-label="Search platform"><option value="">All games</option><option value="browser game">Browser games</option><option value="PC game">PC games</option><option value="console game">Console games</option><option value="mobile game">Mobile games</option><option value="cloud gaming">Cloud games</option></select><button>Search</button></form>
        <h4>Platforms</h4>
        <input id="game-filter" placeholder="Find a platform" aria-label="Find a platform">
        <div id="game-list"></div>
        <form id="game-add"><h4>Add your own game site</h4><input id="game-name" placeholder="Game or site name" maxlength="50" required><input id="game-url" placeholder="https://example.com" required><button>Add to library</button></form>
        <p id="game-status" role="status"></p>
      </div>
      <div id="tool-calculator" class="tool-page" hidden>
        <h3>Calculator</h3><p>Enter a calculation or use the buttons. Functions include sqrt, abs, sin, cos, tan and log.</p>
        <form id="calc-form"><input id="calc-input" aria-label="Calculation" placeholder="e.g. (12 + 8) / 4" autocomplete="off"><button>=</button></form>
        <output id="calc-result" aria-live="polite"></output><div id="calc-keys"></div>
        <div id="calc-history"></div>
      </div>
      <div id="tool-assistant" class="tool-page" hidden>
        <h3>Talila Assistant</h3><p>Local helper for calculations, opening websites and finding games. Try “calculate 25 * 4” or “open youtube.com”.</p>
        <div id="assistant-log" aria-live="polite"></div>
        <form id="assistant-form"><input id="assistant-input" placeholder="Ask Talila" required autocomplete="off"><button>Ask</button></form>
      </div>
    </div>`;
  document.body.append(panel);
  const pages = ['games','calculator','assistant'];
  function showPage(name) {
    for (const page of pages) byId('tool-' + page).hidden = page !== name;
    for (const button of panel.querySelectorAll('[data-tool]')) button.classList.toggle('selected', button.dataset.tool === name);
  }
  function openTools(name = 'games') {
    panel.hidden = false; window.browser.action('profile-panel', {open:true}); showPage(name);
    byId('tools-close').focus();
  }
  function closeTools() {
    panel.hidden = true; window.browser.action('profile-panel', {open:false}); byId('tools-open').focus();
  }
  byId('tools-open').onclick = () => openTools();
  byId('tools-close').onclick = closeTools;
  for (const button of panel.querySelectorAll('[data-tool]')) button.onclick = () => showPage(button.dataset.tool);
  window.addEventListener('keydown', event => { if (event.key === 'Escape' && !panel.hidden) closeTools(); });
  const platforms = [
    ['itch.io','https://itch.io/games/html5','Browser games'],
    ['Poki','https://poki.com/','Browser games'],
    ['CrazyGames','https://www.crazygames.com/','Browser games'],
    ['Coolmath Games','https://www.coolmathgames.com/','Browser games'],
    ['Newgrounds','https://www.newgrounds.com/games','Browser games'],
    ['Game Jolt','https://gamejolt.com/games','Game platform'],
    ['Minecraft Classic','https://classic.minecraft.net/','Browser game'],
    ['Roblox','https://www.roblox.com/','Platform'],
    ['Xbox Cloud Gaming','https://www.xbox.com/play','Cloud gaming'],
    ['GeForce NOW','https://play.geforcenow.com/','Cloud gaming'],
    ['Steam','https://store.steampowered.com/','Game store'],
    ['Epic Games Store','https://store.epicgames.com/','Game store'],
    ['GOG','https://www.gog.com/','Game store'],
    ['PlayStation','https://www.playstation.com/','Console platform'],
    ['Xbox','https://www.xbox.com/','Console platform'],
    ['Nintendo','https://www.nintendo.com/','Console platform']
  ];
  let custom = [];
  try { const saved = JSON.parse(localStorage.getItem('talila-games') || '[]'); if (Array.isArray(saved)) custom = saved; } catch {}
  function drawGames() {
    const list = byId('game-list'); list.replaceChildren();
    const query = byId('game-filter').value.toLowerCase();
    for (const [name,url,kind] of [...platforms, ...custom].filter(item => item[0].toLowerCase().includes(query))) {
      const row = document.createElement('button'); row.className = 'game-row';
      const title = document.createElement('strong'); title.textContent = name;
      const detail = document.createElement('span'); detail.textContent = kind + ' ↗';
      const nameArea = document.createElement('span'); nameArea.className = 'game-name';
      nameArea.append(makeSiteLogo(url, name.slice(0,2).toUpperCase()), title);
      row.append(nameArea,detail); row.onclick = () => { closeTools(); add(url); }; list.append(row);
    }
    if (!list.children.length) list.textContent = 'No matching platforms. Add a site below.';
  }
  byId('game-filter').oninput = drawGames;
  function searchWeb(query) {
    closeTools(); add('https://duckduckgo.com/?q=' + encodeURIComponent(query));
  }
  byId('game-search').onsubmit = event => {
    event.preventDefault(); const query = byId('game-query').value.trim();
    if (query) searchWeb([query, byId('game-scope').value || 'game'].join(' '));
  };
  byId('game-add').onsubmit = event => {
    event.preventDefault();
    const name = byId('game-name').value.trim(); let url = byId('game-url').value.trim();
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    try {
      const parsed = new URL(url);
      if (!name || !['http:','https:'].includes(parsed.protocol) || !parsed.hostname.includes('.')) throw new Error();
      const next = [...custom,[name,parsed.href,'Your shortcut']];
      localStorage.setItem('talila-games', JSON.stringify(next)); custom = next;
      byId('game-add').reset(); byId('game-filter').value = ''; drawGames(); byId('game-status').textContent = 'Added to your library.';
    } catch { byId('game-status').textContent = 'Enter a valid website address and try again.'; }
  };
  drawGames();
  const calcScript = document.createElement('script'); calcScript.src = 'calculator.js';
  const ready = new Promise((resolve,reject) => { calcScript.onload = resolve; calcScript.onerror = reject; });
  document.body.append(calcScript);
  const history = [];
  async function compute() {
    await ready;
    const expression = byId('calc-input').value;
    try {
      const result = window.TalilaCalculator.calculate(expression);
      byId('calc-result').textContent = String(result);
      history.unshift(expression + ' = ' + result); history.splice(5);
      byId('calc-history').textContent = history.join('\n');
    } catch (error) { byId('calc-result').textContent = error.message; }
  }
  byId('calc-form').onsubmit = event => { event.preventDefault(); compute(); };
  for (const key of ['C','(',')','⌫','7','8','9','/','4','5','6','*','1','2','3','-','0','.','%','+','sqrt(','^','pi','=']) {
    const button = document.createElement('button'); button.textContent = key;
    button.onclick = () => {
      const input = byId('calc-input');
      if (key === '=') { compute(); return; }
      if (key === 'C') { input.value = ''; byId('calc-result').textContent = ''; }
      else if (key === '⌫') input.value = input.value.slice(0,-1);
      else input.value += key;
      input.focus();
    };
    byId('calc-keys').append(button);
  }
  function log(label, message) {
    const line = document.createElement('p'); const strong = document.createElement('strong');
    strong.textContent = label + ': '; line.append(strong, document.createTextNode(message)); byId('assistant-log').append(line);
    byId('assistant-log').scrollTop = byId('assistant-log').scrollHeight;
  }
  byId('assistant-form').onsubmit = async event => {
    event.preventDefault(); const input = byId('assistant-input'); const question = input.value.trim(); if (!question) return;
    log('You',question); input.value = '';
    const search = question.match(/^(?:search(?: for)?|find)\s+(.+)$/i);
    if (search) { log('Talila','Searching the web.'); searchWeb(search[1]); return; }
    if (/^(?:what(?:'s| is) the (?:time|date)|time|date)$/i.test(question)) {
      log('Talila',new Date().toLocaleString()); return;
    }
    const open = question.match(/^open\s+(.+)$/i);
    const math = question.replace(/^(calculate|what is|what's)\s+/i,'').replace(/\?$/,'').trim()
      .replace(/(\d+(?:\.\d+)?)\s*(?:percent|%)\s+of\s+(\d+(?:\.\d+)?)/gi,'($1/100)*$2')
      .replace(/\bplus\b/gi,'+').replace(/\bminus\b/gi,'-').replace(/\btimes\b/gi,'*').replace(/\bdivided by\b/gi,'/');
    if (open) {
      let url = open[1].trim(); if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
      try { const parsed = new URL(url); if (!['http:','https:'].includes(parsed.protocol) || !parsed.hostname.includes('.')) throw new Error();
        log('Talila','Opening ' + parsed.hostname); closeTools(); add(parsed.href); return;
      } catch { log('Talila','Enter a website address, like open youtube.com.'); return; }
    }
    if (/\b(game|games|gaming)\b/i.test(question)) { log('Talila','The Games tab has browser games, cloud gaming and game stores.'); showPage('games'); return; }
    try { await ready; const value = window.TalilaCalculator.calculate(math); log('Talila',String(value)); }
    catch { log('Talila','I can calculate, open websites, search the web, show game platforms and tell you the time. Try “calculate 8 * 9”.'); }
  };
})();
