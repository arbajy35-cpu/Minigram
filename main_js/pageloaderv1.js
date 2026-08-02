//////////////////////////////////////////////////
// ðŸš€ PAGE LOADER V7.2 - ULTRA TURBO + 100% STABLE
// Features: Preconnect, Streaming, Zero-Block, Safe
//////////////////////////////////////////////////

console.log("ðŸš€ PAGE LOADER V7.2 ULTRA TURBO");

const MAIN_CONTAINER_ID = "mainContent";
const MAX_RETRY = 1;

// âœ… Preconnect origins on startup
(() => {
  const origins = new Set();
  const addPreconnect = (url) => {
    try {
      const u = new URL(url, location.href);
      if (u.origin!== location.origin) origins.add(u.origin);
    } catch {}
  };

  setTimeout(() => {
    Object.values(window.PAGE_CONFIG || {}).forEach(cfg => {
      [...(cfg.css||[]),...(cfg.js||[]), cfg.html].forEach(addPreconnect);
    });

    origins.forEach(origin => {
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = origin;
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    });
  }, 0);
})();

// âœ… Cache DOM refs
const DOM = {
  container: null,
  appbar: null,
  bottomNav: null
};

document.addEventListener('DOMContentLoaded', () => {
  DOM.container = document.getElementById(MAIN_CONTAINER_ID);
  DOM.appbar = document.getElementById("appbar");
  DOM.bottomNav = document.getElementById("bottomNav");
}, { once: true });

const nextFrame = () => new Promise(r => requestAnimationFrame(r));
const idle = () => new Promise(r => window.requestIdleCallback? window.requestIdleCallback(r) : setTimeout(r, 0));

//////////////////////////////////////////////////
// ðŸ¦´ ULTRA LIGHT SKELETON - STORIES + FEED
//////////////////////////////////////////////////
function getSkeleton(page) {
  const skeletons = {
    home: `
<div style="width:100%;background:#000;min-height:100vh">
  <!-- STORIES SKELETON -->
  <div style="padding:12px 0;border-bottom:1px solid #222;margin-bottom:10px">
    <div style="display:flex;gap:14px;padding:0 14px;overflow-x:hidden">
      ${[1,2,3,4,5].map(() => `
        <div style="display:flex;flex-direction:column;align-items:center;min-width:76px;flex-shrink:0">
          <div style="width:66px;height:66px;border-radius:50%;background:linear-gradient(90deg,#1a1a1a 25%,#252525 50%,#1a1a1a 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
          <div style="width:50px;height:10px;background:#1a1a1a;border-radius:4px;margin-top:6px"></div>
        </div>
      `).join('')}
    </div>
  </div>

  <!-- FEED SKELETON - 3 Posts -->
  ${[1,2,3].map(() => `
    <div style="width:100%;margin-bottom:12px;border-bottom:1px solid rgba(255,255,255,.04)">
      <!-- Post Header -->
      <div style="display:flex;align-items:center;gap:12px;padding:12px">
        <div style="width:34px;height:34px;border-radius:50%;background:linear-gradient(90deg,#1a1a1a 25%,#252525 50%,#1a1a1a 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
        <div style="flex:1">
          <div style="width:100px;height:12px;background:#1a1a1a;border-radius:4px;animation:pulse 1.5s infinite"></div>
        </div>
      </div>

      <!-- Post Image -->
      <div style="width:100%;aspect-ratio:1/1;background:linear-gradient(90deg,#0a0a0a 25%,#151515 50%,#0a0a0a 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>

      <!-- Post Actions -->
      <div style="display:flex;gap:12px;padding:12px">
        <div style="width:24px;height:24px;background:#1a1a1a;border-radius:6px"></div>
        <div style="width:24px;height:24px;background:#1a1a1a;border-radius:6px"></div>
        <div style="width:24px;height:24px;background:#1a1a1a;border-radius:6px"></div>
      </div>

      <!-- Post Likes -->
      <div style="padding:0 12px 8px">
        <div style="width:80px;height:12px;background:#1a1a1a;border-radius:4px"></div>
      </div>

      <!-- Post Caption -->
      <div style="padding:0 12px 12px">
        <div style="width:90%;height:12px;background:#1a1a1a;border-radius:4px;margin-bottom:6px"></div>
        <div style="width:60%;height:12px;background:#1a1a1a;border-radius:4px"></div>
      </div>
    </div>
  `).join('')}
</div>
<style>
@keyframes shimmer{
  0%{background-position:200% 0}
  100%{background-position:-200% 0}
}
@keyframes pulse{
  0%,100%{opacity:.6}
  50%{opacity:1}
}
</style>`,

    search: `
<div style="padding:16px;background:#000;min-height:100vh">
  <div style="height:50px;background:#1a1a1a;border-radius:25px;animation:pulse 1.5s infinite;margin-bottom:16px"></div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px">
    ${Array(9).fill().map(() => `
      <div style="aspect-ratio:1/1;background:linear-gradient(90deg,#1a1a1a 25%,#252525 50%,#1a1a1a 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
    `).join('')}
  </div>
</div>`,

    profile: `
<div style="padding:20px;text-align:center;background:#000;min-height:100vh">
  <div style="width:80px;height:80px;background:#1a1a1a;border-radius:50%;margin:0 auto 12px;animation:pulse 1.5s infinite"></div>
  <div style="width:120px;height:16px;background:#1a1a1a;border-radius:4px;margin:0 auto 20px"></div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px">
    ${Array(6).fill().map(() => `
      <div style="aspect-ratio:1/1;background:#1a1a1a;animation:pulse 1.5s infinite"></div>
    `).join('')}
  </div>
</div>`
  };

  return skeletons[page] || `
<div style="padding:20px;text-align:center;color:#666;background:#000;min-height:100vh">
  <div style="width:40px;height:40px;border:3px solid #333;border-top-color:#666;border-radius:50%;margin:0 auto;animation:spin 0.8s linear infinite"></div>
</div>
<style>
@keyframes spin{to{transform:rotate(360deg)}}
</style>`;
}

