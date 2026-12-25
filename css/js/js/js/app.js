const display = document.getElementById("display");
const historyEl = document.getElementById("history");
const keys = document.getElementById("keys");

function render(effect) {
  const { main, history, op } = Calc.view();
  historyEl.textContent = history;
  display.textContent = "";
  [...main].forEach((ch, i, all) => {
    const span = document.createElement("span");
    span.textContent = ch;
    if (effect === "zoom" && i === all.length - 1) span.className = "zoom";
    display.append(span);
  });
  display.style.fontSize = Math.min(72, 520 / main.length) + "px";
  display.className = "";
  if (effect && effect !== "zoom") {
    void display.offsetWidth; // restart animation
    display.className = effect;
  }
  keys.querySelectorAll("[data-op]").forEach((b) =>
    b.classList.toggle("selected", b.dataset.op === op)
  );
}

keys.addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  const { num, op, action } = button.dataset;
  if (num !== undefined) Calc.digit(num);
  else if (op) Calc.operator(op);
  else Calc[action]();
  const typed = num !== undefined || action === "dot";
  render(typed ? "zoom" : action === "equals" ? "pop" : "fade");
});

document.addEventListener("touchstart", () => {}, { passive: true });
render();
