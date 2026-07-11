(function () {
  try {
    var t = localStorage.getItem("theme");
    document.documentElement.setAttribute(
      "data-theme",
      t === "dark" ? "dark" : "light"
    );
  } catch {
    document.documentElement.setAttribute("data-theme", "light");
  }
})();
