// PriceYourMake: shared helpers. No data leaves the browser; there are no
// network calls, cookies or storage in any calculator on this site.
let currencySymbol = '$';
function fmt(n) {
  if (!isFinite(n)) return '—';
  // Round half-up to cents with a tiny epsilon: raw float arithmetic stores
  // e.g. 0.225 as 0.22499999…, which would otherwise display as $0.22.
  const r = Math.round((n + Math.sign(n) * 1e-6) * 100) / 100;
  return currencySymbol + r.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function num(id) {
  const el = document.getElementById(id);
  const v = parseFloat(el && el.value);
  return isNaN(v) ? 0 : v;
}
function setText(id, txt) {
  const el = document.getElementById(id);
  if (el) el.textContent = txt;
}
function setMoney(id, n) { setText(id, fmt(n)); }
function initCalculator(recalc) {
  document.querySelectorAll('input, select').forEach(function (el) {
    el.addEventListener('input', recalc);
    el.addEventListener('change', recalc);
  });
  const cur = document.getElementById('currency');
  if (cur) {
    cur.addEventListener('change', function () { currencySymbol = cur.value; recalc(); });
  }
  recalc();
}
