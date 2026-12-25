const Calc = (() => {
  const OPS = ["+", "−", "×", "÷"];
  let tokens, done, replace, error, past;

  const last = () => tokens[tokens.length - 1];
  const setLast = (v) => (tokens[tokens.length - 1] = v);
  const isOp = (t) => OPS.includes(t);

  function clear() {
    tokens = ["0"];
    done = replace = false;
    error = past = "";
  }

  function startNew() {
    if (done || error) clear();
  }

  function toText(n) {
    if (Math.abs(n) >= 1e15) return n.toExponential(8);
    return String(Number.isSafeInteger(n) ? n : Number(n.toPrecision(12)));
  }

  // × and ÷ first, then + and − (no eval)
  function evaluate(list) {
    const stack = [Number(list[0])];
    for (let i = 1; i + 1 < list.length; i += 2) {
      const op = list[i];
      const n = Number(list[i + 1]);
      if (op === "×") stack.push(stack.pop() * n);
      else if (op === "÷") stack.push(n === 0 ? NaN : stack.pop() / n);
      else stack.push(op === "−" ? -n : n);
    }
    return stack.reduce((a, b) => a + b, 0);
  }

  function format(t) {
    if (isOp(t) || t.includes("e")) return t;
    const [int, dec] = t.split(".");
    const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return dec === undefined ? grouped : grouped + "." + dec;
  }

  function digit(d) {
    startNew();
    if (isOp(last())) tokens.push(d);
    else if (replace || last() === "0") setLast(d);
    else if (last() === "-0") setLast("-" + d);
    else if (last().replace(/\D/g, "").length < 15) setLast(last() + d);
    replace = false;
  }

  function dot() {
    startNew();
    if (isOp(last())) tokens.push("0.");
    else if (replace) setLast("0.");
    else if (!last().includes(".")) setLast(last() + ".");
    replace = false;
  }

  function operator(op) {
    if (error) clear();
    if (isOp(last())) setLast(op);
    else tokens.push(op);
    done = replace = false;
  }

  function sign() {
    if (error) clear();
    if (isOp(last())) return void tokens.push("-0");
    setLast(last().startsWith("-") ? last().slice(1) : "-" + last());
    if (done) { done = false; replace = true; }
  }

  function percent() {
    if (error || isOp(last())) return;
    const op = tokens[tokens.length - 2];
    const base = op === "+" || op === "−" ? evaluate(tokens.slice(0, -2)) : 1;
    const result = (base * Number(last())) / 100;
    if (!Number.isFinite(result)) return;
    setLast(toText(result));
    replace = true;
    done = false;
  }

  function back() {
    if (done || error) return clear();
    if (isOp(last())) return void tokens.pop();
    const s = replace ? "" : last().slice(0, -1);
    replace = false;
    if (s && s !== "-") setLast(s);
    else if (tokens.length > 1) tokens.pop();
    else setLast("0");
  }

  function equals() {
    if (done || error || tokens.length < 3) return;
    if (isOp(last())) tokens.pop();
    const result = evaluate(tokens);
    past = tokens.map(format).join(" ") + " =";
    if (Number.isNaN(result)) error = "Can't divide by 0";
    else if (!Number.isFinite(result)) error = "Too large";
    tokens = [error ? "0" : toText(result)];
    done = replace = true;
  }

  function view() {
    const op = isOp(last()) ? last() : "";
    const number = op ? tokens[tokens.length - 2] : last();
    const before = op ? tokens : tokens.slice(0, -1);
    return {
      main: error || format(number),
      history: done ? past : before.map(format).join(" "),
      op,
    };
  }

  clear();
  return { clear, digit, dot, operator, sign, percent, back, equals, view };
})();
