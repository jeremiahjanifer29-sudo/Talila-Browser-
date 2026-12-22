const $ = id => document.getElementById(id);
const tabs = new Map();
let active = null, counter = 0;
const action = (name, data) => window.browser.action(name, data);
function makeSiteLogo(address, fallback = '●', provided = '') {
  const logo = document.createElement('span'); logo.className = 'site-logo';
  const backup = document.createElement('span'); backup.className = 'logo-fallback';
  if (fallback instanceof Node) backup.append(fallback); else backup.textContent = fallback;
  logo.append(backup);
  let icon = provided;
  if (!icon && address) {
    try { const url = new URL(address); if (['http:','https:'].includes(url.protocol)) icon = new URL('/favicon.ico', url).href; } catch {}
  }
  if (icon) {
    const image = document.createElement('img'); image.alt = ''; image.referrerPolicy = 'no-referrer';
    image.onload = () => { backup.hidden = true; image.hidden = false; };
    image.onerror = () => image.remove();
    image.hidden = true; image.src = icon; logo.append(image);
  }
  return logo;
}
function draw() {
  $('tabs').replaceChildren();
  for (const [id, state] of tabs) {
    const tab = document.createElement('div'); tab.className = 'tab' + (id === active ? ' active' : '');
    const dot = makeSiteLogo(state.url, state.loading ? '◌' : '◈', state.icon);
    const label = document.createElement('span'); label.className = 'label'; label.textContent = state.title || 'New tab';
    const close = document.createElement('button'); close.textContent = '×'; close.title = 'Close tab';
    close.onclick = e => { e.stopPropagation(); closeTab(id); };
    tab.onclick = () => select(id); tab.append(dot, label, close); $('tabs').append(tab);
  }
  const state = tabs.get(active);
  if (document.activeElement !== $('address')) $('address').value = state?.url || '';
  $('back').disabled = !state?.back; $('forward').disabled = !state?.forward;
}
function select(id) { active = id; action('activate', {id}); $('address').blur(); draw(); }
function add(url = '') {
  const id = ++counter; tabs.set(id, {title:'New tab', url:'', loading:true}); active = id;
  action('create', {id, url}); $('address').blur(); draw();
}
function closeTab(id) {
  tabs.delete(id); action('close', {id});
  if (active === id) { active = tabs.keys().next().value ?? null; if (active !== null) action('activate', {id:active}); }
  if (!tabs.size) add(); else draw();
}
window.browser.onState(state => { if (tabs.has(state.id)) { tabs.set(state.id, state); draw(); } });
window.browser.onOpen(url => add(url));
window.browser.onShortcut(key => {
  if (key === 'l') { $('address').focus(); $('address').select(); }
  if (key === 't') { add(); $('address').focus(); $('address').select(); }
  if (key === 'w') closeTab(active);
});
$('new').onclick = () => add();
$('address-form').onsubmit = e => { e.preventDefault(); const url = $('address').value; $('address').blur(); action('navigate', {url}); };
for (const name of ['back','forward','reload']) $(name).onclick = () => action(name);
$('home').onclick = () => action('home');
$('external').onclick = () => action('external');
window.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') { e.preventDefault(); $('address').focus(); $('address').select(); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 't') { e.preventDefault(); add(); $('address').focus(); $('address').select(); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'w') { e.preventDefault(); closeTab(active); }
});
add();

