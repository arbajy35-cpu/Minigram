//////////////////////////////////////////////////
//  PAGE LOADER V9.0 - ULTRA STABLE FINAL
// Fixes: TTL Cache + Abort Race + Lifecycle + Memory Leak
//////////////////////////////////////////////////
console.log(" PAGE LOADER V9.0 ULTRA STABLE");

const MAIN_CONTAINER_ID = "mainContent";
const MAX_RETRY = 1;
const CACHE_TTL = 60000; // 1 min
const MAX_CACHE_SIZE = 10;

// --- SAFE GLOBALS INIT ---
window.ACTIVE_PAGE_ID = window.ACTIVE_PAGE_ID || 0;
window.LOAD_ID = window.LOAD_ID || 0;
window.PAGE_CACHE = window.PAGE_CACHE || new Map();
window.LOADING = window.LOADING || false;
window._page_resources = window._page_resources || { timers: [], intervals: [], observers: [], listeners: [], videos: [] };

const DOM = { container: null };
document.addEventListener('DOMContentLoaded', () => {
  DOM.container = document.getElementById(MAIN_CONTAINER_ID);
}, { once: true });

const nextFrame = () => new Promise(r => requestAnimationFrame(r));
const idle = () => new Promise(r => window.requestIdleCallback? window.requestIdleCallback(r) : setTimeout(r, 50));

// --- Preconnect ---
(() => {
  const origins = new Set();
  setTimeout(() => {
    Object.values(window.PAGE_CONFIG || {}).forEach(cfg => {
      [...(cfg.css||[]),...(cfg.js||[]), cfg.html].forEach(url => {
        try {
          const u = new URL(url, location.href);
          if (u.origin!== location.origin) origins.add(u.origin);
        } catch {}
      });
    });
    origins.forEach(origin => {
      if (document.querySelector(`link[rel="preconnect"][href="${origin}"]`)) return;
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = origin;
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    });
  }, 0);
})();

//////////////////////////////////////////////////
//  SKELETON
//////////////////////////////////////////////////
function getSkeleton(page) {
  return `
<div style="width:100%;background:#000;min-height:100vh">
  <div style="padding:12px 0;border-bottom:1px solid #222;margin-bottom:10px">
    <div style="display:flex;gap:14px;padding:0 14px;overflow-x:hidden">
      ${[1,2,3,4,5].map(() => `
        <div style="display:flex;flex-direction:column;align-items:center;min-width:76px">
          <div style="width:66px;height:66px;border-radius:50%;background:linear-gradient(90deg,#1a1a1a 25%,#252525 50%,#1a1a1a 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
          <div style="width:50px;height:10px;background:#1a1a1a;border-radius:4px;margin-top:6px"></div>
        </div>`).join('')}
    </div>
  ${[1,2,3].map(() => `
    <div style="width:100%;margin-bottom:12px;border-bottom:1px solid rgba(255,255,255,.04)">
      <div style="display:flex;align-items:center;gap:12px;padding:12px">
        <div style="width:34px;height:34px;border-radius:50%;background:#1a1a1a"></div>
        <div style="width:100px;height:12px;background:#1a1a1a;border-radius:4px"></div>
      </div>
      <div style="width:100%;aspect-ratio:1/1;background:#111"></div>
    </div>`).join('')}
</div>
<style>@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}</style>`;
}

async function loadWithRetry(fn) {
  for (let i = 0; i <= MAX_RETRY; i++) {
    try { return await fn(); }
    catch (err) { if (err.name === 'AbortError' || i === MAX_RETRY) throw err; }
  }
}

//////////////////////////////////////////////////
//  LIFECYCLE MANAGER - Sabse Important Fix
//////////////////////////////////////////////////
window.cleanupPage = async (oldPage) => {
  // 1. Timers clear
  window._page_resources.timers.forEach(clearTimeout);
  window._page_resources.intervals.forEach(clearInterval);

  // 2. Observers disconnect
  window._page_resources.observers.forEach(o => { try{o.disconnect()}catch{} });

  // 3. Listeners remove
  window._page_resources.listeners.forEach(({el, type, fn}) => { try{el.removeEventListener(type, fn)}catch{} });

  // 4. Videos pause
  document.querySelectorAll('video').forEach(v => { try{v.pause(); v.src='';}catch{} });

  // 5. Page ka custom destroy function call karo
  try {
    const oldConfig = window.PAGE_CONFIG?.[oldPage];
    if(oldConfig?.destroy) await window.FUNCTIONS?.[oldConfig.destroy]?.();
  } catch {}

  // Reset tracker
  window._page_resources = { timers: [], intervals: [], observers: [], listeners: [], videos: [] };
};

window.cleanupCache = () => {
  if (window.PAGE_CACHE.size <= MAX_CACHE_SIZE) return;
  // LRU - sabse purana delete
  let oldestKey = null, oldestTime = Infinity;
  for (let [k,v] of window.PAGE_CACHE) {
    if(v.time < oldestTime){ oldestTime = v.time; oldestKey = k; }
  }
  if(oldestKey) window.PAGE_CACHE.delete(oldestKey);
};

//////////////////////////////////////////////////
//  MAIN PAGE LOADER
//////////////////////////////////////////////////

