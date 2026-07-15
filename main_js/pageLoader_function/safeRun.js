window.safeRun = function(fn) {
  try {
    return fn?.();
  } catch (e) {
    console.warn("⚠️ SAFE RUN:", e);
  }
};