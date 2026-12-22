const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { destination } = require('./navigation');
const existingUserData = app.getPath('userData');
require('fs').mkdirSync(existingUserData, {recursive:true});
app.setName('Talila Browser');
app.setPath('userData', existingUserData);
app.setAppUserModelId('com.talila.browser');

let window;
let active = null;
let panelOpen = false;
let wallpaper = '';
let wallpaperColor = '';
let preferences = {};
function applyWallpaper(page) {
  if (!page.getURL().startsWith('file:') || !page.getURL().includes('/home.html')) return;
  const value = JSON.stringify(wallpaper || '');
  const color = JSON.stringify(wallpaperColor || '');
  const prefs = JSON.stringify(preferences);
  page.executeJavaScript(`(() => {
    const prefs = ${prefs}; const body = document.body;
    body.style.backgroundImage = ${value} ? 'url(' + ${value} + ')' : '';
    if (${color}) { body.style.backgroundImage = 'none'; body.style.backgroundColor = ${color}; }
    else body.style.backgroundColor = '';
    body.style.backgroundSize = 'cover'; body.style.backgroundPosition = 'center';
    body.dataset.theme = prefs.theme || 'dark';
    document.documentElement.style.setProperty('--accent', prefs.accent || '#85e1f3');
    document.documentElement.style.setProperty('--ui-size', (prefs.size || 15) + 'px');
    if (document.querySelector('h1')) document.querySelector('h1').textContent = prefs.greeting || 'Where to next?';
    const nav = document.querySelector('.shortcuts');
    if (nav && Array.isArray(prefs.shortcuts)) {
      nav.replaceChildren();
      for (const item of prefs.shortcuts) {
        const a = document.createElement('a'); a.href = item.url;
        const mark = document.createElement('span'); mark.className = 'home-site-logo'; mark.textContent = item.name.slice(0, 2).toUpperCase();
        try {
          const icon = document.createElement('img'); icon.alt = ''; icon.referrerPolicy = 'no-referrer'; icon.hidden = true;
          icon.onload = () => { if (mark.firstChild?.nodeType === 3) mark.firstChild.remove(); icon.hidden = false; };
          icon.onerror = () => icon.remove();
          icon.src = new URL('/favicon.ico', item.url).href; mark.append(icon);
        } catch {}
        const label = document.createElement('span'); label.textContent = item.name;
        a.append(mark, label); nav.append(a);
      }
    }
  })();`).catch(() => {});
}
function loadDestination(page, target) {
  if (!target) return;
  if (target.startsWith('talila-search:')) {
    let query = '';
    try { query = decodeURIComponent(target.slice('talila-search:'.length)); } catch { return; }
    page.loadFile(path.join(__dirname, 'search.html'), {query:{q:query}}).catch(() => {});
  } else page.loadURL(target).catch(() => {});
}
const tabs = new Map();
const tabIcons = new Map();
const failedUrls = new Map();
const chromeHeight = 112;

