// 🌍 GLOBAL STATE

window.CURRENT_PAGE = window.CURRENT_PAGE || null;
window.LAST_PAGE = window.LAST_PAGE || null;
window.PAGE_LOAD_TIME = window.PAGE_LOAD_TIME || 0;

window.LOAD_ID = window.LOAD_ID || 0;
window.LOADING = window.LOADING || false;
window.ACTIVE_PAGE_ID = window.ACTIVE_PAGE_ID || 0;

window.CURRENT_LOAD_ABORT = window.CURRENT_LOAD_ABORT || null;

// 🧠 MEMORY
window.PAGE_CACHE = window.PAGE_CACHE || new Map();
window.PAGE_STATE = window.PAGE_STATE || new Map();
window.PAGE_HTML_CACHE = window.PAGE_HTML_CACHE || new Map();

// 📱 LOW END
window.IS_LOW_END =
  window.IS_LOW_END ||
  (navigator.deviceMemory && navigator.deviceMemory <= 4);