/* R55 — مصاريفي: أيام الأسبوع بأسماء مفهومة، «النهاردة» بتقول لو فيه عمليات زيادة، وقفزة سريعة لأي شهر */
(function () {
  if (window.__x55) return; window.__x55 = 1;

  var css = [
    '.wk-col span{font-size:9px!important;letter-spacing:0}',
    '.wk-col.x55-today span{color:var(--brand)!important;font-weight:800}',
    '.wk-col.x55-today .wk-bar{box-shadow:0 0 0 2px var(--brand-soft),0 0 0 1px var(--brand)}',
    '.x55-more{display:block;width:100%;margin-top:8px;min-height:44px}',
    '.x55-months .mrow{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid var(--line);min-height:44px}',
    '.x55-months .mrow:last-child{border-bottom:0}',
    '.x55-months .mrow.cur{background:var(--brand-soft);border-radius:12px;padding:10px 8px}',
    '.x55-months .mrow b{font-size:14px}',
    '.x55-months .mrow span{white-space:nowrap}',
    '[data-act="x55-months"]{cursor:pointer}'
  ].join('');
  var st = document.createElement('style');
  st.id = 'extras28-r55';
  st.textContent = css;
  document.head.appendChild(st);

  var WK3 = ['سبت', 'أحد', 'اثن', 'ثلا', 'أربع', 'خمي', 'جمع'];

  /* 1) أسماء أيام الأسبوع: كانت حرف واحد (س/ح/ن/ث/ر/خ/ج) — بقت واضحة + النهاردة معلّم */
  function fixWeek() {
    var idx = (new Date().getDay() + 1) % 7;
    var cols = document.querySelectorAll('.wk-bars .wk-col');
    for (var i = 0; i < cols.length; i++) {
      var lab = cols[i].querySelector('span');
      if (!lab) continue;
      if (lab.textContent !== WK3[i]) lab.textContent = WK3[i];
      cols[i].classList.toggle('x55-today', i === idx);
    }
  }

  /* 2) كارت «النهاردة»: كان بيعرض 6 عمليات وبيسكت عن الباقي */
  function todayMore() {
    try {
      if (typeof view === 'undefined' || view !== 'home' || typeof state === 'undefined') return;
      var card = document.querySelector('#x52-today .x52-today');
      if (!card) return;
      var d = new Date();
      var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      var n = state.tx.filter(function (t) { return t.date === key; }).length;
      var extra = n - 6;
      var ex = document.getElementById('x55-more');
      if (extra > 0) {
        if (!ex) {
          ex = document.createElement('div');
          ex.id = 'x55-more';
          ex.className = 'tiny muted';
          ex.style.marginTop = '8px';
          var btn = card.querySelector('[data-act="x52-go"]');
          if (btn && btn.parentNode === card) card.insertBefore(ex, btn); else card.appendChild(ex);
        }
        ex.textContent = 'و' + pl(extra, 'عملية', 'عمليتين', 'عمليات', 'عملية') + ' كمان — شوفهم في «كل العمليات» تحت';
      } else if (ex) {
        ex.remove();
      }
    } catch (e) {}
  }

  /* 3) قفزة سريعة لأي شهر من آخر 12 شهر */
  function monthsList() {
    var out = [], seen = {};
    var now = new Date();
    for (var i = 0; i < 12; i++) {
      var d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      var k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      out.push(k); seen[k] = 1;
    }
    var keys = Object.keys(state.tx.reduce(function (acc, t) { acc[monthOf(t.date)] = 1; return acc; }, {}));
    for (var j = 0; j < keys.length; j++) if (!seen[keys[j]]) { out.push(keys[j]); }
    return out.sort().reverse();
  }
  function monthTotal(k) {
    var s = 0;
    for (var i = 0; i < state.tx.length; i++) {
      var t = state.tx[i];
      if (t.type === 'income' || monthOf(t.date) !== k) continue;
      s += Number(t.amount) || 0;
    }
    return s;
  }
  function openMonths() {
    try {
      var cur = (typeof month !== 'undefined') ? month : monthKey();
      var list = monthsList();
      var rows = '';
      for (var i = 0; i < list.length; i++) {
        var k = list[i];
        rows += '<div class="mrow' + (k === cur ? ' cur' : '') + '" data-act="x55-pick" data-key="' + k + '" role="button" tabindex="0">' +
          '<b>' + monthLabel(k) + '</b><span class="tiny muted">' + (monthTotal(k) ? money(monthTotal(k)) + ' مصروف' : 'مفيش صرف') + '</span></div>';
      }
      openSheet('<div class="sheet-head"><h3>روح لأي شهر</h3><button class="icon-btn" data-close aria-label="إغلاق">✕</button></div>' +
        '<div class="x55-months">' + rows + '</div>');
    } catch (e) {}
  }

  /* نخلي اسم الشهر نفسه قابل للضغط */
  function markLabels() {
    try {
      var lab = document.querySelector('#view .month-label');
      if (lab && !lab.getAttribute('data-act')) {
        lab.setAttribute('data-act', 'x55-months');
        lab.setAttribute('role', 'button');
        lab.style.cursor = 'pointer';
      }
      var heads = document.querySelectorAll('#view .section-head .small');
      for (var i = 0; i < heads.length; i++) {
        var el = heads[i];
        if (el.getAttribute('data-act')) continue;
        if (!/^\S+ \d{4}$/.test((el.textContent || '').trim())) continue;
        el.setAttribute('data-act', 'x55-months');
        el.setAttribute('role', 'button');
        el.style.cursor = 'pointer';
        el.style.textDecoration = 'underline dotted';
      }
    } catch (e) {}
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var pick = t.closest('[data-act="x55-pick"]');
    if (pick) {
      e.preventDefault(); e.stopPropagation();
      try {
        month = pick.getAttribute('data-key');
        closeSheet();
        render();
      } catch (err) {}
      return;
    }
    if (t.closest('[data-act="x55-months"]')) {
      e.preventDefault(); e.stopPropagation();
      openMonths();
    }
  }, true);

  var pending = false;
  function refresh() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      try { fixWeek(); } catch (e) {}
      try { todayMore(); } catch (e) {}
      try { markLabels(); } catch (e) {}
    });
  }
  refresh();
  try { new MutationObserver(refresh).observe(document.getElementById('view') || document.body, { childList: true, subtree: true }); } catch (e) {}
})();
