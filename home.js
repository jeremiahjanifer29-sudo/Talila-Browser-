for (const link of document.querySelectorAll('.shortcuts a, .store-links a')) {
  const mark = document.createElement('span'); mark.className = 'home-site-logo';
  mark.textContent = link.textContent.trim().slice(0,2).toUpperCase();
  const icon = document.createElement('img'); icon.alt = ''; icon.hidden = true; icon.referrerPolicy = 'no-referrer';
  icon.onload = () => { if (mark.firstChild?.nodeType === 3) mark.firstChild.remove(); icon.hidden = false; };
  icon.onerror = () => icon.remove();
  icon.src = new URL('/favicon.ico', link.href).href; mark.append(icon); link.prepend(mark);
}
document.getElementById('open-site').addEventListener('submit', event => {
  event.preventDefault();
  const value = document.getElementById('site').value.trim();
  if (!value) return;
  const url = /^https?:\/\//i.test(value) ? value : 'https://' + value;
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes('.') && !parsed.hostname.includes(':') && parsed.hostname !== 'localhost') parsed.hostname += '.com';
    if (parsed.hostname) location.href = parsed.href;
  } catch {}
});