window.loadPage = async function(page, force = false) {

  console.log(
    "🐞 LOAD PAGE:",
    page,
    "| FROM:",
    window.CURRENT_PAGE || "FIRST LOAD",
    "| FORCE:",
    force
  );

  if (window.LOADING && !force) return;

  // FIX 2: Purana load turant abort
  window.CURRENT_LOAD_ABORT?.abort();

  window.LOADING = true;
  const pageId = ++window.ACTIVE_PAGE_ID;
  const thisLoad = ++window.LOAD_ID;
  const abortController = new AbortController();
  window.CURRENT_LOAD_ABORT = abortController;
  const signal = abortController.signal;

  const container = DOM.container || document.getElementById(MAIN_CONTAINER_ID);
  if (!container) { window.LOADING = false; return; }

  const isStale = () => thisLoad!== window.LOAD_ID || pageId!== window.ACTIVE_PAGE_ID || signal.aborted;
  const checkAbort = () => { if(isStale()) throw new DOMException('Aborted','AbortError'); };

  try {
    const t0 = performance.now();
    window.LAST_PAGE = window.CURRENT_PAGE;
    await window.ensurePageConfig?.(page);
    checkAbort();

    const config = window.PAGE_CONFIG?.[page];
    if (!config) throw new Error(`Invalid config: ${page}`);

    // FIX 1: TTL Cache
    const cached = window.PAGE_CACHE.get(page);
    if (cached &&!force) {
      if (Date.now() - cached.time < CACHE_TTL && cached.html) {
        container.innerHTML = cached.html;
        container.style.opacity = "1";
        window.applyLayout?.(config.layout);
        window.restoreScroll?.(page);
        queueMicrotask(() => {
          window.safeRun?.(() => window.initIcons?.());
          window.safeRun?.(() => window.initNavigation?.());
        });
        idle().then(() =>!isStale() && window.applyAdaptive?.(page));
        console.log(` Cache HIT: ${page} ${Math.round(performance.now()-t0)}ms`);
        window.LOADING = false;
        return;
      } else {
        window.PAGE_CACHE.delete(page);
      }
    }

    container.innerHTML = getSkeleton(page);
    container.style.opacity = "1";
    window.applyLayout?.(config.layout);

    // FIX 3: Cleanup Compulsory
    if (window.CURRENT_PAGE && window.CURRENT_PAGE!== page) {
      await window.cleanupPage(window.CURRENT_PAGE);
      checkAbort();
    }
    if (window.CURRENT_PAGE) window.saveScroll?.(window.CURRENT_PAGE);
    window.CURRENT_PAGE = page;

    // FIX 5: Parallel fetch with abort signal
    const fetches = [];
    if (config.css) fetches.push(window.loadCSS(config.css.map(window.fixPath), { signal }).catch(()=>{}));

    const htmlPromise = page === "home"? Promise.resolve(null)
      : loadWithRetry(() => window.fetchHTML(config.html, { signal }));

    if (config.js && page!== "home") {
      fetches.push(window.loadJS(config.js.map(window.fixPath), { signal }).catch(()=>{}));
    }

    if (page === "home") {
      await window.loadPlugins?.(config);
      checkAbort();
      await window.safeRun?.(() => window.loadHome?.(container));
      window.PAGE_CACHE.set(page, { html: container.innerHTML, time: Date.now() });
    } else {
      const html = await htmlPromise;
      checkAbort();
      container.innerHTML = html;
      window.PAGE_CACHE.set(page, { html, time: Date.now() });
    }

    window.cleanupCache();
    checkAbort();

    await Promise.all(fetches);
    checkAbort();

    window.safeRun?.(() => window.initIcons?.());
    window.safeRun?.(() => window.initNavigation?.());

    if (page!== "home") {
      await window.loadPlugins?.(config).catch(()=>{});
      await nextFrame();
      checkAbort();
      const initFn = window.FUNCTIONS?.[config.init];
      await window.safeRun?.(() => initFn?.(pageId));
    }

    idle().then(() =>!isStale() && window.applyAdaptive?.(page));

    if (page === "search") window.restoreScroll?.("search");
    else window.scrollTo(0, 0);

    console.log(` Loaded: ${page} | ${Math.round(performance.now()-t0)}ms`);

  } catch (err) {
    if (err.name === 'AbortError') { console.log(` Aborted: ${page}`); return; }
    console.error(" Load fail:", err);
    const toast = document.createElement('div');
    toast.style.cssText = 'position:fixed;top:60px;left:50%;transform:translateX(-50%);background:#ff3040;color:#fff;padding:12px 20px;border-radius:8px;z-index:99999;font-size:14px';
    toast.innerHTML = `Failed to load ${page} <button onclick="loadPage('${page}',true);this.parentElement.remove()" style="margin-left:8px;padding:4px 12px;background:#fff;color:#ff3040;border:0;border-radius:4px;font-weight:600">Retry</button>`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
  } finally {
    window.LOADING = false;
    if (window.CURRENT_LOAD_ABORT === abortController) window.CURRENT_LOAD_ABORT = null;
  }
};

// FIX 4: Event Delegation - 100 ki jagah 1 listener
(function setupDelegation(){
  const container = document.getElementById(MAIN_CONTAINER_ID) || document.body;
  if(container.dataset.delegated) return;
  container.dataset.delegated = "true";
  container.addEventListener("click", (e) => {
    const post = e.target.closest(".post");
    if(post){ window.handlePostClick?.(post, e); return; }
    const likeBtn = e.target.closest("[data-action='like']");
    if(likeBtn){ window.handleLike?.(likeBtn); return; }
  });
})();

window.goToPage = (p, f=false) => window.loadPage(p, f);
window.reloadPage = () => window.CURRENT_PAGE && window.loadPage(window.CURRENT_PAGE, true);
window.getCurrentPage = () => window.CURRENT_PAGE;
window.prefetchPage = (page) => {
  const c = window.PAGE_CACHE.get(page);
  if(c && Date.now() - c.time < CACHE_TTL) return;
  const cfg = window.PAGE_CONFIG?.[page];
  if(!cfg) return;
  window.fetchHTML(cfg.html).catch(()=>{});
};

console.log(" PAGE LOADER V9.0 READY - No Overlap, No Memory Leak");