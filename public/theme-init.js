(function () {
  function systemTheme() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  try {
    var stored = localStorage.getItem("theme");
    var theme =
      stored === "dark" || stored === "light" ? stored : systemTheme();
    document.documentElement.setAttribute("data-theme", theme);
  } catch {
    document.documentElement.setAttribute("data-theme", systemTheme());
  }
})();
