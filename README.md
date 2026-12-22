# Talila Browser

## Version 1.6.0

Talila Search has a centered start page, a compact results layout, and filters for websites, games and Wikipedia. The pink and purple theme remains.

Talila Search now displays results from its built-in website index. It also shows separately labeled online Wikipedia articles and links to search individual game platforms. Talila does not yet index the whole web.

Type a phrase in the address bar or start page to see Talila Search results. Website addresses still open directly. Failed page loads show a retry option and a way to open the page in the Windows browser.

Search the web for any game by name, with optional browser, PC, console, mobile and cloud search filters. The game library also includes more platform links. Search results may lead to games requiring their own devices or apps.

Coolmath Games is in the game library. Tabs and website shortcuts display site icons when available. Sites without an available icon use a fallback symbol or initials.

Open **Tools** for the game library, calculator and Talila Assistant. The library includes browser games, cloud gaming services and game stores. Search for games or add your own website shortcuts.

The calculator supports arithmetic, parentheses, percentages, powers and functions such as sqrt, abs, sin, cos, tan and log. Trigonometric functions use radians.

The local assistant can calculate, open websites, search the web, show game platforms and tell you the time or date. It works with built-in commands and does not use a general-purpose AI service.

Game compatibility depends on the game, service, device, subscriptions and availability. Some games require a separate application. Streaming services may require features unavailable in Electron.

A Windows desktop browser built with Electron. It has a Talila start page, multiple tabs, direct website entry, back and forward navigation, reload, and links that open in new tabs.

## Run locally

Install Node.js with npm, then open a terminal in this folder and run:

```powershell
npm install
npm start
```

The first installation downloads Electron and requires an internet connection. Talila opens its own local start page. Enter a website address to visit it directly. Electron supplies the Chromium rendering engine.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| Ctrl+L | Focus the address bar |
| Ctrl+T | Open a tab |
| Ctrl+W | Close the current tab |
| Ctrl+R | Reload the current page |

Tabs and browsing history are kept for the current session. Bookmarks, extensions, and a packaged installer are not included.

## Local profiles

Use the Profile button to create and select local names ending in `@Talila.com`. These are labels stored on this computer. They do not provide email, online sign-in, or separate website sessions.

Under Profile, choose a picture and wallpaper for the selected local profile. The wallpaper appears on Talila's new-tab page.

## Tmail

Open Tmail to read, compose, and view sent messages between local Talila profiles on this computer. Messages stay in local app storage. Internet email delivery and online accounts are not included.

Website compatibility depends on the site and the Electron runtime.
