/* R49 — مصاريفي: جدول السنة 6×2 بدل صف مضغوط، نسبة البند موضّحة، وإجمالي الحدود قبل الحفظ */
(function () {
  if (window.__x49) return; window.__x49 = 1;

  var css = [
    '.x-year-grid{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:10px 6px!important;align-items:end!important}',
    '.x-year-grid .year-col{min-height:128px;min-width:0;justify-content:flex-end}',
    '.x-year-grid .year-col>span:first-child{min-height:12px}',
    '.x-year-grid .year-col{position:relative}',
    '.x-year-grid .year-col::before{content:"";position:absolute;bottom:18px;left:50%;transform:translateX(-50%);width:22px;height:96px;background:var(--bg-2);border-radius:6px}',
    '.x-year-grid .year-col>span{position:relative}',
    '.x-year-grid .year-col>span:nth-child(2){min-height:6px;border-radius:5px}',
    '.cat-row .l2>span:last-child{white-space:nowrap;font-weight:700}',
    '.x-limit-sum{margin:0 0 12px;padding:11px 13px;border-radius:13px;font-size:12.5px;font-weight:600;line-height:1.6;background:var(--bg-2);color:var(--ink-2)}',
    '.x-limit-sum b{font-variant-numeric:tabular-nums;font-weight:800}',
    '.x-limit-sum.over{background:rgba(194,43,46,.11);color:#A32226}',
    '.x-limit-sum.ok{background:rgba(16,124,102,.09);color:#0B5F49}',
    '[data-theme="dark"] .x-limit-sum.over{background:rgba(255,99,99,.16);color:#FFBDBD}',
    '[data-theme="dark"] .x-limit-sum.ok{background:rgba(20,200,150,.14);color:#86E7CA}'
  ].join('');
  var st = document.createElement('style');
  st.id = 'extras22-r49';
  st.textContent = css;
  document.head.appendChild(st);

  /* 0) أسماء الشهور في جدول السنة: بعضها بيطلع فاضي — نكتبها من مفتاح الشهر */
  function fixYearLabels() {
    try {
      var cols = document.querySelectorAll('.x-year-grid .year-col');
      for (var i = 0; i < cols.length; i++) {
        var k = cols[i].getAttribute('data-key') || '';
        var mm = Number(k.split('-')[1]);
        if (!(mm >= 1 && mm <= 12)) continue;
        var lbl = cols[i].lastElementChild;
        if (!lbl) continue;
        var want = MONTHS_AR[mm - 1].slice(0, 3);
        if (lbl.textContent !== want) lbl.textContent = want;
        var vlab = cols[i].firstElementChild;
        if (vlab) {
          var vt = (vlab.textContent || '').trim();
          vlab.style.opacity = (vt === '' || vt === '\u00b7' || vt === '.') ? '0' : '';
        }
      }
    } catch (e) {}
  }

  /* 1) نسبة البند: توضيح إنها من إجمالي المصروف مش من الحد */
  function fixCatShare() {
    try {
      var rows = document.querySelectorAll('.cat-row .l2');
      for (var i = 0; i < rows.length; i++) {
        var sp = rows[i].lastElementChild;
        if (!sp) continue;
        var t = (sp.textContent || '').trim();
        if (!t || t.indexOf('من المصروف') > -1) continue;
        if (!/^\d+\s*٪?$/.test(t)) continue;
        sp.textContent = t.replace(/\s*٪?$/, '') + '٪ من المصروف';
      }
    } catch (e) {}
  }

  /* 2) سطر المحفظة: الرصيد = ابتدائي + دخل − مصروف (كل الحركة، مش الشهر بس) */
  function fixWalletLine() {
    try {
      var cards = document.querySelectorAll('#sheetBody .card.pad');
      for (var i = 0; i < cards.length; i++) {
        var inp = cards[i].querySelector('input[data-wallet-start]');
        if (!inp) continue;
        var mid = inp.getAttribute('data-wallet-start');
        var line = null, kids = cards[i].querySelectorAll('.tiny');
        for (var j = 0; j < kids.length; j++) {
          if ((kids[j].textContent || '').indexOf('ابتدائي') === 0) { line = kids[j]; break; }
        }
        if (!line) continue;
        var start = parseFloat(String(inp.value || '').replace(/[^\d.]/g, ''));
        if (!isFinite(start)) start = 0;
        var tin = 0, tout = 0;
        state.tx.forEach(function (t) {
          if (t.method !== mid) return;
          if (t.type === 'income') tin += Number(t.amount) || 0;
          else tout += Number(t.amount) || 0;
        });
        var txt = 'ابتدائي ' + money(start) + ' + دخل ' + money(tin) + ' − مصروف ' + money(tout) + ' = الرصيد';
        if (line.textContent !== txt) line.textContent = txt;
      }
    } catch (e) {}
  }

  /* 3) إجمالي الحدود جوّه شيت «تعديل الحدود» */
  function budgetSum() {
    try {
      var inputs = document.querySelectorAll('input[data-limit-cat]');
      if (!inputs.length) {
        var old = document.getElementById('xLimitSum');
        if (old) old.remove();
        return;
      }
      var sum = 0;
      for (var i = 0; i < inputs.length; i++) {
        var v = String(inputs[i].value || '').replace(/[^\d.]/g, '');
        var n = parseFloat(v);
        if (isFinite(n)) sum += n;
      }
      var box = document.getElementById('xLimitSum');
      if (!box) {
        box = document.createElement('div');
        box.id = 'xLimitSum';
        box.className = 'x-limit-sum';
        var body = document.getElementById('sheetBody');
        var actions = body && body.querySelector('.sheet-actions');
        if (actions && actions.parentNode) actions.parentNode.insertBefore(box, actions);
        else if (body) body.appendChild(box);
      }
      var inc = 0;
      try { inc = Number(typeof monthIncome === 'function' ? monthIncome(monthKey()) : state.settings.income) || 0; } catch (e) { inc = 0; }
      var cls, html;
      if (inc > 0) {
        var left = inc - sum;
        cls = left < 0 ? 'x-limit-sum over' : 'x-limit-sum ok';
        html = left < 0
          ? 'مجموع الحدود <b>' + money(sum) + '</b> — أكتر من دخلك بـ <b>' + money(-left) + '</b>'
          : 'مجموع الحدود <b>' + money(sum) + '</b> من دخل <b>' + money(inc) + '</b> · فاضل <b>' + money(left) + '</b>';
      } else {
        cls = 'x-limit-sum';
        html = 'مجموع الحدود <b>' + money(sum) + '</b>';
      }
      if (box.className !== cls) box.className = cls;
      if (box.innerHTML !== html) box.innerHTML = html;
    } catch (e) {}
  }

  var pending = false;
  function refresh() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      fixYearLabels();
      fixCatShare();
      fixWalletLine();
      budgetSum();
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