//////////////////////////////////////////////////
// ðŸ”„ FAST RETRY - No delay
//////////////////////////////////////////////////
async function loadWithRetry(fn, name) {
  for (let i = 0; i <= MAX_RETRY; i++) {
    try {
      return await fn();
    } catch (err) {
      if (err.name === 'AbortError' || i === MAX_RETRY) throw err;
    }
  }
}

//////////////////////////////////////////////////
// ðŸš€ MAIN PAGE LOADER
//////////////////////////////////////////////////
window.loadPage = async function(page, force = false) {
  if (window.LOADING &&!force) return;
  window.LOADING = true;

  const pageId = ++window.ACTIVE_PAGE_ID;
  const thisLoad = ++window.LOAD_ID;
  const abortController = new AbortController();
  window.CURRENT_LOAD_ABORT = abortController;

  const container = DOM.container || document.getElementById(MAIN_CONTAINER_ID);
  if (!container) {
    window.LOADING = false;
    return;
  }

  const isStale = () => thisLoad!== window.LOAD_ID || pageId!== window.ACTIVE_PAGE_ID;

  try {
    const t0 = performance.now();
    window.LAST_PAGE = window.CURRENT_PAGE;

    await window.ensurePageConfig?.(page);

    // âœ… FIX:.[page] add kiya - ye tha main error
    const config = window.PAGE_CONFIG?.[page];
    if (!config) throw new Error(`Invalid config: ${page}`);

    //////////////////////////////////////////////////
    // ðŸ”¥ STEP 1: INSTANT UI - 0ms
    //////////////////////////////////////////////////
    const cached = window.PAGE_CACHE.get(page);

    if (cached &&!force) {
      container.innerHTML = cached;
      container.style.opacity = "1";
      window.applyLayout(config.layout);
      window.restoreScroll(page);

      if (!isStale()) {
        queueMicrotask(() => {
          window.safeRun(() => window.initIcons?.());
          window.safeRun(() => window.initNavigation?.());
        });
        idle().then(() => window.applyAdaptive?.(page));
      }

      console.log(`âš¡ Cache: ${page} | ${Math.round(performance.now() - t0)}ms`);
      window.LOADING = false;
      return;
    }

    container.innerHTML = getSkeleton(page);
    container.style.opacity = "1";
    window.applyLayout(config.layout);

    //////////////////////////////////////////////////
    // ðŸ”¥ STEP 2: BACKGROUND TASKS
    //////////////////////////////////////////////////
    if (window.CURRENT_PAGE && window.CURRENT_PAGE!== page) {
      window.cleanupPage(window.CURRENT_PAGE).catch(()=>{});
    }

    if (window.CURRENT_PAGE) window.saveScroll(window.CURRENT_PAGE);
    window.CURRENT_PAGE = page;

    //////////////////////////////////////////////////
    // ðŸ”¥ STEP 3: PARALLEL FETCH
    //////////////////////////////////////////////////
    const fetches = [];

    if (config.css) {
      fetches.push(
        window.loadCSS(config.css.map(window.fixPath), { signal: abortController.signal })
      .catch(()=>{})
      );
    }

    const htmlPromise = page === "home"
 ? Promise.resolve(null)
      : loadWithRetry(() => window.fetchHTML(config.html, { signal: abortController.signal }), page);

    if (config.js && page!== "home") {
      fetches.push(
        window.loadJS(config.js.map(window.fixPath), { signal: abortController.signal })
      .catch(()=>{})
      );
    }

    //////////////////////////////////////////////////
    // ðŸ”¥ STEP 4: STREAM HTML
    //////////////////////////////////////////////////
    if (page === "home") {
      await window.loadPlugins?.(config).catch(()=>{});
      await window.safeRun(() => window.loadHome?.(container));
      window.PAGE_CACHE.set(page, container.innerHTML);
    } else {
      const html = await htmlPromise;
      if (isStale()) return abortController.abort();

      container.innerHTML = html;
      window.PAGE_CACHE.set(page, html);
    }

    window.cleanupCache();
    if (isStale()) return abortController.abort();

    //////////////////////////////////////////////////
    // ðŸ”¥ STEP 5: WAIT ASSETS
    //////////////////////////////////////////////////
    await Promise.all(fetches);
    if (isStale()) return abortController.abort();

    //////////////////////////////////////////////////
    // ðŸ”¥ STEP 6: INIT
    //////////////////////////////////////////////////
    window.safeRun(() => window.initIcons?.());
    window.safeRun(() => window.initNavigation?.());

    if (page!== "home") {
      await window.loadPlugins?.(config).catch(()=>{});
      await nextFrame();
      if (isStale()) return abortController.abort();

      const initFn = window.FUNCTIONS?.[config.init];
      await window.safeRun(() => initFn?.(pageId));
    }

    idle().then(() => window.applyAdaptive?.(page));

    if (page === "search") {
      window.restoreScroll("search");
    } else {
      window.scrollTo(0, 0);
    }

    console.log(`âœ… Loaded: ${page} | ${Math.round(performance.now() - t0)}ms`);

  } catch (err) {
    if (err.name === 'AbortError') return;

    console.error("âŒ Load fail:", err);

    const toast = document.createElement('div');
    toast.style.cssText = 'position:fixed;top:60px;left:50%;transform:translateX(-50%);background:#ff3040;color:#fff;padding:12px 20px;border-radius:8px;z-index:99999;font-size:14px;box-shadow:0 4px 12px rgba(0,0,0,.5)';
    toast.innerHTML = `Failed <button onclick="loadPage('${page}',true);this.parentElement.remove()" style="margin-left:8px;padding:4px 12px;background:#fff;color:#ff3040;border:0;border-radius:4px;font-weight:600">Retry</button>`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);

  } finally {
    window.LOADING = false;
    if (window.CURRENT_LOAD_ABORT === abortController) {
      window.CURRENT_LOAD_ABORT = null;
    }
  }
};

