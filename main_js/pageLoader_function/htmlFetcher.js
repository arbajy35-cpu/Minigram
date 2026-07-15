window.fetchHTML = async function(url, options = {}) {

  const { signal } = options;

  if (window.PAGE_HTML_CACHE.has(url)) {
    return window.PAGE_HTML_CACHE.get(url);
  }

  const res = await fetch(
    window.fixPath(url),
    signal ? { signal } : {}
  );

  if (!res.ok) {
    throw new Error(`Fetch failed: ${url}`);
  }

  const html = await res.text();

  window.PAGE_HTML_CACHE.set(url, html);

  return html;
};