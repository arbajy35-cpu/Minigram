//////////////////////////////////////////////////
// 🚀 SCROLL MANAGER - 60 FPS OPTIMIZED
//////////////////////////////////////////////////

console.log("🚀 Scroll Manager Ready");

// Global cached scrollY - avoids layout thrashing
window._scrollY = window._scrollY || 0;

// Single passive listener for whole app
if (!window._scrollListenerAdded) {
  window.addEventListener("scroll", () => {
    window._scrollY = window.scrollY;
  }, { passive: true });
  window._scrollListenerAdded = true;
}

window.PAGE_STATE = window.PAGE_STATE || new Map();

window.saveScroll = function(page) {
  if (!page) return;

  if (page === "search") {
    const el = document.querySelector(".searchPage");
    window.PAGE_STATE.set(page, {
      scroll: el?.scrollTop || 0
    });
  } else {
    // Cached value use - no DOM read
    window.PAGE_STATE.set(page, {
      scroll: window._scrollY
    });
  }
};

window.restoreScroll = function(page) {
  const saved = window.PAGE_STATE.get(page);
  if (!saved) return;

  // Double rAF - layout complete hone ke baad scroll
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      
      if (page === "search") {
        const el = document.querySelector(".searchPage");
        if (el) {
          if (Math.abs(el.scrollTop - saved.scroll) > 2) {
            el.scrollTop = saved.scroll;
          }
        }
      } else {
        // Sirf tab restore karo jab zarurat ho
        if (Math.abs(window._scrollY - saved.scroll) > 2) {
          window.scrollTo(0, saved.scroll);
        }
      }

    });
  });
};

console.log("✅ Scroll Manager Ready");