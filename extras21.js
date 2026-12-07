/* R48 — مصاريفي: وحدات العملة ما تتقطعش، شرائح الفلتر تبان كاملة، إجمالي اليوم يوضّح الدخل، وتنبيه ميزانية البند قبل الحفظ */
(function () {
  if (window.__x48) return; window.__x48 = 1;

  /* ---------- 1) مسافة غير قابلة للكسر بين الرقم و«ج.م» ---------- */
  try {
    var _money = window.money;
    if (typeof _money === 'function') {
      window.money = function (n) {
        return String(_money(n)).replace(/ (ج\.م)\s*$/, '\u00A0$1');
      };
    }
  } catch (e) {}

  /* ---------- 2) شرائح الفلتر تلفّ بدل ما تتقص ---------- */
  var css = [
    '.chips{flex-wrap:wrap;overflow:visible;row-gap:7px}',
    '.qc-row{flex-wrap:wrap;overflow:visible;row-gap:6px}',
    '.qc-chip{min-height:44px}',
    '.quick-amts button{min-height:44px;min-width:44px}',
    '.cat-btn{min-height:44px}',
    '.sheet-head .x{width:44px;height:44px;min-width:44px;min-height:44px}',
    '#rcptField .btn.soft{min-height:44px;padding:10px 13px}',
    '.skip{min-height:44px;display:flex;align-items:center;justify-content:center}',
    '.x-year-grid{display:grid!important;grid-template-columns:repeat(4,1fr)!important;gap:10px 8px!important;align-items:end!important}',
    '.x-year-grid .year-col{min-height:44px;min-width:0}',
    '.hm{grid-template-columns:repeat(5,minmax(0,1fr))!important}',
    '.hm-head,.hm-pad{display:none!important}',
    '.hm-cell{min-height:44px!important;min-width:44px!important}',
    '.budget-total .row{flex-wrap:wrap;row-gap:4px}',
    '.budget-total .tiny{line-height:1.65}',
    '.x-bud-hint{margin:0 0 12px;padding:10px 13px;border-radius:13px;font-size:12.5px;font-weight:600;line-height:1.6}',
    '.x-bud-hint[hidden]{display:none}',
    '.x-bud-hint b{font-variant-numeric:tabular-nums;font-weight:800;white-space:nowrap}',
    '.x-bud-hint.ok{background:rgba(16,124,102,.09);color:#0B5F49}',
    '.x-bud-hint.over{background:rgba(194,43,46,.11);color:#A32226}',
    '[data-theme="dark"] .x-bud-hint.ok{background:rgba(20,200,150,.14);color:#86E7CA}',
    '[data-theme="dark"] .x-bud-hint.over{background:rgba(255,99,99,.16);color:#FFBDBD}'
  ].join('');
  var st = document.createElement('style');
  st.id = 'extras21-r48';
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- 3) إجمالي اليوم في «العمليات» يقول الحقيقة لو اليوم دخل بس ---------- */
  function txById(id) {
    try { return state.tx.find(function (t) { return t.id === id; }); } catch (e) { return null; }
  }
  function fixDayHeads() {
    try {
      var groups = document.querySelectorAll('.tx-day');
      for (var i = 0; i < groups.length; i++) {
        var head = groups[i].querySelector('.tx-day-head');
        if (!head || head.children.length < 2) continue;
        var span = head.children[1];
        var rows = groups[i].querySelectorAll('.tx');
        var out = 0, inc = 0, seen = 0;
        for (var j = 0; j < rows.length; j++) {
          var t = txById(rows[j].getAttribute('data-id'));
          if (!t) continue;
          seen++;
          if (t.type === 'income') inc += Number(t.amount) || 0;
          else out += Number(t.amount) || 0;
        }
        if (!seen) continue;
        var txt = out > 0 ? num(out) + ' ج.م'
          : (inc > 0 ? 'دخل +' + num(inc) + ' ج.م' : '0 ج.م');
        if (span.textContent !== txt) span.textContent = txt;
        var col = (out === 0 && inc > 0) ? 'var(--ok)' : '';
        if (span.style.color !== col) span.style.color = col;
      }
    } catch (e) {}
  }

  /* ---------- 4) تنبيه ميزانية البند جوّه شيت الإضافة قبل الحفظ ---------- */
  function paintBudgetHint() {
    try {
      if (typeof sheetForm === 'undefined' || !sheetForm) return;
      var body = document.getElementById('sheetBody');
      var amtEl = document.getElementById('fAmount');
      if (!body || !amtEl) return;
      var hint = document.getElementById('xBudHint');
      var isExp = sheetForm.type === 'expense';
      var mk = monthOf(sheetForm.date) || monthKey();
      var lim = isExp ? (Number(limitFor(sheetForm.cat, mk)) || 0) : 0;
      var amt = 0;
      try { amt = evalAmount(sheetForm.amount); } catch (e) { amt = Number(String(sheetForm.amount || '').replace(/[^\d.]/g, '')) || 0; }
      if (!isFinite(amt)) amt = 0;
      if (!isExp || !(lim > 0) || !(amt > 0)) { if (hint) hint.hidden = true; return; }
      if (!hint) {
        hint = document.createElement('div');
        hint.id = 'xBudHint';
        hint.className = 'x-bud-hint';
        var field = amtEl.parentNode;
        var anchor = field && field.classList && field.classList.contains('amount-field') ? field : null;
        if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(hint, anchor.nextSibling);
        else body.insertBefore(hint, body.firstChild);
      }
      var spent = 0;
      try {
        state.tx.forEach(function (t) {
          if (t.type === 'expense' && t.cat === sheetForm.cat && monthOf(t.date) === mk && t.id !== sheetForm.id) spent += Number(t.amount) || 0;
        });
      } catch (e) {}
      var left = lim - spent - amt;
      var name = (CAT[sheetForm.cat] || {}).name || 'البند';
      var cls = left >= 0 ? 'x-bud-hint ok' : 'x-bud-hint over';
      var html = left >= 0
        ? 'فاضل من ميزانية ' + esc(name) + ' <b>' + money(left) + '</b> بعد العملية دي'
        : 'هتتجاوز ميزانية ' + esc(name) + ' بـ <b>' + money(-left) + '</b>';
      if (hint.hidden) hint.hidden = false;
      if (hint.className !== cls) hint.className = cls;
      if (hint.innerHTML !== html) hint.innerHTML = html;
    } catch (e) {}
  }

  function fixYearChart() {
    try {
      var cols = document.querySelectorAll('.year-col');
      for (var i = 0; i < cols.length; i++) {
        var p = cols[i].parentNode;
        if (p && p.classList && !p.classList.contains('x-year-grid') && p.querySelectorAll('.year-col').length > 6) p.classList.add('x-year-grid');
      }
    } catch (e) {}
  }

  function nbspify() {
    try {
      var roots = [document.getElementById('view'), document.getElementById('sheetBody')];
      for (var k = 0; k < roots.length; k++) {
        var root = roots[k];
        if (!root) continue;
        var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        var node, i = 0;
        while ((node = walker.nextNode()) && i < 4000) {
          i++;
          var t = node.nodeValue;
          if (t && t.indexOf('\u00A0') === -1 && /[\d]\s+ج\.م/.test(t)) {
            node.nodeValue = t.replace(/([\d٪%])\s+(ج\.م)/g, '$1\u00A0$2');
          }
        }
      }
    } catch (e) {}
  }

  var pending = false;
  function refresh() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      fixDayHeads();
      fixYearChart();
      paintBudgetHint();
      nbspify();
    });
  }

  document.addEventListener('input', refresh, true);
  document.addEventListener('change', refresh, true);
  document.addEventListener('click', refresh, true);

  function arm() {
    var view = document.getElementById('view');
    if (view) new MutationObserver(refresh).observe(view, { childList: true, subtree: true });
    var sheet = document.getElementById('sheetBody');
    if (sheet) new MutationObserver(refresh).observe(sheet, { childList: true, subtree: true });
    refresh();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arm);
  else arm();
})();