let profiles = [], selectedProfile = '';
try {
  const saved = JSON.parse(localStorage.getItem('talila-profiles') || '{}');
  profiles = Array.isArray(saved.names) ? saved.names : [];
  selectedProfile = profiles.includes(saved.selected) ? saved.selected : '';
} catch {}
function saveProfiles() {
  localStorage.setItem('talila-profiles', JSON.stringify({names:profiles, selected:selectedProfile}));
  updateAppearance();
}
function drawProfiles() {
  const list = $('profile-list'); list.replaceChildren();
  for (const name of ['', ...profiles]) {
    const button = document.createElement('button'); button.type = 'button';
    button.className = 'profile-option' + (name === selectedProfile ? ' selected' : '');
    button.textContent = name ? name + '@Talila.com' : 'Guest';
    button.onclick = () => { selectedProfile = name; saveProfiles(); closeProfiles(); };
    list.append(button);
  }
}
function closeProfiles() {
  $('profile-panel').hidden = true; action('profile-panel', {open:false});
  $('profile').focus();
}
let appearances = {};
try { appearances = JSON.parse(localStorage.getItem('talila-appearance') || '{}') || {}; } catch {}
function currentAppearance() { return appearances[selectedProfile || 'guest'] || {}; }
function updateAppearance() {
  const appearance = currentAppearance();
  const button = $('profile'); button.replaceChildren();
  if (appearance.avatar) { const image = document.createElement('img'); image.src = appearance.avatar; image.alt = ''; button.append(image); }
  button.append(document.createTextNode(selectedProfile || 'Profile'));
  action('appearance', {wallpaper:appearance.wallpaper || '', wallpaperColor:appearance.wallpaperColor || ''});
  renderAppearancePreview();
}
function renderAppearancePreview() {
  const appearance = currentAppearance();
  const paper = $('wallpaper-preview'), avatar = $('avatar-preview');
  paper.style.backgroundImage = appearance.wallpaper ? 'url(' + JSON.stringify(appearance.wallpaper) + ')' : appearance.wallpaperColor ? 'none' : '';
  paper.style.backgroundColor = appearance.wallpaperColor || '';
  $('wallpaper-color').value = appearance.wallpaperColor || '#182536';
  avatar.style.backgroundImage = appearance.avatar ? 'url(' + JSON.stringify(appearance.avatar) + ')' : '';
  avatar.textContent = appearance.avatar ? '' : '◈';
}
function storeAppearance(value) {
  const next = {...appearances, [selectedProfile || 'guest']:value};
  try { localStorage.setItem('talila-appearance', JSON.stringify(next)); }
  catch { $('appearance-status').textContent = 'Storage is full. Try a smaller image.'; $('custom-appearance-status').textContent = 'Storage is full. Try a smaller image.'; return false; }
  appearances = next;
  updateAppearance();
  return true;
}
async function imageData(file, maxSize) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale)); canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.8);
}
for (const [id, kind, size] of [['avatar-file','avatar',256], ['wallpaper-file','wallpaper',1920], ['custom-avatar-file','avatar',256], ['custom-wallpaper-file','wallpaper',1920]]) {
  $(id).onchange = async event => {
    const file = event.target.files[0]; if (!file) return;
    try {
      const image = await imageData(file, size); const next = {...currentAppearance(), [kind]:image};
      if (kind === 'wallpaper') delete next.wallpaperColor;
      if (storeAppearance(next)) { $('appearance-status').textContent = 'Appearance updated.'; $('custom-appearance-status').textContent = 'Appearance updated.'; }
    } catch { $('appearance-status').textContent = 'Could not open that image.'; $('custom-appearance-status').textContent = 'Could not open that image.'; }
    event.target.value = '';
  };
}
$('wallpaper-color').oninput = () => {
  const next = {...currentAppearance(), wallpaperColor:$('wallpaper-color').value}; delete next.wallpaper;
  if (storeAppearance(next)) $('custom-appearance-status').textContent = 'Wallpaper color updated.';
};
$('reset-wallpaper').onclick = () => {
  const next = {...currentAppearance()}; delete next.wallpaper; delete next.wallpaperColor;
  if (storeAppearance(next)) $('custom-appearance-status').textContent = 'Wallpaper reset.';
};
$('reset-avatar').onclick = () => {
  const next = {...currentAppearance()}; delete next.avatar;
  if (storeAppearance(next)) $('custom-appearance-status').textContent = 'Profile picture reset.';
};
$('reset-appearance').onclick = () => { storeAppearance({}); $('appearance-status').textContent = 'Appearance reset.'; };
updateAppearance();

