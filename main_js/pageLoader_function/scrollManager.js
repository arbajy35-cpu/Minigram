window.saveScroll = function(page) {

  if (!page) return;

  if (page === "search") {

    const el =
      document.querySelector(".searchPage");

    window.PAGE_STATE.set(page, {
      scroll: el?.scrollTop || 0
    });

  } else {

    window.PAGE_STATE.set(page, {
      scroll: window.scrollY
    });

  }

};

window.restoreScroll = function(page) {

  const saved = window.PAGE_STATE.get(page);

  if (!saved) return;

  requestAnimationFrame(() => {

    if (page === "search") {

      const el =
        document.querySelector(".searchPage");

      if (el) el.scrollTop = saved.scroll;

    } else {

      window.scrollTo(0, saved.scroll);

    }

  });

};