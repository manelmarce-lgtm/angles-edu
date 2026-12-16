/* Aplica el tema guardado antes de pintar, para que no parpadee. */
(function () {
  try {
    var pref = JSON.parse(localStorage.getItem("angles:v1:theme") || '"system"');
    var dark = pref === "dark" || (pref !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  } catch (e) {}
})();
