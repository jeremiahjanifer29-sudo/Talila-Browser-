// Arithmetic parser shared by the calculator and the local assistant.
(function (root) {
  function calculate(input) {
    const source = String(input).toLowerCase().replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\s+/g, '');
    const tokens = source.match(/(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[a-z]+|[()+\-*/^%]/g) || [];
    if (!source || tokens.join('') !== source || tokens.length > 200) throw new Error('Enter a valid calculation.');
    let pos = 0;
    const functions = {sqrt:Math.sqrt, abs:Math.abs, sin:Math.sin, cos:Math.cos, tan:Math.tan, log:Math.log10, ln:Math.log, round:Math.round};
    function primary() {
      const token = tokens[pos++];
      let value;
      if (token === '(') {
        value = sum();
        if (tokens[pos++] !== ')') throw new Error('Check your parentheses.');
      } else if (Object.hasOwn(functions, token)) {
        if (tokens[pos++] !== '(') throw new Error('Use parentheses after the function.');
        value = functions[token](sum());
        if (tokens[pos++] !== ')') throw new Error('Check your parentheses.');
      } else if (token === 'pi') value = Math.PI;
      else if (token === 'e') value = Math.E;
      else if (token && /^(?:\d|\.)/.test(token)) value = Number(token);
      else throw new Error('Enter a valid calculation.');
      while (tokens[pos] === '%') { pos++; value /= 100; }
      return value;
    }
    function power() { const value = primary(); return tokens[pos] === '^' ? (pos++, value ** unary()) : value; }
    function unary() { if (tokens[pos] === '+') { pos++; return unary(); } if (tokens[pos] === '-') { pos++; return -unary(); } return power(); }
    function product() { let value = unary(); while (tokens[pos] === '*' || tokens[pos] === '/') { const op = tokens[pos++]; const next = unary(); value = op === '*' ? value * next : value / next; } return value; }
    function sum() { let value = product(); while (tokens[pos] === '+' || tokens[pos] === '-') { const op = tokens[pos++]; const next = product(); value = op === '+' ? value + next : value - next; } return value; }
    const result = sum();
    if (pos !== tokens.length || !Number.isFinite(result)) throw new Error('This calculation has no finite result.');
    return Number(result.toPrecision(14));
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {calculate};
  else root.TalilaCalculator = {calculate};
})(typeof window === 'undefined' ? globalThis : window);