function resizePage() {
  if (!window || window.isDestroyed()) return;
  const [width, height] = window.getContentSize();
  const sidebarWidth = preferences.sidebar === false ? 0 : 62;
  for (const [id, view] of tabs) {
    view.setBounds(id === active && !panelOpen ? { x: sidebarWidth, y: chromeHeight, width: Math.max(0, width - sidebarWidth), height: Math.max(0, height - chromeHeight) } : { x: 0, y: 0, width: 0, height: 0 });
  }
}
function report(id) {
  const view = tabs.get(id);
  if (!view || !window || window.isDestroyed()) return;
  const page = view.webContents;
  const current = page.getURL();
  const home = current.startsWith('file:') && current.includes('/home.html');
  const failed = current.startsWith('file:') && current.includes('/error.html');
  const search = current.startsWith('file:') && current.includes('/search.html');
  const query = search ? new URL(current).searchParams.get('q') || '' : '';
  window.webContents.send('tab-state', { id, url: home ? '' : search ? query : failed ? (failedUrls.get(id) || '') : current, icon: home || failed || search ? '' : (tabIcons.get(id) || ''), title: home ? 'New tab' : search ? 'Talila Search' : failed ? 'Page could not load' : page.getTitle(), loading: page.isLoading(), back: page.navigationHistory.canGoBack(), forward: page.navigationHistory.canGoForward() });
}
function activate(id) {
  if (!tabs.has(id)) return;
  active = id;
  resizePage();
  report(id);
}
function createTab(id, url) {
  const { WebContentsView } = require('electron');
  const view = new WebContentsView({ webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false } });
  tabs.set(id, view);
  window.contentView.addChildView(view);
  const page = view.webContents;
  page.on('did-finish-load', () => applyWallpaper(page));
  page.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown' || !(input.control || input.meta)) return;
    const key = input.key.toLowerCase();
    if (['l', 't', 'w', 'r'].includes(key)) {
      event.preventDefault();
      if (key === 'r') page.reload();
      else window.webContents.send('shortcut', key);
    }
  });
  page.on('did-navigate', (_, url) => {
    tabIcons.delete(id);
    if (/^https?:/i.test(url)) failedUrls.delete(id);
  });
  page.on('did-fail-load', (_, code, description, url, isMainFrame) => {
    if (!isMainFrame || code === -3 || !/^https?:/i.test(url) || page.isDestroyed()) return;
    failedUrls.set(id, url);
    page.loadFile(path.join(__dirname, 'error.html'), {query:{url, reason:description}}).catch(() => {});
  });
  page.on('page-favicon-updated', (_, icons) => {
    const icon = icons.find(value => /^(https?:|data:image\/)/i.test(value));
    if (icon) { tabIcons.set(id, icon); report(id); }
  });
  for (const event of ['did-navigate', 'did-navigate-in-page', 'page-title-updated', 'did-start-loading', 'did-stop-loading']) page.on(event, () => report(id));
  page.setWindowOpenHandler(({ url }) => {
    window.webContents.send('open-tab', url);
    return { action: 'deny' };
  });
  if (url) loadDestination(page, url);
  else page.loadFile(path.join(__dirname, 'home.html')).catch(() => {});
  activate(id);
}
function normalize(input) {
  return destination(input);
}
function createWindow() {
  window = new BrowserWindow({ width: 1200, height: 820, minWidth: 650, minHeight: 400, autoHideMenuBar: true, title: 'Talila Browser', icon: path.join(__dirname, 'talila.ico'), webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
  window.loadFile('index.html');
  window.on('resize', resizePage);
  window.on('closed', () => { for (const view of tabs.values()) view.webContents.close(); tabs.clear(); window = null; active = null; });
}
ipcMain.on('browser-action', (_, action, data) => {
  if (!window) return;
  if (action === 'appearance') {
    wallpaper = typeof data.wallpaper === 'string' && data.wallpaper.startsWith('data:image/') ? data.wallpaper : '';
    wallpaperColor = /^#[0-9a-f]{6}$/i.test(data.wallpaperColor || '') ? data.wallpaperColor : '';
    for (const view of tabs.values()) applyWallpaper(view.webContents);
    return;
  }
  if (action === 'preferences') {
    preferences = data.preferences || {};
    resizePage();
    for (const view of tabs.values()) applyWallpaper(view.webContents);
    return;
  }
  if (action === 'profile-panel') { panelOpen = Boolean(data.open); resizePage(); return; }
  if (action === 'create') return createTab(data.id, data.url ? normalize(data.url) : null);
  if (action === 'activate') return activate(data.id);
  if (action === 'close') {
    const view = tabs.get(data.id);
    if (view) { window.contentView.removeChildView(view); view.webContents.close(); tabs.delete(data.id); tabIcons.delete(data.id); failedUrls.delete(data.id); }
    if (active === data.id) { active = null; if (tabs.size) activate(tabs.keys().next().value); }
    return;
  }
  const page = tabs.get(active)?.webContents;
  if (!page) return;
  if (action === 'navigate') { const url = normalize(data.url); if (url) loadDestination(page, url); }
  if (action === 'external') {
    const url = page.getURL().startsWith('file:') ? failedUrls.get(active) || '' : page.getURL();
    if (/^https?:\/\//i.test(url)) require('electron').shell.openExternal(url).catch(() => {});
  }
  if (action === 'home') page.loadFile(path.join(__dirname, 'home.html')).catch(() => {});
  if (action === 'back' && page.navigationHistory.canGoBack()) page.navigationHistory.goBack();
  if (action === 'forward' && page.navigationHistory.canGoForward()) page.navigationHistory.goForward();
  if (action === 'reload') page.reload();
});
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
