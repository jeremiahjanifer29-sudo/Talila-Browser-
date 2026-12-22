const failedAddress = new URLSearchParams(location.search).get('url');
try {
  const url = new URL(failedAddress);
  if (['http:','https:'].includes(url.protocol)) {
    document.getElementById('failed-address').textContent = url.href;
    document.getElementById('retry').href = url.href;
  }
} catch {}