let mailMessages = [];
try { const stored = JSON.parse(localStorage.getItem('talila-mail') || '[]'); if (Array.isArray(stored)) mailMessages = stored; } catch {}
let mailMode = 'inbox';
const mailAddress = name => name + '@Talila.com';
function showMail(mode) {
  mailMode = mode;
  for (const tab of ['inbox','sent','compose']) $(tab + '-tab').className = tab === mode ? 'selected' : '';
  $('compose-form').hidden = mode !== 'compose'; $('mail-list').replaceChildren();
  $('mail-status').textContent = '';
  if (!selectedProfile) { $('mail-status').textContent = 'Create or select a local profile to use Tmail.'; $('compose-form').hidden = true; return; }
  if (mode === 'compose') {
    $('mail-to').replaceChildren();
    for (const name of profiles) { const option = document.createElement('option'); option.value = name; option.textContent = mailAddress(name); $('mail-to').append(option); }
    return;
  }
  const messages = mailMessages.filter(message => (mode === 'inbox' ? message.to : message.from) === selectedProfile).slice().reverse();
  if (!messages.length) { $('mail-status').textContent = mode === 'inbox' ? 'Your inbox is empty.' : 'No sent messages yet.'; return; }
  for (const message of messages) {
    const row = document.createElement('button'); row.className = 'message-row';
    const subject = document.createElement('strong'); subject.textContent = message.subject;
    const info = document.createElement('span'); info.textContent = (mode === 'inbox' ? 'From ' + mailAddress(message.from) : 'To ' + mailAddress(message.to)) + ' · ' + new Date(message.date).toLocaleString();
    row.append(subject, info);
    row.onclick = () => { const body = document.createElement('div'); body.className = 'message-content'; body.textContent = message.body; if (row.nextSibling?.className === 'message-content') row.nextSibling.remove(); else row.after(body); };
    $('mail-list').append(row);
  }
}
$('mail').onclick = () => {
  $('mail-panel').hidden = false; action('profile-panel', {open:true});
  $('mail-address').textContent = selectedProfile ? mailAddress(selectedProfile) : 'Guest'; showMail('inbox');
};
function closeMail() { $('mail-panel').hidden = true; action('profile-panel', {open:false}); $('mail').focus(); }
$('mail-close').onclick = closeMail;
for (const mode of ['inbox','sent','compose']) $(mode + '-tab').onclick = () => showMail(mode);
$('compose-form').onsubmit = event => {
  event.preventDefault(); const to = $('mail-to').value;
  if (!selectedProfile || !profiles.includes(to)) return;
  const message = {from:selectedProfile, to, subject:$('mail-subject').value.trim(), body:$('mail-body').value.trim(), date:Date.now()};
  if (!message.subject || !message.body) return;
  const next = [...mailMessages, message];
  try { localStorage.setItem('talila-mail', JSON.stringify(next)); }
  catch { $('mail-status').textContent = 'Storage is full. Message was not sent.'; return; }
  mailMessages = next; $('compose-form').reset(); showMail('sent'); $('mail-status').textContent = 'Message sent locally.';
};
window.addEventListener('keydown', event => { if (event.key === 'Escape' && !$('mail-panel').hidden) closeMail(); });

