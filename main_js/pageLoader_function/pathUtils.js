window.BASE_PATH =
  window.BASE_PATH ||
  location.pathname.replace(/\/[^/]*$/, "/");

window.fixPath = function(path) {
  if (!path) return path;

  if (
    path.startsWith("http") ||
    path.startsWith("/") ||
    path.startsWith("data:")
  ) return path;

  return window.BASE_PATH + path;
};