//////////////////////////////////////////////////
// ðŸŽ¯ QUICK HELPERS
//////////////////////////////////////////////////
window.goToPage = (p, f = false) => window.loadPage(p, f);
window.reloadPage = () => window.CURRENT_PAGE && window.loadPage(window.CURRENT_PAGE, true);
window.getCurrentPage = () => window.CURRENT_PAGE;

// âœ… Aggressive prefetch
window.prefetchPage = (page) => {
  if (window.PAGE_CACHE.has(page)) return;

  // âœ… FIX:.[page] add kiya
  const config = window.PAGE_CONFIG?.[page];
  if (!config) return;

  window.fetchHTML(config.html).catch(()=>{});
  if (config.css) window.loadCSS(config.css.map(window.fixPath)).catch(()=>{});
  if (config.js) window.loadJS(config.js.map(window.fixPath)).catch(()=>{});
};

// âœ… Prefetch on viewport enter
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => e.isIntersecting && window.prefetchPage(e.target.dataset.page));
  });
  setTimeout(() => document.querySelectorAll('[data-page]').forEach(el => io.observe(el)), 1000);
}

window.addEventListener?.("error", e => {
  console.log("ðŸ’€ ERROR:", e.filename, e.message);
});

console.log("ðŸŽ‰ PAGE LOADER V7.2 ULTRA TURBO READY");