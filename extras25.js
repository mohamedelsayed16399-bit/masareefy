/* R52 — مصاريفي: الوضع الغامق بقى مقروء، الإعدادات والعين موجودين في كل الشاشات، الأرقام الكبيرة بتدخل، وكارت مصاريف النهاردة */
(function () {
  if (window.__x52) return; window.__x52 = 1;

  var GEAR = '<svg class="ci" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1.11 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1z"/></svg>';
  var EYE = '<svg class="ci" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.6 12S6.2 5.8 12 5.8 21.4 12 21.4 12 17.8 18.2 12 18.2 2.6 12 2.6 12z"/><circle cx="12" cy="12" r="3.1"/></svg>';

  var css = [
    /* الوضع الغامق: extras18 بيعرّف :root بألوان الفاتح، وده كان بيلغي باليت الغامق */
    '[data-theme="dark"]{--muted:#A3B7AE;--danger:#FF7A7A;--ok:#4ADE80}',
    '[data-theme="dark"] .hero-split .hero-chip{color:#EAF2ED}',
    '.x52-acts{display:flex;gap:6px;align-items:center;margin-inline-start:auto}',
    '.x52-acts .icon-btn{min-width:44px;min-height:44px}',
    '.x52-today .trow{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--line)}',
    '.x52-today .trow:last-of-type{border-bottom:0}',
    '.x52-today .tname{min-width:0;overflow:visible;white-space:normal;overflow-wrap:anywhere;line-height:1.5}',
    '.x52-today .tamt{white-space:nowrap;font-weight:800}',
    '.x52-today .more{width:100%;margin-top:10px;min-height:44px}',
    '.vv,.wk-v,.stat .v,.budget-total b{white-space:nowrap}'
  ].join('');
  var st = document.createElement('style');
  st.id = 'extras25-r52';
  st.textContent = css;
  document.head.appendChild(st);

  /* 1) أسماء الشهور في الرسم: كانت «يولي 26 / أغسط 26» — بقت الاسم كامل */
  try {
    var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    var MONTHS_SHORT = ['ينا', 'فبر', 'مار', 'أبر', 'ماي', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف', 'ديس'];
    monthLabelShort = function (key) {
      var p = String(key).split('-').map(Number);
      var wide = (window.innerWidth || 320) >= 360;
      var name = wide ? MONTHS[p[1] - 1] : MONTHS_SHORT[p[1] - 1];
      return name + ' ' + String(p[0]).slice(2);
    };
  } catch (e) {}

  /* 2) الأرقام الكبيرة: تصغير لحد ما الرقم يدخل جوه مكانه (بالقياس مش بعدد الحروف) */
  var FIT = ['.hero-balance .amount', '.vv', '.stat .v', '.budget-total b', '.wk-v', '.x52-today .tamt', '.goal-amt', '.x35-wbal'];
  function fit() {
    for (var s = 0; s < FIT.length; s++) {
      var els = document.querySelectorAll(FIT[s]);
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (!el.clientWidth) continue;
        el.style.fontSize = '';
        var fs = parseFloat(getComputedStyle(el).fontSize) || 16;
        var guard = 0;
        while (el.scrollWidth > el.clientWidth + 1 && fs > 10 && guard < 26) {
          fs -= 1; el.style.fontSize = fs + 'px'; guard++;
        }
      }
    }
  }

  /* 3) الإعدادات وزر إخفاء المبالغ في كل الشاشات، مش في الرئيسية بس */
  function addActs() {
    try {
      if (typeof view === 'undefined' || view === 'home') return;
      var head = document.querySelector('#view .page > .section-head');
      if (!head || head.querySelector('.x52-acts')) return;
      var wrap = document.createElement('div');
      wrap.className = 'x52-acts';
      wrap.innerHTML = '<button class="icon-btn" data-act="go-settings" aria-label="الإعدادات">' + GEAR + '</button>' +
        '<button class="icon-btn" data-act="x51-priv" aria-label="إخفاء المبالغ">' + EYE + '</button>';
      head.appendChild(wrap);
    } catch (e) {}
  }

  /* 4) كارت «مصاريف النهاردة» */
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function buildToday() {
    try {
      if (typeof view === 'undefined' || view !== 'home' || typeof state === 'undefined') return;
      var page = document.querySelector('#view .page');
      if (!page) return;
      var key = todayKey();
      var todays = state.tx.filter(function (t) { return t.date === key; });
      var spent = 0, inc = 0;
      for (var i = 0; i < todays.length; i++) {
        if (todays[i].type === 'income') inc += Number(todays[i].amount) || 0;
        else spent += Number(todays[i].amount) || 0;
      }
      var card = document.getElementById('x52-today');
      if (!card) {
        card = document.createElement('section');
        card.className = 'section';
        card.id = 'x52-today';
        var anchor = null;
        var kids = page.children;
        for (var k = 0; k < kids.length; k++) {
          if (/مصروف اليوم المتاح/.test(kids[k].textContent || '')) { anchor = kids[k]; break; }
        }
        if (anchor && anchor.parentNode === page) page.insertBefore(card, anchor.nextSibling);
        else page.appendChild(card);
      }
      todays.sort(function (a, b) { return (b.id > a.id) ? 1 : -1; });
      var rows = '';
      for (var j = 0; j < todays.length && j < 6; j++) {
        var t = todays[j];
        var cname = '';
        try { cname = catOf(t).name; } catch (e) { cname = ''; }
        var sign = t.type === 'income' ? '+' : '−';
        rows += '<div class="trow"><div class="tname"><b class="small">' + esc(cname) + '</b>' +
          (t.note ? ' <span class="tiny muted">' + esc(t.note) + '</span>' : '') + '</div>' +
          '<span class="tamt ' + (t.type === 'income' ? 'ok' : 'danger') + '">' + sign + ' ' + money(t.amount) + '</span></div>';
      }
      var head = todays.length
        ? '<div class="row" style="justify-content:space-between;align-items:baseline"><b>مصاريف النهاردة</b><span class="tiny muted">' + pl(todays.length, 'عملية', 'عمليتين', 'عمليات', 'عملية') + '</span></div>' +
          '<div class="row" style="justify-content:space-between;margin:6px 0 2px"><span class="tiny muted">اتصرف النهاردة</span><b class="danger">' + money(spent) + '</b></div>' +
          (inc > 0 ? '<div class="row" style="justify-content:space-between;margin-bottom:4px"><span class="tiny muted">دخل النهاردة</span><b class="ok">' + money(inc) + '</b></div>' : '') +
          rows
        : '<div class="row" style="justify-content:space-between;align-items:baseline"><b>مصاريف النهاردة</b><span class="tiny muted">0 عملية</span></div>' +
          '<div class="tiny muted" style="margin-top:6px">مفيش حاجة متسجلة النهاردة — أول ما تسجّل عملية هتلاقيها هنا.</div>';
      card.innerHTML = '<div class="section-head"><h2 style="font-size:16px">النهاردة</h2><span class="tiny muted">' + (todays.length ? money(spent) + ' مصروف' : 'لسه فاضي') + '</span></div>' +
        '<div class="card pad x52-today">' + head +
        '<button class="btn ghost more" data-act="x52-go">شوف كل العمليات</button></div>';
    } catch (e) {}
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-act="x52-go"]') : null;
    if (!b) return;
    try { if (typeof go === 'function') go('txns'); else { var n = document.querySelector('[data-view="txns"]'); if (n) n.click(); } } catch (err) {}
  }, true);

  var pending = false;
  function refresh() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      try { addActs(); } catch (e) {}
      try { buildToday(); } catch (e) {}
      try { fit(); } catch (e) {}
    });
  }

  refresh();
  try {
    var mo = new MutationObserver(function () { refresh(); });
    mo.observe(document.getElementById('view') || document.body, { childList: true, subtree: true });
  } catch (e) {}
  window.addEventListener('resize', function () { setTimeout(refresh, 120); });
})();
