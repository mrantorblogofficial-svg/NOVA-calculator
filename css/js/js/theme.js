(() => {
  const modes = ["system", "light", "dark"];
  const media = matchMedia("(prefers-color-scheme: dark)");
  const button = document.getElementById("themeBtn");
  let mode = "system";
  try { mode = localStorage.getItem("nova-theme") || "system"; } catch (e) {}
  if (!modes.includes(mode)) mode = "system";

  function apply() {
    const dark = mode === "dark" || (mode === "system" && media.matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    button.textContent = mode[0].toUpperCase() + mode.slice(1);
  }

  button.addEventListener("click", () => {
    mode = modes[(modes.indexOf(mode) + 1) % modes.length];
    try { localStorage.setItem("nova-theme", mode); } catch (e) {}
    apply();
  });

  media.addEventListener("change", apply);
  apply();
})();
