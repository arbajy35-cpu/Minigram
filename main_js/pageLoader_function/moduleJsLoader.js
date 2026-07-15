//////////////////////////////////////////////////
// 🚀 MODULE JS LOADER (FINAL PRO VERSION)
//////////////////////////////////////////////////

window.LOADED_JS = window.LOADED_JS || new Set();

window.loadJS = async function(list = [], options = {}) {

  const { signal } = options;

  for (const src of list) {

    //////////////////////////////////////////////////
    // 🛑 ABORT CHECK
    //////////////////////////////////////////////////
    if (signal?.aborted) {
      console.warn("⚠️ JS load aborted");
      return;
    }

    //////////////////////////////////////////////////
    // ♻️ PREVENT DUPLICATE LOAD
    //////////////////////////////////////////////////
    if (window.LOADED_JS.has(src)) {
      console.log("♻️ JS Cached:", src);
      continue;
    }

    //////////////////////////////////////////////////
    // 🚀 LOAD SCRIPT
    //////////////////////////////////////////////////
    await new Promise((res, rej) => {

      const s = document.createElement("script");

      // 🔥 CACHE BUSTING (FIX)
      s.src = src + "?v=" + Date.now();

      s.defer = true;

      //////////////////////////////////////////////////
      // ✅ SUCCESS
      //////////////////////////////////////////////////
      s.onload = () => {
        console.log("✅ JS Loaded:", src);
        window.LOADED_JS.add(src);
        res();
      };

      //////////////////////////////////////////////////
      // ❌ ERROR
      //////////////////////////////////////////////////
      s.onerror = (e) => {
        console.error("❌ JS Failed:", src);
        rej(e);
      };

      //////////////////////////////////////////////////
      // 🧠 APPEND
      //////////////////////////////////////////////////
      document.body.appendChild(s);

    });

  }

};