const defaultPreferences = {
  theme:'gaming', accent:'#f050a9', size:15, density:'comfortable', sidebar:true, greeting:'Where to next?',
  shortcuts:[['YouTube','https://www.youtube.com'],['Instagram','https://www.instagram.com'],['TikTok','https://www.tiktok.com'],['Facebook','https://www.facebook.com'],['X','https://x.com'],['Netflix','https://www.netflix.com'],['Disney+','https://www.disneyplus.com'],['Hulu','https://www.hulu.com']].map(([name,url]) => ({name,url}))
};
let prefs = structuredClone(defaultPreferences), draft;
try {
  const saved = JSON.parse(localStorage.getItem('talila-settings') || 'null');
  if (saved) { prefs = {...prefs, ...saved}; if (saved.theme === 'dark' && saved.accent === '#85e1f3') { prefs.theme = 'gaming'; prefs.accent = '#f050a9'; } }
} catch {}
const gamingOption = document.createElement('option'); gamingOption.value = 'gaming'; gamingOption.textContent = 'Gaming neon'; $('theme').append(gamingOption);
function drawSidebar() {
  $('sidebar').hidden = prefs.sidebar === false;
  $('sidebar-toggle').setAttribute('aria-pressed', String(prefs.sidebar !== false));
  const links = $('side-links'); links.replaceChildren();
  for (const item of prefs.shortcuts || []) {
    const button = document.createElement('button');
    const icon = shortcutIcon(item.url);
    let fallback = item.name.slice(0,2).toUpperCase();
    if (icon) { const holder = document.createElement('span'); holder.innerHTML = icon.svg; fallback = holder; button.style.setProperty('--site-color', icon.color); }
    button.classList.add('site-icon'); button.append(makeSiteLogo(item.url, fallback));
    button.title = item.name; button.setAttribute('aria-label', item.name);
    button.onclick = () => action('navigate', {url:item.url}); links.append(button);
  }
}
function shortcutIcon(address) {
  let host = ''; try { host = new URL(address).hostname.replace(/^www\./,''); } catch { return null; }
  const icons = {
    'youtube.com':['#ff4264','<rect x="2" y="5" width="20" height="14" rx="5"/><path d="M10 9l6 3-6 3z" fill="#241329"/>'],
    'instagram.com':['#fa62bd','<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.8" r="1.2"/>'],
    'tiktok.com':['#62e5ed','<path d="M13 3h3c.3 3 2 4.6 5 5v3a9 9 0 0 1-5-2v7a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3z"/>'],
    'facebook.com':['#6e9dff','<path d="M14 21v-8h3l.5-3H14V8.2c0-1 .3-1.7 1.8-1.7H18V3.8a24 24 0 0 0-2.7-.2c-2.8 0-4.6 1.7-4.6 4.8V10H8v3h2.7v8z"/>'],
    'x.com':['#e8e2f2','<path d="M4 3h4.7l4.7 6.3L19 3h2l-6.7 7.8L21 21h-4.7l-5.2-7-6 7H3l7.2-8.5z"/>'],
    'netflix.com':['#ff4264','<path d="M6 3h4l8 18h-4L6 6zM6 3h3v18H6zM15 3h3v18h-3z"/>'],
    'disneyplus.com':['#8c9fff','<path d="M5 6c5-4 12-4 16 1l-1 1C16 4 10 4 6 8zM7 10h5c4 0 6 2 6 5s-2 5-6 5H7zm3 3v4h2c2 0 3-1 3-2s-1-2-3-2z"/>'],
    'hulu.com':['#54e2a4','<path d="M4 4h3v6c1-1 2-2 4-2 3 0 4 2 4 5v7h-3v-7c0-2-1-2-2-2-2 0-3 1-3 3v6H4zM18 4h3v16h-3z"/>']
  };
  const entry = icons[host]; if (!entry) return null;
  return {color:entry[0],svg:'<svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor" aria-hidden="true">' + entry[1] + '</svg>'};
}
$('sidebar-toggle').onclick = () => { prefs.sidebar = prefs.sidebar === false; localStorage.setItem('talila-settings', JSON.stringify(prefs)); applyPreferences(); };
for (const [id,target] of [['side-home','home'],['side-custom','customize'],['side-mail','mail'],['side-profile','profile']]) $(id).onclick = () => $(target).click();
function applyPreferences() {
  document.body.dataset.theme = prefs.theme;
  document.body.dataset.density = prefs.density;
  document.documentElement.style.setProperty('--accent', prefs.accent);
  document.documentElement.style.setProperty('--ui-size', prefs.size + 'px');
  drawSidebar();
  action('preferences', {preferences:prefs});
}
function editShortcuts() {
  const editor = $('shortcut-editor'); editor.replaceChildren();
  draft.shortcuts.forEach((item, index) => {
    const row = document.createElement('div'); row.className = 'shortcut-edit';
    const name = document.createElement('input'); name.value = item.name; name.placeholder = 'Name'; name.setAttribute('aria-label','Shortcut name'); name.maxLength = 32;
    const url = document.createElement('input'); url.value = item.url; url.placeholder = 'https://example.com'; url.setAttribute('aria-label','Website address');
    name.oninput = () => item.name = name.value; url.oninput = () => item.url = url.value;
    const up = document.createElement('button'); up.type = 'button'; up.textContent = '↑'; up.title = 'Move up'; up.disabled = index === 0;
    up.onclick = () => { [draft.shortcuts[index-1],draft.shortcuts[index]] = [draft.shortcuts[index],draft.shortcuts[index-1]]; editShortcuts(); };
    const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = '×'; remove.title = 'Remove shortcut';
    remove.onclick = () => { draft.shortcuts.splice(index,1); editShortcuts(); };
    row.append(name,url,up,remove); editor.append(row);
  });
}
function fillSettings() {
  for (const [id,key] of [['theme','theme'],['accent','accent'],['text-size','size'],['density','density'],['greeting','greeting']]) $(id).value = draft[key];
  $('size-label').textContent = draft.size + ' px'; $('custom-error').textContent = ''; editShortcuts();
}
function closeCustomize() { $('custom-panel').hidden = true; action('profile-panel', {open:false}); $('customize').focus(); }
$('customize').onclick = () => {
  draft = structuredClone(prefs); fillSettings(); $('custom-panel').hidden = false;
  action('profile-panel', {open:true}); $('custom-close').focus();
};
$('custom-close').onclick = closeCustomize;
$('text-size').oninput = () => $('size-label').textContent = $('text-size').value + ' px';
$('add-shortcut').onclick = () => { draft.shortcuts.push({name:'',url:''}); editShortcuts(); };
$('custom-reset').onclick = () => { draft = structuredClone(defaultPreferences); fillSettings(); };
$('custom-form').onsubmit = event => {
  event.preventDefault(); const shortcuts = [];
  for (const item of draft.shortcuts) {
    const name = item.name.trim(); let address = item.url.trim();
    if (!name || !address) { $('custom-error').textContent = 'Enter a name and website for each shortcut.'; return; }
    try {
      if (!/^https?:\/\//i.test(address)) address = 'https://' + address;
      const url = new URL(address); if (!['http:','https:'].includes(url.protocol) || !url.hostname) throw new Error();
      shortcuts.push({name,url:url.href});
    } catch { $('custom-error').textContent = 'Enter a valid website address for ' + name + '.'; return; }
  }
  prefs = {theme:$('theme').value, accent:$('accent').value, size:Number($('text-size').value), density:$('density').value, sidebar:prefs.sidebar !== false, greeting:$('greeting').value.trim() || defaultPreferences.greeting, shortcuts};
  localStorage.setItem('talila-settings', JSON.stringify(prefs)); applyPreferences(); closeCustomize();
};
window.addEventListener('keydown', event => { if (event.key === 'Escape' && !$('custom-panel').hidden) closeCustomize(); });
applyPreferences();
$('profile').onclick = () => {
  $('profile-panel').hidden = false; action('profile-panel', {open:true});
  $('profile-error').textContent = ''; drawProfiles(); $('profile-name').focus();
};
$('profile-close').onclick = closeProfiles;
$('profile-form').onsubmit = event => {
  event.preventDefault(); const name = $('profile-name').value.trim();
  if (!/^[a-zA-Z0-9._-]{1,32}$/.test(name)) { $('profile-error').textContent = 'Use letters, numbers, dots, underscores or hyphens.'; return; }
  if (profiles.some(item => item.toLowerCase() === name.toLowerCase())) { $('profile-error').textContent = 'That profile already exists.'; return; }
  profiles.push(name); selectedProfile = name; saveProfiles(); $('profile-name').value = ''; closeProfiles();
};
window.addEventListener('keydown', event => { if (event.key === 'Escape' && !$('profile-panel').hidden) closeProfiles(); });
const toolsScript = document.createElement('script');
toolsScript.src = 'tools.js';
document.body.append(toolsScript);
