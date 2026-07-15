window.cleanupPage = async function(pageName) {

  if (!pageName) return;

  try {

    const destroyFn =
      window.FUNCTIONS?.[pageName + "Destroy"];

    if (typeof destroyFn === "function") {
      await destroyFn();
      console.log("🧹 Cleaned:", pageName);
    }

  } catch (e) {
    console.warn("⚠️ Cleanup error:", e);
  }

};